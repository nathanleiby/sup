/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional Dexie Cloud DB URL override (e.g. a dev database). */
  readonly VITE_DEXIE_CLOUD_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
