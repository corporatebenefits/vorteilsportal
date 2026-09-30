/**
 * Schonender Zugriff auf localStorage: In privaten Fenstern, Vorschauen oder bei gesperrten
 * Website-Daten wirft der Zugriff oder liefert nichts — die App läuft dann ohne Persistenz weiter.
 */
const PREFIX = 'cb-vorteilsportal:';

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* Speicher nicht verfügbar – Zustand bleibt für diese Sitzung im Arbeitsspeicher. */
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* siehe writeJson */
  }
}
