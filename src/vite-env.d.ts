/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** `memory` für die Live-Preview (Artifact), sonst Hash-Routing. */
  readonly VITE_ROUTER?: 'memory' | 'hash';
  /** `yourcompany` für die Testumgebung (Branch `test-environment`): neutrales Unternehmen statt Mercedes-Benz. */
  readonly VITE_UNTERNEHMEN?: 'yourcompany';
}
