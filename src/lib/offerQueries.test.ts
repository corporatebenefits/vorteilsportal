import { describe, expect, it } from 'vitest';
import { offers, findOffer } from '../data/offers';
import { filterOffers, normalize, similarOffers } from './offerQueries';

describe('filterOffers', () => {
  it('filtert nach Kategorie', () => {
    const result = filterOffers(offers, { category: 'technik' });
    expect(result.map((offer) => offer.id).sort()).toEqual(['hisense', 'sony']);
  });

  it('findet Angebote unabhängig von Groß-/Kleinschreibung und Akzenten', () => {
    expect(normalize('Café Mëtz')).toBe('cafe metz');
    expect(filterOffers(offers, { query: 'RITUALS' }).map((offer) => offer.id)).toEqual(['rituals']);
  });

  it('verlangt alle Suchwörter', () => {
    const result = filterOffers(offers, { query: 'mode herbst' });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((offer) => /herbst/i.test(`${offer.title} ${offer.teaser}`))).toBe(true);
  });

  it('sortiert nach Rabatt, Neuheit und Entfernung', () => {
    const byDiscount = filterOffers(offers, { sort: 'rabatt' });
    expect(byDiscount[0]!.discountValue).toBe(Math.max(...offers.map((offer) => offer.discountValue)));

    const newest = filterOffers(offers, { sort: 'neu' });
    expect(newest[0]!.id).toBe('drykorn');

    const nearby = filterOffers(offers, { sort: 'entfernung' });
    expect(nearby[0]!.store?.distanceKm).toBe(1.8);
    expect(nearby.at(-1)!.store).toBeUndefined();
  });

  it('zeigt im Special „Geschenke" nur geeignete Angebote', () => {
    const gifts = filterOffers(offers, { special: 'geschenke' });
    expect(gifts.length).toBeGreaterThan(0);
    expect(gifts.every((offer) => offer.gift)).toBe(true);
  });
});

describe('similarOffers', () => {
  it('bevorzugt dieselbe Kategorie und enthält das Angebot selbst nicht', () => {
    const drykorn = findOffer('drykorn')!;
    const similar = similarOffers(offers, drykorn);
    expect(similar).toHaveLength(2);
    expect(similar.every((offer) => offer.id !== 'drykorn')).toBe(true);
    expect(similar.every((offer) => offer.category === 'mode')).toBe(true);
  });

  it('mischt Fullsize und Bigsize nicht', () => {
    const boden = findOffer('boden')!;
    const similar = similarOffers(offers, boden);
    expect(similar).toHaveLength(3);
    expect(similar.every((offer) => offer.format === 'bigsize')).toBe(true);
    expect(similar.slice(0, 2).every((offer) => offer.category === 'mode')).toBe(true);
    expect(similarOffers(offers, findOffer('drykorn')!).every((offer) => offer.format === 'fullsize')).toBe(true);
  });
});
