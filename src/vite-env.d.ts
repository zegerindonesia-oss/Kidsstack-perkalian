/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_MAYAR_CHECKOUT_URL?: string;
  readonly VITE_MAYAR_BUMP_CHECKOUT_URL?: string;
  readonly VITE_MAYAR_UPSELL_CHECKOUT_URL?: string;
  readonly VITE_MAYAR_FRONT_BUMP_CHECKOUT_URL?: string;
  readonly VITE_PRICE_FRONT?: string;
  readonly VITE_PRICE_BUMP?: string;
  readonly VITE_PRICE_UPSELL?: string;
  readonly VITE_WHATSAPP_NUMBER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
