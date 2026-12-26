/**
 * Meta Pixel helpers for KidStack Perkalian.
 * Events fire only when the base snippet has installed `window.fbq`.
 */

export const META_PIXEL_ID = '2553654721790254';

export const KIDSTACK_CHECKOUT_EVENT = {
  value: 99000,
  currency: 'IDR',
  content_name: 'KidStack Perkalian',
} as const;

/**
 * Purchase is intentionally not auto-fired from the client.
 * Mayar completes payment in an iframe / hosted page, and entitlement is
 * granted by `/api/webhook-mayar`. The app has no thank-you route, and a
 * later `checkKidStackAccess() === true` cannot distinguish a new payment
 * from a returning member who already owned KidStack.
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

export function trackViewContent(params?: MetaEventParams): boolean {
  return trackMetaEvent('ViewContent', {
    content_name: 'KidStack Perkalian',
    content_category: 'education',
    ...params,
  });
}

export function trackInitiateCheckout(): boolean {
  return trackMetaEvent('InitiateCheckout', { ...KIDSTACK_CHECKOUT_EVENT });
}

export function trackPurchase(): boolean {
  return trackMetaEvent('Purchase', { ...KIDSTACK_CHECKOUT_EVENT });
}
