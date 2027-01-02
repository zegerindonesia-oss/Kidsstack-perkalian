import crypto from 'node:crypto';

export const META_PIXEL_ID = '2553654721790254';
export const META_GRAPH_VERSION = 'v21.0';
export const KIDSTACK_EVENT_SOURCE_URL = 'https://kidstack.flowsstack.com/';

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Digits only, with Indonesian country code (0812… / 812… → 62812…). */
export function normalizePhone(phone: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
  if (digits.startsWith('8')) digits = `62${digits}`;
  return digits;
}

export function hashEmail(email: string): string {
  return sha256(normalizeEmail(email));
}

export function hashPhone(phone: string): string | undefined {
  const normalized = normalizePhone(phone);
  if (normalized.length < 10) return undefined;
  return sha256(normalized);
}

export function sanitizeCapiError(value: string | undefined): string | undefined {
  if (!value) return undefined;
  return value
    .replace(/access_token=[^&\s"]+/gi, 'access_token=REDACTED')
    .replace(/EAAB[A-Za-z0-9]+/g, 'REDACTED')
    .slice(0, 500);
}

export interface MetaPurchaseInput {
  email: string;
  phone?: string;
  amount: number;
  transactionId: string;
  contentName?: string;
  contentIds?: string[];
  fbp?: string;
  fbc?: string;
  ip?: string;
  userAgent?: string;
  eventTime?: number;
}

export interface MetaCapiResult {
  sent: boolean;
  skipped?: string;
  status?: number;
  body?: string;
  eventsReceived?: number;
  fbtraceId?: string;
  errorSanitized?: string;
}

export async function sendMetaPurchase(input: MetaPurchaseInput): Promise<MetaCapiResult> {
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!token) {
    return { sent: false, skipped: 'META_CAPI_ACCESS_TOKEN unset' };
  }

  const userData: Record<string, unknown> = {
    em: [hashEmail(input.email)],
    external_id: [hashEmail(input.email)],
  };

  if (input.phone) {
    const hashedPhone = hashPhone(input.phone);
    if (hashedPhone) userData.ph = [hashedPhone];
  }
  if (input.fbp) userData.fbp = input.fbp;
  if (input.fbc) userData.fbc = input.fbc;
  if (input.ip) userData.client_ip_address = input.ip;
  if (input.userAgent) userData.client_user_agent = input.userAgent;

  const value = Number.isFinite(input.amount) && input.amount > 0 ? input.amount : 49000;

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: 'Purchase',
        event_time: input.eventTime ?? Math.floor(Date.now() / 1000),
        event_id: `purchase_${input.transactionId}`,
        action_source: 'website',
        event_source_url: KIDSTACK_EVENT_SOURCE_URL,
        user_data: userData,
        custom_data: {
          value,
          currency: 'IDR',
          content_name: input.contentName || 'KidStack Perkalian',
          content_ids: input.contentIds || ['kidstack'],
          content_type: 'product',
          order_id: input.transactionId,
        },
      },
    ],
  };

  const testCode = process.env.META_TEST_EVENT_CODE;
  if (testCode) payload.test_event_code = testCode;

  const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await response.text();
  let eventsReceived: number | undefined;
  let fbtraceId: string | undefined;
  try {
    const parsed = JSON.parse(body) as {
      events_received?: number;
      fbtrace_id?: string;
      error?: { message?: string; fbtrace_id?: string };
    };
    if (typeof parsed.events_received === 'number') eventsReceived = parsed.events_received;
    fbtraceId = parsed.fbtrace_id || parsed.error?.fbtrace_id;
  } catch {
    // Body may be plain text on network/proxy failures.
  }

  if (!response.ok) {
    return {
      sent: false,
      status: response.status,
      body,
      eventsReceived,
      fbtraceId,
      errorSanitized: sanitizeCapiError(body),
    };
  }
  return { sent: true, status: response.status, body, eventsReceived, fbtraceId };
}
