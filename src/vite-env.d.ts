/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** `memory` für die Live-Preview (Artifact), sonst Hash-Routing. */
  readonly VITE_ROUTER?: 'memory' | 'hash';
}
