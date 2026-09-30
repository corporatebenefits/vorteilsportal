import { categories, type CategoryId } from '../data/categories';
import type { Offer } from '../data/offers';

export type SortKey = 'empfohlen' | 'neu' | 'rabatt' | 'entfernung';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'empfohlen', label: 'Empfohlen' },
  { value: 'neu', label: 'Neueste zuerst' },
  { value: 'rabatt', label: 'Höchster Rabatt' },
  { value: 'entfernung', label: 'Entfernung' },
];

export const isSortKey = (value: string | null): value is SortKey =>
  SORT_OPTIONS.some((option) => option.value === value);

/** Kleinbuchstaben, ohne Akzente — „Café" findet „cafe". */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase('de-DE')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

const categoryLabel = (id: CategoryId) => categories.find((category) => category.id === id)?.label ?? '';

export interface OfferFilter {
  query?: string;
  category?: CategoryId;
  special?: string | null;
  sort?: SortKey;
}

/** Filtert und sortiert Angebote. Suche: jedes Wort muss in Marke, Titel, Text oder Kategorie vorkommen. */
export function filterOffers(list: Offer[], { query = '', category, special, sort = 'empfohlen' }: OfferFilter): Offer[] {
  let result = list;
  if (category) result = result.filter((offer) => offer.category === category);
  if (special === 'geschenke') result = result.filter((offer) => offer.gift);

  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length > 0) {
    result = result.filter((offer) => {
      const haystack = normalize([offer.brand, offer.title, offer.teaser, categoryLabel(offer.category)].join(' '));
      return words.every((word) => haystack.includes(word));
    });
  }

  const sorted = [...result];
  switch (sort) {
    case 'neu':
      sorted.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
      break;
    case 'rabatt':
      sorted.sort((a, b) => b.discountValue - a.discountValue || b.popularity - a.popularity);
      break;
    case 'entfernung':
      sorted.sort((a, b) => (a.store?.distanceKm ?? Infinity) - (b.store?.distanceKm ?? Infinity));
      break;
    default:
      sorted.sort((a, b) => b.popularity - a.popularity);
  }
  return sorted;
}

/**
 * Ähnliche Angebote im selben Bannerformat (Fullsize und Bigsize werden nicht gemischt): gleiche
 * Kategorie zuerst, aufgefüllt mit beliebten Angeboten. Fullsize 2 (eine Reihe), Bigsize 3.
 */
export function similarOffers(list: Offer[], offer: Offer, count = offer.format === 'fullsize' ? 2 : 3): Offer[] {
  const others = list.filter((candidate) => candidate.id !== offer.id && candidate.format === offer.format);
  const sameCategory = others.filter((candidate) => candidate.category === offer.category);
  const rest = others.filter((candidate) => candidate.category !== offer.category).sort((a, b) => b.popularity - a.popularity);
  return [...sameCategory.sort((a, b) => b.popularity - a.popularity), ...rest].slice(0, count);
}
