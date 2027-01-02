import crypto from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { sendMetaPurchase } from './_lib/metaCapi.js';
import {
  modulesForOffer,
  parseAmount,
  productPriceForOffer,
  resolveOffer,
  type ModuleKey,
  type OfferKey,
} from './_lib/products.js';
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
  fbclid?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  utm_term?: string | null;
  landing_url?: string | null;
  client_ip_address?: string | null;
  client_user_agent?: string | null;
}

async function matchCheckoutIntent(
  supabase: SupabaseClient,
  email: string
): Promise<CheckoutIntentMatch | null> {
  try {
    const since = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
    const columns =
      'id, fbp, fbc, fbclid, utm_source, utm_medium, utm_campaign, utm_content, utm_term, landing_url, client_ip_address, client_user_agent';

    const { data: byEmail, error: emailErr } = await supabase
      .from('checkout_intents')
      .select(columns)
      .eq('email', email)
      .is('matched_order_id', null)
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!emailErr && byEmail) return byEmail as CheckoutIntentMatch;

    const { data: recent, error: recentErr } = await supabase
      .from('checkout_intents')
      .select(columns)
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
        fbclid: intent.fbclid ?? null,
        utm_source: intent.utm_source ?? null,
        utm_medium: intent.utm_medium ?? null,
        utm_campaign: intent.utm_campaign ?? null,
        utm_content: intent.utm_content ?? null,
        utm_term: intent.utm_term ?? null,
        landing_url: intent.landing_url ?? null,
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

async function grantModules(
  supabase: SupabaseClient,
  email: string,
  modules: ModuleKey[],
  orderId: string | null
): Promise<void> {
  const now = new Date().toISOString();
  const rows = modules.map((module_key) => ({
    email,
    module_key,
    status: 'active',
    source_order_id: orderId,
    updated_at: now,
  }));
  const { error } = await supabase.from('user_module_entitlements').upsert(rows, {
    onConflict: 'email,module_key',
  });
  if (error) {
    throw new Error(error.message);
  }
}

async function persistCapiResult(
  supabase: SupabaseClient,
  orderId: string | null | undefined,
  transactionId: string,
  result: {
    sent: boolean;
    skipped?: string;
    status?: number;
    eventsReceived?: number;
    fbtraceId?: string;
    errorSanitized?: string;
  }
): Promise<void> {
  try {
    await supabase.from('capi_events').insert({
      order_id: orderId ?? null,
      event_name: 'Purchase',
      event_id: `purchase_${transactionId}`,
      status: result.sent ? 'sent' : result.skipped ? 'skipped' : 'failed',
      http_status: result.status ?? null,
      events_received: result.eventsReceived ?? null,
      fbtrace_id: result.fbtraceId ?? null,
      error_sanitized: result.errorSanitized ?? result.skipped ?? null,
    });
  } catch (err) {
    console.error('Failed to persist CAPI result', err);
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

  const paidTotal = parseAmount(data?.amount || data?.total) ?? 0;
  const paymentLinkAmount = parseAmount(data?.paymentLinkAmount);
  const productId = firstString(data?.productId, data?.product_id);
  const productName = firstString(data?.productName, data?.product_name);
  const paymentLink = firstString(data?.paymentLink, data?.paymentUrl, data?.url);
  const offer: OfferKey = resolveOffer({
    productId,
    productName,
    paymentLink,
    paymentLinkAmount,
  });
  const productPrice = productPriceForOffer(offer, paymentLinkAmount);
  const transactionId = String(
    data?.transactionId || data?.id || data?.orderId || `mayar_${Date.now()}`
  );
  const productSlug = 'kidstack';
  const phone = extractPhone(data, customer, payload);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: orderRow, error: orderErr } = await supabase
    .from('orders')
    .upsert(
      {
        email: rawEmail,
        product_slug: productSlug,
        amount: paidTotal || productPrice,
        product_price: productPrice,
        offer_key: offer,
        mayar_product_id: productId || null,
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

  try {
    await grantModules(supabase, rawEmail, modulesForOffer(offer), orderRow?.id ?? null);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'module grant failed';
    return res.status(500).json({ error: 'Failed to grant module access', details: message });
  }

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

  try {
    const intent = await matchCheckoutIntent(supabase, rawEmail);
    await persistOrderAttribution(supabase, orderRow?.id, intent);
    const capi = await sendMetaPurchase({
      email: rawEmail,
      phone: phone || undefined,
      amount: productPrice,
      transactionId,
      contentName: productName || 'KidStack Perkalian',
      contentIds: [offer],
      fbp: intent?.fbp || undefined,
      fbc: intent?.fbc || undefined,
      ip: intent?.client_ip_address || undefined,
      userAgent: intent?.client_user_agent || undefined,
    });
    await persistCapiResult(supabase, orderRow?.id, transactionId, capi);
    if (!capi.sent && capi.skipped !== 'META_CAPI_ACCESS_TOKEN unset') {
      console.error('Meta CAPI Purchase failed', capi.status, capi.errorSanitized);
    }
  } catch (err) {
    console.error('Meta CAPI Purchase error', err);
    await persistCapiResult(supabase, orderRow?.id, transactionId, {
      sent: false,
      errorSanitized: err instanceof Error ? err.message.slice(0, 300) : 'capi_error',
    });
  }

  return res.status(200).json({
    ok: true,
    email: rawEmail,
    product_slug: productSlug,
    offer_key: offer,
    order_id: orderRow?.id ?? null,
  });
}
