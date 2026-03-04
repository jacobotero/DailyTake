// Supabase Edge Function: daily-prompt-scheduler
// Schedule: Run daily at midnight UTC via Supabase cron
// Purpose: Picks today's prompt and assigns a random notification time (8am-10pm)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req) => {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const today = new Date().toISOString().split('T')[0];

    // Check if today's prompt already has a scheduled time
    const { data: prompt } = await supabase
      .from('prompts')
      .select('*')
      .eq('scheduled_date', today)
      .single();

    if (!prompt) {
      return new Response(
        JSON.stringify({ message: 'No prompt scheduled for today' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (prompt.scheduled_time) {
      return new Response(
        JSON.stringify({ message: 'Prompt already has a scheduled time', time: prompt.scheduled_time }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    // Pick a random time between 8:00 AM and 10:00 PM (14-hour window)
    const randomHour = 8 + Math.floor(Math.random() * 14); // 8-21
    const randomMinute = Math.floor(Math.random() * 60);
    const scheduledTime = `${String(randomHour).padStart(2, '0')}:${String(randomMinute).padStart(2, '0')}:00`;

    const { error } = await supabase
      .from('prompts')
      .update({ scheduled_time: scheduledTime })
      .eq('id', prompt.id);

    if (error) {
      throw error;
    }

    return new Response(
      JSON.stringify({
        message: 'Prompt scheduled',
        prompt_id: prompt.id,
        scheduled_time: scheduledTime,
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
