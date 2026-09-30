/** Klassen zusammenführen (ohne Konfliktauflösung — Bibliotheks-Komponenten mergen selbst). */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
