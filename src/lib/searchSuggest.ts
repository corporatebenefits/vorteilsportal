import { categories, subcategoryProposals, type CategoryId } from '../data/categories';
import { modeSections } from '../data/mode';
import { offers, type Offer } from '../data/offers';

export const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss');

/** Editierabstand (Levenshtein) – für Tippfehler und ähnlich klingende Begriffe. */
function distance(a: string, b: string): number {
  if (a === b) return 0;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = temp;
    }
  }
  return row[b.length]!;
}

/** Erlaubte Abweichung je nach Länge des Begriffs: bis 4 Zeichen eine, darüber zwei. */
const tolerance = (needle: string) => (needle.length < 4 ? 0 : needle.length <= 5 ? 1 : 2);

/** Ähnlich: ein Wort des Textes (oder sein Anfang in Begriffslänge) liegt innerhalb der Toleranz. */
function similar(text: string, needle: string): boolean {
  const max = tolerance(needle);
  if (!max) return false;
  return text
    .split(/[\s&,/-]+/)
    .some((word) => word.length >= 3 && (distance(word, needle) <= max || (word.length > needle.length + 1 && distance(word.slice(0, needle.length), needle) < max)));
}

/** Umgangssprachliche Begriffe → Bezeichnungen der Kategorien und Unterkategorien. */
const SYNONYMS: Record<string, string[]> = {
  kleidung: ['mode'],
  klamotten: ['mode'],
  fashion: ['mode'],
  sportmode: ['sportbekleidung'],
  laufschuhe: ['schuhe', 'sportbekleidung'],
  sneaker: ['schuhe'],
  handy: ['smartphones', 'handytarife'],
  urlaub: ['reisen', 'hotels'],
  ferien: ['reisen', 'ferienhauser'],
  fitness: ['fitnessgerate', 'fitnessstudios'],
  gym: ['fitnessstudios'],
  essen: ['food', 'restaurants'],
  kosmetik: ['beauty & gesundheit', 'hautpflege', 'make-up'],
  parfum: ['dufte'],
  internet: ['dsl & glasfaser', 'netzwerk & wlan'],
  wlan: ['netzwerk & wlan'],
  versicherung: ['versicherungen'],
  konzert: ['konzerte'],
  musical: ['shows & musicals'],
  moebel: ['mobel'],
  uhr: ['uhren & schmuck'],
  uhren: ['uhren & schmuck'],
  schmuck: ['uhren & schmuck'],
};

export interface CategoryHit {
  key: string;
  label: string;
  /** Oberkategorie (bei Unterkategorien die übergeordnete). */
  categoryId: CategoryId;
  categoryLabel: string;
  /** Unterkategorie? Dann `label` = Unterkategorie. */
  sub: boolean;
  /** Mode: Abschnitt der Listenansicht. */
  section?: number;
}

export interface SearchResult {
  top: Offer | null;
  /** Top-Treffer nur über eine ähnliche Schreibweise gefunden („Meinten Sie …“). */
  fuzzyTop: boolean;
  more: Offer[];
  /** Passend zum Top-Treffer (gleiche Unterkategorie bzw. Kategorie). */
  related: Offer[];
  relatedLabel: string;
  categoryFirst: boolean;
  terms: string[];
  categoryHits: CategoryHit[];
}

const subcategoriesOf = (id: CategoryId): { label: string; section?: number }[] =>
  id === 'mode'
    ? modeSections
        .map((section, index) => ({ label: section.title, section: index }))
        .filter((entry) => !['Angebot des Monats', 'Aktionen der Woche'].includes(entry.label))
    : (subcategoryProposals[id] ?? []).map((label) => ({ label }));

function textScore(text: string, needle: string): number {
  if (text.startsWith(needle)) return 0;
  if (text.split(/[\s&,/-]+/).some((word) => word.startsWith(needle))) return 1;
  if (needle.length >= 3 && text.includes(needle)) return 2;
  if (similar(text, needle)) return 3;
  return -1;
}

/**
 * Suchvorschläge der Kopfzeile: bester Markentreffer (Top-Treffer mit Angebot), weitere passende oder ähnlich klingende
 * Angebote, alternative Suchbegriffe (Tippfehler, ähnliche Marken) sowie passende Kategorien und Unterkategorien.
 */
export function searchSuggest(query: string, scope: Offer[] = offers): SearchResult {
  const needle = normalize(query.trim());
  if (needle.length < 2) return { top: null, fuzzyTop: false, more: [], related: [], relatedLabel: '', terms: [], categoryHits: [], categoryFirst: false };

  // Angebote: Marke → Titel → Kurztext; je Marke eins, bei Gleichstand nach Beliebtheit.
  const scored = scope
    .map((offer) => {
      const brand = textScore(normalize(offer.brand), needle);
      const title = normalize(offer.title).includes(needle) ? 4 : -1;
      const teaser = needle.length >= 4 && normalize(offer.teaser).split(/[\s&,/().-]+/).includes(needle) ? 5 : -1;
      const score = [brand, title, teaser].filter((value) => value >= 0).sort((a, b) => a - b)[0] ?? -1;
      return { offer, score };
    })
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => a.score - b.score || b.offer.popularity - a.offer.popularity);
  const seen = new Set<string>();
  const unique = scored.filter(({ offer }) => (seen.has(offer.brand) ? false : (seen.add(offer.brand), true)));
  // Top-Treffer: die Marke selbst – auch bei einem Tippfehler (Fosil → Fossil).
  const top = unique[0] && unique[0].score <= 3 ? unique[0].offer : null;
  const more = unique
    .filter(({ offer }) => offer !== top)
    .slice(0, 6)
    .map(({ offer }) => offer);

  // Alternative Begriffe: ähnlich klingende Marken (Tippfehler), wenn sie nicht ohnehin Top-Treffer sind.
  const terms = unique
    .filter(({ score, offer }) => score === 3 && offer !== top)
    .slice(0, 4)
    .map(({ offer }) => offer.brand);

  // Kategorien und Unterkategorien – auch über Umgangssprache (Synonyme) und ähnliche Schreibweisen.
  const needles = [needle, ...Object.entries(SYNONYMS).filter(([key]) => key.startsWith(needle) || (needle.length >= 5 && needle.startsWith(key))).flatMap(([, values]) => values)];
  const hits: (CategoryHit & { score: number })[] = [];
  for (const category of categories) {
    const label = normalize(category.label);
    const catScore = Math.min(...needles.map((n) => textScore(label, n)).map((s) => (s < 0 ? 99 : s)));
    if (catScore < 99) {
      hits.push({ key: category.id, label: category.label, categoryId: category.id, categoryLabel: category.label, sub: false, score: catScore });
      // Treffer auf die Kategorie: ihre Unterkategorien gleich mit anbieten.
      subcategoriesOf(category.id).forEach((sub, index) =>
        hits.push({ key: `${category.id}:${sub.label}`, label: sub.label, categoryId: category.id, categoryLabel: category.label, sub: true, section: sub.section, score: 10 + catScore + index / 100 }),
      );
      continue;
    }
    subcategoriesOf(category.id).forEach((sub) => {
      const subScore = Math.min(...needles.map((n) => textScore(normalize(sub.label), n)).map((s) => (s < 0 ? 99 : s)));
      if (subScore < 99)
        hits.push({ key: `${category.id}:${sub.label}`, label: sub.label, categoryId: category.id, categoryLabel: category.label, sub: true, section: sub.section, score: subScore + 5 });
    });
  }
  // Die Kategorie des Top-Treffers gehört dazu, auch ohne Namenstreffer (Fossil → Mode › Uhren & Schmuck).
  if (top && !hits.some((hit) => hit.categoryId === top.category)) {
    const category = categories.find((entry) => entry.id === top.category)!;
    const section = top.category === 'mode' ? modeSections.findIndex((entry) => entry.ids.includes(top.id) && !['Angebot des Monats', 'Aktionen der Woche'].includes(entry.title)) : -1;
    if (section >= 0)
      hits.push({ key: `mode:${modeSections[section]!.title}`, label: modeSections[section]!.title, categoryId: 'mode', categoryLabel: category.label, sub: true, section, score: 50 });
    hits.push({ key: category.id, label: category.label, categoryId: category.id, categoryLabel: category.label, sub: false, score: 51 });
  }
  const keys = new Set<string>();
  const categoryHits = hits
    .sort((a, b) => a.score - b.score)
    .filter((hit) => (keys.has(hit.key) ? false : (keys.add(hit.key), true)))
    .slice(0, 8)
    .map(({ score: _score, ...hit }) => hit);

  // Passend dazu: Angebote aus derselben Unterkategorie (Mode) bzw. Kategorie wie der Top-Treffer – ohne Top-Treffer aus der
  // ersten passenden (Unter-)Kategorie (Uhr → Uhren & Schmuck, Handy → Technik), nach Beliebtheit.
  const shown = new Set([top, ...more].filter(Boolean).map((offer) => offer!.brand));
  const firstHit = categoryHits[0];
  const section = top
    ? top.category === 'mode'
      ? modeSections.slice(2).find((entry) => entry.ids.includes(top.id))
      : undefined
    : firstHit?.section !== undefined
      ? modeSections[firstHit.section]
      : undefined;
  const relatedCategory = top?.category ?? firstHit?.categoryId;
  const related = relatedCategory
    ? scope
        .filter((offer) => !shown.has(offer.brand) && (section ? section.ids.includes(offer.id) : offer.category === relatedCategory))
        .sort((a, b) => b.popularity - a.popularity)
        .filter((offer) => (shown.has(offer.brand) ? false : (shown.add(offer.brand), true)))
        .slice(0, top ? 4 : 6)
    : [];
  const fuzzyTop = Boolean(top && unique[0]!.score === 3);

  // Der Begriff ist selbst eine Kategorie (Mode, Sport): Kategorien stehen dann zuerst (mobil oben).
  const categoryFirst = hits.some((hit) => !hit.sub && hit.score === 0);
  // Überschrift für „Passend dazu“ ohne Top-Treffer: Mode-Abschnitt, sonst die Oberkategorie (Daten je Unterkategorie gibt es nur in Mode).
  const relatedLabel = firstHit ? (section ? firstHit.label : firstHit.categoryLabel) : '';

  return { top, fuzzyTop, more, related, relatedLabel, terms, categoryHits, categoryFirst };
}
