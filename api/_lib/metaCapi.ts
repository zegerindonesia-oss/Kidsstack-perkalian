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

export interface MetaPurchaseInput {
  email: string;
  phone?: string;
  amount: number;
  transactionId: string;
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
          value: Number.isFinite(input.amount) && input.amount > 0 ? input.amount : 99000,
          currency: 'IDR',
          content_name: 'KidStack Perkalian',
          content_ids: ['kidstack'],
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
  if (!response.ok) {
    return { sent: false, status: response.status, body };
  }
  return { sent: true, status: response.status, body };
}
