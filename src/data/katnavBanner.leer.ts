/** Ohne Kat-Nav-Banner des Auftraggebers (main, Live-Vorschau): Das Mega-Menü zeigt die Banner der Angebote. */
export interface KatnavBanner {
  id: string;
  image: string;
  alt: string;
  offerId?: string;
}

export const katnavBanner: Record<string, KatnavBanner[]> = {};
