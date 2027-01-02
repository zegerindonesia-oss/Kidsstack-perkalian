export type OfferKey = 'front' | 'bump' | 'upsell' | 'front_bump' | 'lengkap';

function envString(value: string | undefined): string {
  return (value ?? '').trim();
}

function envPrice(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
}

export function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString('id-ID')}`;
}

export const FRONT_PRICE = envPrice(import.meta.env.VITE_PRICE_FRONT, 49000);
export const BUMP_PRICE = envPrice(import.meta.env.VITE_PRICE_BUMP, 29000);
export const UPSELL_PRICE = envPrice(import.meta.env.VITE_PRICE_UPSELL, 29000);
export const LENGKAP_PRICE = envPrice(import.meta.env.VITE_PRICE_LENGKAP, 69000);

export function getFrontCheckoutUrl(): string {
  return (
    envString(import.meta.env.VITE_MAYAR_CHECKOUT_URL) ||
    'https://flowsstack.myr.id/pl/kids-math-30-hari-kuasai-perkalian'
  );
}

export function getBumpCheckoutUrl(): string {
  return envString(import.meta.env.VITE_MAYAR_BUMP_CHECKOUT_URL);
}

export function getUpsellCheckoutUrl(): string {
  return (
    envString(import.meta.env.VITE_MAYAR_UPSELL_CHECKOUT_URL) ||
    'https://flowsstack.myr.id/pl/kidstack-upgrade-ke-paket-lengkap'
  );
}

export function getLengkapCheckoutUrl(): string {
  return (
    envString(import.meta.env.VITE_MAYAR_LENGKAP_CHECKOUT_URL) ||
    'https://flowsstack.myr.id/pl/kidstack-paket-lengkap-semua-modul-sekali-bayar'
  );
}

export function getFrontBumpCheckoutUrl(): string {
  return envString(import.meta.env.VITE_MAYAR_FRONT_BUMP_CHECKOUT_URL);
}

export function isBumpOfferEnabled(): boolean {
  return Boolean(getBumpCheckoutUrl() || getFrontBumpCheckoutUrl());
}

export function isUpsellOfferEnabled(): boolean {
  return Boolean(getUpsellCheckoutUrl());
}

export function isLengkapOfferEnabled(): boolean {
  return Boolean(getLengkapCheckoutUrl());
}

export function getCheckoutUrlForOffer(offer: OfferKey): string {
  if (offer === 'bump') return getBumpCheckoutUrl();
  if (offer === 'upsell') return getUpsellCheckoutUrl();
  if (offer === 'lengkap') return getLengkapCheckoutUrl();
  if (offer === 'front_bump') return getFrontBumpCheckoutUrl() || getFrontCheckoutUrl();
  return getFrontCheckoutUrl();
}

export function getOfferPrice(offer: OfferKey): number {
  if (offer === 'bump') return BUMP_PRICE;
  if (offer === 'upsell') return UPSELL_PRICE;
  if (offer === 'lengkap') return LENGKAP_PRICE;
  if (offer === 'front_bump') return FRONT_PRICE + BUMP_PRICE;
  return FRONT_PRICE;
}

export function getOfferLabel(offer: OfferKey): string {
  if (offer === 'bump') return 'Hitung Bersusun';
  if (offer === 'upsell') return 'Upgrade paket lengkap';
  if (offer === 'lengkap') return 'Paket lengkap KidStack';
  if (offer === 'front_bump') return 'Perkalian + Hitung Bersusun';
  return 'KidStack Perkalian';
}

export function getWhatsAppNumber(): string {
  const raw = envString(import.meta.env.VITE_WHATSAPP_NUMBER) || '081359180156';
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
  if (digits.startsWith('8')) digits = `62${digits}`;
  return digits;
}

export function getWhatsAppUrl(message?: string): string {
  const phone = getWhatsAppNumber();
  const text = encodeURIComponent(
    message || 'Halo KidStack, saya butuh bantuan membuka akses setelah pembayaran.'
  );
  return `https://wa.me/${phone}?text=${text}`;
}
