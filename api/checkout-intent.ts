import { createClient } from '@supabase/supabase-js';
import {
  asOptionalString,
  getClientIp,
  getHeader,
  parseJsonBody,
  type VercelRequest,
  type VercelResponse,
} from './_lib/request.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, service: 'kidstack-checkout-intent' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return res.status(200).json({ ok: false, skipped: 'supabase_unconfigured' });
  }

  const body = parseJsonBody(req.body);
  const email = asOptionalString(body.email, 320)?.toLowerCase();
  const row = {
    email: email || null,
    fbp: asOptionalString(body.fbp, 255) ?? null,
    fbc: asOptionalString(body.fbc, 512) ?? null,
    fbclid: asOptionalString(body.fbclid, 512) ?? null,
    utm_source: asOptionalString(body.utm_source, 200) ?? null,
    utm_medium: asOptionalString(body.utm_medium, 200) ?? null,
    utm_campaign: asOptionalString(body.utm_campaign, 200) ?? null,
    utm_content: asOptionalString(body.utm_content, 200) ?? null,
    utm_term: asOptionalString(body.utm_term, 200) ?? null,
    landing_url: asOptionalString(body.landing_url, 1000) ?? null,
    client_user_agent:
      asOptionalString(body.client_user_agent, 500) ||
      asOptionalString(getHeader(req.headers, 'user-agent'), 500) ||
      null,
    client_ip_address: getClientIp(req.headers) ?? null,
  };

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await supabase.from('checkout_intents').insert(row).select('id').single();
    if (error) {
      // Table may not exist yet; never block checkout.
      return res.status(200).json({ ok: false, skipped: 'checkout_intents_unavailable' });
    }
    return res.status(200).json({ ok: true, id: data?.id ?? null });
  } catch {
    return res.status(200).json({ ok: false, skipped: 'checkout_intent_failed' });
  }
}
