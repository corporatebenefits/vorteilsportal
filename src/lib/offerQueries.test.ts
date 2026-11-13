import { describe, expect, it } from 'vitest';
import { offers, findOffer, modeOfferSections, startBigsizeIds, startFullsizeIds, pickOffers } from '../data/offers';
import { filterOffers, normalize, similarOffers } from './offerQueries';

describe('Angebotsdaten', () => {
  it('enthält die Startseite mit 16 Fullsize- und 27 Bigsize-Bannern, jedes mit Motiv', () => {
    const full = pickOffers(startFullsizeIds);
    const big = pickOffers(startBigsizeIds);
    expect(full).toHaveLength(16);
    expect(big).toHaveLength(27);
    expect([...full, ...big].every((offer) => Boolean(offer.image))).toBe(true);
    expect(full.every((offer) => offer.format === 'fullsize')).toBe(true);
  });

  it('gliedert die Kategorie Mode wie im Portal und hat für jede Zeile ein Logo', () => {
    expect(modeOfferSections.map((section) => section.title)).toContain('Damen & Herren-Mode');
    const rows = modeOfferSections.flatMap((section) => section.offers);
    expect(rows).toHaveLength(128);
    expect(rows.every((offer) => Boolean(offer.logo))).toBe(true);
  });

  it('hat eindeutige IDs', () => {
    expect(new Set(offers.map((offer) => offer.id)).size).toBe(offers.length);
  });

  it('schreibt Rabatte als fest, „bis zu" und „ab"', () => {
    expect(findOffer('about-you')).toMatchObject({ discount: '-15%', discountText: '15% Rabatt' });
    expect(findOffer('fossil')).toMatchObject({ discount: 'bis -46%', discountText: 'bis zu 46% Rabatt' });
    expect(findOffer('boggi-milano')).toMatchObject({ discount: 'ab -20%' });
    expect(findOffer('cupra')).toMatchObject({ discount: '', discountValue: 0 });
  });
});

describe('filterOffers', () => {
  it('filtert nach Kategorie', () => {
    const result = filterOffers(offers, { category: 'mobilfunk' });
    expect(result.map((offer) => offer.id).sort()).toEqual(['1und1', 'klarmobil']);
  });

  it('zeigt unter „Regionales" alles im Umkreis von 10 km', () => {
    const result = filterOffers(offers, { category: 'regionales' });
    expect(result.length).toBeGreaterThan(10);
    expect(result.every((offer) => offer.distanceKm! <= 10)).toBe(true);
  });

  it('findet Angebote unabhängig von Groß-/Kleinschreibung und Akzenten', () => {
    expect(normalize('Café Mëtz')).toBe('cafe metz');
    expect(filterOffers(offers, { query: 'SENNHEISER' }).map((offer) => offer.id)).toEqual(['sennheiser']);
    expect(filterOffers(offers, { query: 'estee lauder' }).map((offer) => offer.id)).toEqual(['estee-lauder']);
  });

  it('verlangt alle Suchwörter', () => {
    const result = filterOffers(offers, { query: 'mode jacken' });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((offer) => /jacke/i.test(`${offer.title} ${offer.teaser}`))).toBe(true);
  });

  it('sortiert nach Rabatt, Neuheit und Entfernung', () => {
    const byDiscount = filterOffers(offers, { sort: 'rabatt' });
    expect(byDiscount[0]!.discountValue).toBe(Math.max(...offers.map((offer) => offer.discountValue)));

    const newestMode = filterOffers(offers, { category: 'mode', sort: 'neu' });
    expect(newestMode.slice(0, 5).map((offer) => offer.id).sort()).toEqual(
      ['astrid-lindgren', 'floris-van-bommel', 'fossil', 'shoepassion', 'woehrl']
    );

    const nearby = filterOffers(offers, { sort: 'entfernung' });
    expect(nearby[0]!.distanceKm).toBe(0);
    expect(nearby.at(-1)!.distanceKm).toBeUndefined();
  });
});

describe('similarOffers', () => {
  it('bevorzugt dieselbe Kategorie und enthält das Angebot selbst nicht', () => {
    const jysk = findOffer('jysk')!;
    const similar = similarOffers(offers, jysk);
    expect(similar).toHaveLength(2);
    expect(similar.every((offer) => offer.id !== 'jysk')).toBe(true);
    expect(similar.every((offer) => offer.category === 'wohnen')).toBe(true);
  });

  it('mischt Fullsize und Bigsize nicht und schlägt nur Angebote mit Banner vor', () => {
    expect(similarOffers(offers, findOffer('melitta')!).every((offer) => offer.format === 'bigsize')).toBe(true);
    expect(similarOffers(offers, findOffer('jysk')!).every((offer) => offer.format === 'fullsize')).toBe(true);
    const forListOnly = similarOffers(offers, findOffer('about-you')!);
    expect(forListOnly).toHaveLength(3);
    expect(forListOnly.every((offer) => Boolean(offer.image))).toBe(true);
  });
});
