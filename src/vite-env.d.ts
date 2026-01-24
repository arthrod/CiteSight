/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_COURTLISTENER_API_KEY: string;
  readonly VITE_COURTLISTENER_BASE_URL: string;
  readonly VITE_APP_ENV?: string;
  readonly VITE_BUILD_MODE?: 'self-hosted' | 'marketing';
  readonly VITE_TURNSTILE_SITE_KEY?: string;
  readonly VITE_LLAMA_CLOUD_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
