export const MODULE_KEYS = [
  'perkalian',
  'hitung_bersusun',
  'cambridge',
  'english',
  'merdeka',
  'flashcard',
  'bonus',
] as const;

export type ModuleKey = (typeof MODULE_KEYS)[number];
export type OfferKey = 'front' | 'bump' | 'upsell' | 'front_bump';

export const ALL_MODULES: ModuleKey[] = [...MODULE_KEYS];

const OFFER_MODULES: Record<OfferKey, ModuleKey[]> = {
  front: ['perkalian'],
  bump: ['hitung_bersusun'],
  upsell: ['cambridge', 'english', 'merdeka', 'flashcard', 'bonus'],
  front_bump: ['perkalian', 'hitung_bersusun'],
};

function splitList(value: string | undefined): string[] {
  return (value || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function envPrice(name: string, fallback: number): number {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
}

export function getConfiguredPrices() {
  return {
    front: envPrice('PRICE_FRONT', envPrice('VITE_PRICE_FRONT', 49000)),
    bump: envPrice('PRICE_BUMP', envPrice('VITE_PRICE_BUMP', 29000)),
    upsell: envPrice('PRICE_UPSELL', envPrice('VITE_PRICE_UPSELL', 99000)),
  };
}

export interface MayarProductHint {
  productId?: string;
  productName?: string;
  paymentLink?: string;
  paymentLinkAmount?: number;
}

function includesHint(list: string[], hint: MayarProductHint): boolean {
  const id = (hint.productId || '').trim().toLowerCase();
  const name = (hint.productName || '').trim().toLowerCase();
  const link = (hint.paymentLink || '').trim().toLowerCase();
  return list.some((item) => item === id || (name && name.includes(item)) || (link && link.includes(item)));
}

export function resolveOffer(hint: MayarProductHint): OfferKey {
  const bumpIds = splitList(process.env.MAYAR_PRODUCT_BUMP_IDS);
  const upsellIds = splitList(process.env.MAYAR_PRODUCT_UPSELL_IDS);
  const frontBumpIds = splitList(process.env.MAYAR_PRODUCT_FRONT_BUMP_IDS);
  const frontIds = splitList(
    process.env.MAYAR_PRODUCT_FRONT_IDS || '95274600-4409-4f88-9357-cbbe1d33d861'
  );
  const bumpNames = splitList(process.env.MAYAR_PRODUCT_BUMP_NAMES);
  const upsellNames = splitList(process.env.MAYAR_PRODUCT_UPSELL_NAMES);
  const frontNames = splitList(
    process.env.MAYAR_PRODUCT_FRONT_NAMES || 'kids math - 30 hari kuasai perkalian'
  );

  if (includesHint(frontBumpIds, hint)) return 'front_bump';
  if (includesHint(bumpIds, hint) || includesHint(bumpNames, hint)) return 'bump';
  if (includesHint(upsellIds, hint) || includesHint(upsellNames, hint)) return 'upsell';
  if (includesHint(frontIds, hint) || includesHint(frontNames, hint)) return 'front';

  const prices = getConfiguredPrices();
  const amount = hint.paymentLinkAmount;
  if (amount === prices.bump) return 'bump';
  if (amount === prices.upsell) return 'upsell';
  if (amount === prices.front + prices.bump) return 'front_bump';
  return 'front';
}

export function modulesForOffer(offer: OfferKey): ModuleKey[] {
  return OFFER_MODULES[offer];
}

export function productPriceForOffer(offer: OfferKey, paymentLinkAmount?: number): number {
  if (typeof paymentLinkAmount === 'number' && Number.isFinite(paymentLinkAmount) && paymentLinkAmount > 0) {
    return Math.round(paymentLinkAmount);
  }
  const prices = getConfiguredPrices();
  if (offer === 'bump') return prices.bump;
  if (offer === 'upsell') return prices.upsell;
  if (offer === 'front_bump') return prices.front + prices.bump;
  return prices.front;
}

export function parseAmount(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.round(value);
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value.replace(/[^\d.]/g, ''));
    if (Number.isFinite(n)) return Math.round(n);
  }
  return undefined;
}
