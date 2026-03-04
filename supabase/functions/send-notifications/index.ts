// Supabase Edge Function: send-notifications
// Schedule: Run every minute via Supabase cron
// Purpose: When scheduled_time passes, send push notifications to all users via Expo Push API

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

Deno.serve(async (req) => {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentTime = `${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')}:00`;

    // Find today's prompt that has a scheduled_time <= now and hasn't been notified
    const { data: prompt } = await supabase
      .from('prompts')
      .select('*')
      .eq('scheduled_date', today)
      .eq('notification_sent', false)
      .not('scheduled_time', 'is', null)
      .lte('scheduled_time', currentTime)
      .single();

    if (!prompt) {
      return new Response(
        JSON.stringify({ message: 'No notification to send right now' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    // Get all users with push tokens
    const { data: profiles } = await supabase
      .from('profiles')
      .select('push_token')
      .not('push_token', 'is', null);

    if (!profiles || profiles.length === 0) {
      // Mark as sent even if no tokens, so we don't retry
      await supabase
        .from('prompts')
        .update({ notification_sent: true })
        .eq('id', prompt.id);

      return new Response(
        JSON.stringify({ message: 'No push tokens found' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    // Build Expo push messages
    const messages = profiles
      .filter((p) => p.push_token)
      .map((p) => ({
        to: p.push_token,
        sound: 'default',
        title: '🔥 New prompt just dropped!',
        body: prompt.text.length > 100 ? prompt.text.slice(0, 97) + '...' : prompt.text,
        data: { promptId: prompt.id, type: 'new_prompt' },
      }));

    // Send in batches of 100 (Expo limit)
    const batchSize = 100;
    let sentCount = 0;

    for (let i = 0; i < messages.length; i += batchSize) {
      const batch = messages.slice(i, i + batchSize);
      const response = await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(batch),
      });

      if (response.ok) {
        sentCount += batch.length;
      }
    }

    // Mark prompt as notified
    await supabase
      .from('prompts')
      .update({ notification_sent: true })
      .eq('id', prompt.id);

    return new Response(
      JSON.stringify({
        message: 'Notifications sent',
        prompt_id: prompt.id,
        sent_count: sentCount,
        total_tokens: profiles.length,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
});
