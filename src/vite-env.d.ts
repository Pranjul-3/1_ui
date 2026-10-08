/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend base URL, e.g. https://api.example.com/ */
  readonly VITE_API_BASE_URL?: string;
  /** "false" sends every request to the real backend. Anything else uses the dummy (mock) responses. */
  readonly VITE_USE_MOCK_API?: string;
  /** "true" replaces the real Facebook popup with a simulated one (offline development only). */
  readonly VITE_MOCK_FACEBOOK_SDK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
