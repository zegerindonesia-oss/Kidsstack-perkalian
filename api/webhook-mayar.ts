import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

interface VercelRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

function getHeader(headers: VercelRequest['headers'], key: string): string {
  const val = headers[key] ?? headers[key.toLowerCase()];
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

function verifyMayarToken(req: VercelRequest, expectedToken: string): boolean {
  if (!expectedToken) return true; // If not set yet, skip verification (dev only)

  const candidates = [
    getHeader(req.headers, 'x-callback-token'),
    getHeader(req.headers, 'x-webhook-token'),
    getHeader(req.headers, 'x-mayar-token'),
    getHeader(req.headers, 'authorization').replace(/^Bearer\s+/i, '').trim(),
    typeof req.query?.token === 'string' ? req.query.token : '',
  ].filter(Boolean);

  if (candidates.some((c) => c === expectedToken)) {
    return true;
  }

  // Also support HMAC-SHA256 signature header if Mayar signs the payload
  const sig =
    getHeader(req.headers, 'x-mayar-signature') ||
    getHeader(req.headers, 'x-webhook-signature');
  if (sig && req.body) {
    const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    const computed = crypto.createHmac('sha256', expectedToken).update(raw).digest('hex');
    if (sig === computed || sig === `sha256=${computed}`) {
      return true;
    }
  }

  return false;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, service: 'kidstack-mayar-webhook' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const webhookToken = process.env.MAYAR_WEBHOOK_TOKEN || '';
  if (!verifyMayarToken(req, webhookToken)) {
    return res.status(401).json({ error: 'Invalid webhook token' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return res.status(500).json({ error: 'Supabase server credentials not configured' });
  }

  const payload = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as Record<
    string,
    unknown
  >;

  const event = String(payload?.event || payload?.type || 'payment.received');
  const data = (payload?.data as Record<string, unknown>) || payload || {};

  // Only grant access on successful payment events
  const statusStr = String(data?.status || '').toLowerCase();
  const isPaidEvent =
    event.includes('payment.received') ||
    event.includes('paid') ||
    event.includes('success') ||
    statusStr === 'paid' ||
    statusStr === 'success' ||
    statusStr === 'settled';

  if (!isPaidEvent) {
    return res.status(200).json({ ok: true, ignored: true, event });
  }

  const customer = (data?.customer as Record<string, unknown>) || {};
  const rawEmail = String(
    data?.customerEmail ||
      data?.email ||
      customer?.email ||
      payload?.customerEmail ||
      ''
  )
    .trim()
    .toLowerCase();

  if (!rawEmail) {
    return res.status(400).json({ error: 'Customer email missing in webhook payload' });
  }

  const amount = Number(data?.amount || data?.total || 97500);
  const transactionId = String(
    data?.transactionId || data?.id || data?.orderId || `mayar_${Date.now()}`
  );
  const productSlug = String(data?.productSlug || 'kidstack').toLowerCase();

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Record order (idempotent via provider_transaction_id)
  const { data: orderRow, error: orderErr } = await supabase
    .from('orders')
    .upsert(
      {
        email: rawEmail,
        product_slug: productSlug,
        amount: Number.isFinite(amount) ? Math.round(amount) : 97500,
        provider: 'mayar',
        provider_transaction_id: transactionId,
        status: 'paid',
        raw_payload: payload,
      },
      { onConflict: 'provider_transaction_id' }
    )
    .select('id')
    .single();

  if (orderErr) {
    return res.status(500).json({ error: 'Failed to save order', details: orderErr.message });
  }

  // 2. Grant FlowStack product entitlement
  const { error: entErr } = await supabase.from('user_entitlements').upsert(
    {
      email: rawEmail,
      product_slug: productSlug,
      status: 'active',
      source_order_id: orderRow?.id ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'email,product_slug' }
  );

  if (entErr) {
    return res.status(500).json({ error: 'Failed to grant entitlement', details: entErr.message });
  }

  // 3. Best-effort: trigger Magic Link login email so buyer can enter immediately
  try {
    const siteUrl =
      process.env.SITE_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);
    await supabase.auth.signInWithOtp({
      email: rawEmail,
      options: {
        emailRedirectTo: siteUrl,
      },
    });
  } catch {
    // Non-fatal: buyer can also request Magic Link anytime on the login modal
  }

  return res.status(200).json({
    ok: true,
    email: rawEmail,
    product_slug: productSlug,
    order_id: orderRow?.id ?? null,
  });
}
