/**
 * First-party capture of Meta click IDs, UTM params, and browser metadata
 * so checkout can persist them for later CAPI matching.
 */

const STORAGE_KEY = 'kidstack_attribution';

export interface AttributionSnapshot {
  fbp?: string;
  fbc?: string;
  fbclid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  landing_url?: string;
  client_user_agent?: string;
  captured_at?: string;
}

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  if (!match?.[1]) return undefined;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function readStored(): AttributionSnapshot {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as AttributionSnapshot;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStored(snapshot: AttributionSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota / private-mode failures; checkout still works.
  }
}

function firstDefined(...values: Array<string | undefined>): string | undefined {
  return values.find((value) => Boolean(value && value.trim()));
}

/**
 * Read `_fbp` / `_fbc` cookies, construct `_fbc` from `fbclid` when needed,
 * and persist UTM + landing metadata for the rest of the session.
 */
export function captureAttribution(): AttributionSnapshot {
  if (typeof window === 'undefined') return {};

  const params = new URLSearchParams(window.location.search);
  const stored = readStored();
  const fbclid = firstDefined(params.get('fbclid') ?? undefined, stored.fbclid);
  const cookieFbc = readCookie('_fbc');
  const constructedFbc = fbclid ? `fb.1.${Date.now()}.${fbclid}` : undefined;

  const snapshot: AttributionSnapshot = {
    fbp: firstDefined(readCookie('_fbp'), stored.fbp),
    fbc: firstDefined(cookieFbc, stored.fbc, constructedFbc),
    fbclid,
    utm_source: firstDefined(params.get('utm_source') ?? undefined, stored.utm_source),
    utm_medium: firstDefined(params.get('utm_medium') ?? undefined, stored.utm_medium),
    utm_campaign: firstDefined(params.get('utm_campaign') ?? undefined, stored.utm_campaign),
    utm_content: firstDefined(params.get('utm_content') ?? undefined, stored.utm_content),
    utm_term: firstDefined(params.get('utm_term') ?? undefined, stored.utm_term),
    landing_url: stored.landing_url || window.location.href,
    client_user_agent: navigator.userAgent,
    captured_at: stored.captured_at || new Date().toISOString(),
  };

  writeStored(snapshot);
  return snapshot;
}

export function loadAttribution(): AttributionSnapshot {
  return { ...readStored(), ...captureAttribution() };
}

/**
 * Best-effort persist of click IDs when the visitor opens checkout.
 * Never throws; a missing API or table must not block Mayar.
 */
export async function postCheckoutIntent(
  email?: string | null,
  offerKey?: string | null
): Promise<void> {
  const attribution = captureAttribution();
  try {
    await fetch('/api/checkout-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        ...attribution,
        email: email?.trim() || undefined,
        offer_key: offerKey || undefined,
      }),
    });
  } catch {
    // Tracking must never interrupt checkout.
  }
}
