import crypto from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { sendMetaPurchase } from './_lib/metaCapi.js';
import { getHeader, type VercelRequest, type VercelResponse } from './_lib/request.js';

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

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function firstString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  }
  return '';
}

function extractPhone(data: Record<string, unknown>, customer: Record<string, unknown>, payload: Record<string, unknown>): string {
  return firstString(
    data.customerMobile,
    data.customerPhone,
    data.mobile,
    data.phone,
    data.phoneNumber,
    customer.mobile,
    customer.phone,
    customer.phoneNumber,
    payload.customerMobile,
    payload.mobile,
    payload.phone
  );
}

interface CheckoutIntentMatch {
  id?: string;
  fbp?: string | null;
  fbc?: string | null;
  client_ip_address?: string | null;
  client_user_agent?: string | null;
}

async function matchCheckoutIntent(
  supabase: SupabaseClient,
  email: string
): Promise<CheckoutIntentMatch | null> {
  try {
    const since = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();

    const { data: byEmail, error: emailErr } = await supabase
      .from('checkout_intents')
      .select('id, fbp, fbc, client_ip_address, client_user_agent')
      .eq('email', email)
      .is('matched_order_id', null)
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!emailErr && byEmail) return byEmail as CheckoutIntentMatch;

    // Time-window fallback only when exactly one unmatched intent exists.
    const { data: recent, error: recentErr } = await supabase
      .from('checkout_intents')
      .select('id, fbp, fbc, client_ip_address, client_user_agent')
      .is('matched_order_id', null)
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(2);

    if (recentErr || !recent || recent.length !== 1) return null;
    return recent[0] as CheckoutIntentMatch;
  } catch {
    return null;
  }
}

async function persistOrderAttribution(
  supabase: SupabaseClient,
  orderId: string | null | undefined,
  intent: CheckoutIntentMatch | null
): Promise<void> {
  if (!orderId || !intent) return;
  try {
    await supabase
      .from('orders')
      .update({
        fbp: intent.fbp ?? null,
        fbc: intent.fbc ?? null,
      })
      .eq('id', orderId);
  } catch {
    // Optional columns may not exist yet.
  }

  if (!intent.id) return;
  try {
    await supabase
      .from('checkout_intents')
      .update({ matched_order_id: orderId, matched_at: new Date().toISOString() })
      .eq('id', intent.id);
  } catch {
    // Matching is best-effort.
  }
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

  const payload = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as Record<
    string,
    unknown
  >;

  const event = String(payload?.event || payload?.type || 'payment.received');
  const data = (payload?.data as Record<string, unknown>) || payload || {};
  const productId = String(data?.productId || payload?.productId || '').trim();
  const LITE_MAYAR_PRODUCT_ID = 'f98b8efc-63df-446d-901b-48620b298e76';

  // Flow F&B Lite payments share this Mayar account webhook. Forward and stop so
  // KidStack entitlements stay unchanged.
  if (productId === LITE_MAYAR_PRODUCT_ID) {
    const liteWebhookUrl =
      process.env.MAYAR_LITE_WEBHOOK_URL ||
      'https://kfdnckvfcrxsarnjirhs.supabase.co/functions/v1/mayar-lite-webhook';
    const liteWebhookToken = (process.env.MAYAR_LITE_WEBHOOK_TOKEN || '').trim();
    if (!liteWebhookToken) {
      return res.status(500).json({ error: 'MAYAR_LITE_WEBHOOK_TOKEN not configured' });
    }

    const forwardUrl = new URL(liteWebhookUrl);
    if (!forwardUrl.searchParams.get('token')) {
      forwardUrl.searchParams.set('token', liteWebhookToken);
    }

    try {
      const forwarded = await fetch(forwardUrl.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-mayar-lite-token': liteWebhookToken,
        },
        body: JSON.stringify(payload),
      });
      const text = await forwarded.text();
      let body: unknown = text;
      try {
        body = text ? JSON.parse(text) : {};
      } catch {
        body = { ok: forwarded.ok, raw: text };
      }
      return res.status(forwarded.status).json({
        ok: forwarded.ok,
        forwarded: 'mayar-lite-webhook',
        result: body,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return res.status(502).json({ error: 'Failed to forward Lite Mayar webhook', details: message });
    }
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return res.status(500).json({ error: 'Supabase server credentials not configured' });
  }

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

  const customer = asRecord(data?.customer);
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

  const amount = Number(data?.amount || data?.total || 99000);
  const transactionId = String(
    data?.transactionId || data?.id || data?.orderId || `mayar_${Date.now()}`
  );
  const productSlug = String(data?.productSlug || 'kidstack').toLowerCase();
  const phone = extractPhone(data, customer, payload);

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
        amount: Number.isFinite(amount) ? Math.round(amount) : 99000,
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

  // 4. Best-effort Meta CAPI Purchase. Never fail the webhook if this errors.
  try {
    const intent = await matchCheckoutIntent(supabase, rawEmail);
    await persistOrderAttribution(supabase, orderRow?.id, intent);
    const capi = await sendMetaPurchase({
      email: rawEmail,
      phone: phone || undefined,
      amount: Number.isFinite(amount) ? Math.round(amount) : 99000,
      transactionId,
      fbp: intent?.fbp || undefined,
      fbc: intent?.fbc || undefined,
      ip: intent?.client_ip_address || undefined,
      userAgent: intent?.client_user_agent || undefined,
    });
    if (!capi.sent && capi.skipped !== 'META_CAPI_ACCESS_TOKEN unset') {
      console.error('Meta CAPI Purchase failed', capi.status, capi.body);
    }
  } catch (err) {
    console.error('Meta CAPI Purchase error', err);
  }

  return res.status(200).json({
    ok: true,
    email: rawEmail,
    product_slug: productSlug,
    order_id: orderRow?.id ?? null,
  });
}
