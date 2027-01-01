/**
 * Meta Pixel helpers for KidStack Perkalian.
 * Events fire only when the base snippet has installed `window.fbq`.
 */

export const META_PIXEL_ID = '2553654721790254';

export const KIDSTACK_CHECKOUT_EVENT = {
  value: 49000,
  currency: 'IDR',
  content_name: 'KidStack Perkalian',
} as const;

export const KIDSTACK_LANDING_VIEW_EVENT = {
  ...KIDSTACK_CHECKOUT_EVENT,
  content_category: 'landing',
} as const;

const LANDING_VIEW_SESSION_KEY = 'kidstack_vc_landing';

/**
 * Purchase is intentionally not auto-fired from the client.
 * Mayar completes payment in an iframe / hosted page, and entitlement is
 * granted by `/api/webhook-mayar`. Server-side CAPI sends Purchase with
 * `event_id = purchase_<transactionId>`.
 */

export type MetaStandardEvent =
  | 'PageView'
  | 'ViewContent'
  | 'InitiateCheckout'
  | 'AddToCart'
  | 'Purchase'
  | 'Lead'
  | 'CompleteRegistration'
  | 'Contact'
  | 'Search';

export interface MetaEventParams {
  value?: number;
  currency?: string;
  content_name?: string;
  content_category?: string;
  content_ids?: string[];
  content_type?: string;
  num_items?: number;
  status?: boolean | string;
}

export interface MetaEventOptions {
  eventID?: string;
}

type FacebookPixel = {
  (command: 'init', pixelId: string, advancedMatching?: Record<string, string>): void;
  (
    command: 'track',
    eventName: MetaStandardEvent | string,
    params?: MetaEventParams,
    options?: MetaEventOptions
  ): void;
  (
    command: 'trackCustom',
    eventName: string,
    params?: MetaEventParams,
    options?: MetaEventOptions
  ): void;
  (...args: unknown[]): void;
};

declare global {
  interface Window {
    fbq?: FacebookPixel;
    _fbq?: FacebookPixel;
  }
}

function isFbqAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.fbq === 'function';
}

export function newEventId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

/**
 * Fire a standard Meta Pixel event when `window.fbq` is available.
 * Returns true when the call was handed to the pixel (including its pre-load queue).
 */
export function trackMetaEvent(
  eventName: MetaStandardEvent,
  params?: MetaEventParams,
  options?: MetaEventOptions
): boolean {
  if (!isFbqAvailable() || !window.fbq) return false;

  try {
    if (params && options) {
      window.fbq('track', eventName, params, options);
    } else if (params) {
      window.fbq('track', eventName, params);
    } else {
      window.fbq('track', eventName);
    }
    return true;
  } catch {
    return false;
  }
}

export function trackCustomEvent(
  eventName: string,
  params?: MetaEventParams,
  options?: MetaEventOptions
): boolean {
  if (!isFbqAvailable() || !window.fbq) return false;

  try {
    if (params && options) {
      window.fbq('trackCustom', eventName, params, options);
    } else if (params) {
      window.fbq('trackCustom', eventName, params);
    } else {
      window.fbq('trackCustom', eventName);
    }
    return true;
  } catch {
    return false;
  }
}

export function trackViewContent(params?: MetaEventParams): boolean {
  return trackMetaEvent('ViewContent', {
    content_name: 'KidStack Perkalian',
    content_category: 'education',
    ...params,
  });
}

/**
 * Standard ViewContent for prospective buyers: once per browser session
 * after meaningful landing-page engagement.
 */
export function trackLandingViewContent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.sessionStorage.getItem(LANDING_VIEW_SESSION_KEY) === '1') {
      return false;
    }
  } catch {
    // Continue and still try to fire if sessionStorage is unavailable.
  }

  const fired = trackViewContent({ ...KIDSTACK_LANDING_VIEW_EVENT });
  if (fired) {
    try {
      window.sessionStorage.setItem(LANDING_VIEW_SESSION_KEY, '1');
    } catch {
      // Session flag is best-effort.
    }
  }
  return fired;
}

export function trackDemoStart(params?: MetaEventParams): boolean {
  return trackCustomEvent('DemoStart', {
    content_name: 'KidStack Perkalian Demo',
    content_category: 'demo',
    ...params,
  });
}

export function trackMemberAppOpen(): boolean {
  return trackCustomEvent('MemberAppOpen', {
    content_name: 'KidStack Perkalian',
    content_category: 'member_app',
  });
}

export function trackInitiateCheckout(
  eventID?: string,
  params?: MetaEventParams
): boolean {
  const id = eventID || newEventId('ic');
  return trackMetaEvent(
    'InitiateCheckout',
    { ...KIDSTACK_CHECKOUT_EVENT, num_items: 1, ...params },
    { eventID: id }
  );
}

export function trackPurchase(): boolean {
  return trackMetaEvent('Purchase', { ...KIDSTACK_CHECKOUT_EVENT });
}
