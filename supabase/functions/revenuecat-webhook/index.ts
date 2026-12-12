// Supabase Edge Function: revenuecat-webhook
// Trigger: RevenueCat webhook (Project settings → Integrations → Webhooks)
// Purpose: Set profiles.is_premium from RevenueCat subscription events.
// This is the only place premium status changes; the database ignores
// is_premium changes coming from the app (see protect_premium_flag in migration.sql).
//
// Setup:
//   supabase secrets set REVENUECAT_WEBHOOK_AUTH=<a long random string>
//   supabase functions deploy revenuecat-webhook --no-verify-jwt
//   In RevenueCat, set the webhook URL to this function and the
//   Authorization header to the same value as REVENUECAT_WEBHOOK_AUTH.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const webhookAuth = Deno.env.get('REVENUECAT_WEBHOOK_AUTH') ?? '';

const GRANT_EVENTS = new Set([
  'INITIAL_PURCHASE',
  'RENEWAL',
  'UNCANCELLATION',
  'PRODUCT_CHANGE',
  'NON_RENEWING_PURCHASE',
]);
const REVOKE_EVENTS = new Set(['EXPIRATION']);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!webhookAuth || req.headers.get('Authorization') !== webhookAuth) {
    return json({ error: 'Unauthorized' }, 401);
  }

  let event: { type?: string; app_user_id?: string } | undefined;
  try {
    event = (await req.json())?.event;
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const type = event?.type ?? '';
  const userId = event?.app_user_id ?? '';

  let isPremium: boolean;
  if (GRANT_EVENTS.has(type)) isPremium = true;
  else if (REVOKE_EVENTS.has(type)) isPremium = false;
  else return json({ ignored: type });

  // Anonymous RevenueCat ids ($RCAnonymousID:...) don't map to a profile
  if (!UUID_RE.test(userId)) return json({ ignored: 'non-user id' });

  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const { error } = await supabase
    .from('profiles')
    .update({ is_premium: isPremium })
    .eq('id', userId);

  if (error) return json({ error: error.message }, 500);
  return json({ ok: true, userId, isPremium });
});
