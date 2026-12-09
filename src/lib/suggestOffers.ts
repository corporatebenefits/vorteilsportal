import { offers, type Offer } from '../data/offers';

const MAX = 6;
const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Marken und Angebote zum Suchbegriff: Treffer am Wortanfang der Marke zuerst, dann Treffer im Titel. */
export function suggestOffers(query: string): Offer[] {
  const needle = normalize(query.trim());
  if (needle.length < 2) return [];
  const scored = offers
    .map((offer) => {
      const brand = normalize(offer.brand);
      const title = normalize(offer.title);
      const score = brand.startsWith(needle)
        ? 0
        : brand.split(/[\s-]+/).some((word) => word.startsWith(needle))
          ? 1
          : brand.includes(needle)
            ? 2
            : title.includes(needle)
              ? 3
              : -1;
      return { offer, score };
    })
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => a.score - b.score || b.offer.popularity - a.offer.popularity);
  // Je Marke ein Vorschlag.
  const seen = new Set<string>();
  return scored
    .map((entry) => entry.offer)
    .filter((offer) => (seen.has(offer.brand) ? false : (seen.add(offer.brand), true)))
    .slice(0, MAX);
}
