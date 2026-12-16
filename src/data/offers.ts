import type { CategoryId } from './categories';
import { modeRows, modeSections, type ModeRow } from './mode';
import { offerText, type OfferBlock } from './offerTexts';

/**
 * Angebote des Vorteilsportals (Stand 13.11.2026). Banner, Logos, Texte, Rabatte und Entfernungen
 * sind aus dem Portal übernommen: die Startseite mit 16 Fullsize- und 27 Bigsize-Bannern, die
 * Kategorie „Mode" als Listenansicht (`mode.ts`) und die Detailseite von ABOUT YOU.
 * Die Vorteilscodes sind Beispielcodes: Es wird nichts beim Anbieter eingelöst.
 */

export type OfferSpecialType = 'extra-vorteil' | 'neu' | 'premium-deal' | 'blackweek';

export interface OfferFaq {
  question: string;
  /** Antwort als Fließtext: ein Absatz oder mehrere (lange Bedingungen, z. B. je Nachlass ein Absatz). */
  answer?: string | string[];
  /** Antwort als Aufzählung (z. B. die Nachlässe je Sortiment); steht unter dem Fließtext, wenn es beides gibt. */
  list?: string[];
}

/** Eine Einlöseoption (Figma `.sidebar/kaufoption`): Name, Beschreibung und der persönliche Code. */
export interface OfferCode {
  name: string;
  description: string;
  code: string;
}

/** Standort in der Nähe: Position auf der Karte in Prozent der Kartenfläche (Berlin-Mitte). */
export interface OfferStore {
  map: { x: number; y: number };
  distanceKm: number;
}

export interface OfferContact {
  email?: string;
  phone?: string;
}

export interface Offer {
  id: string;
  brand: string;
  /** Titel in Listen, z. B. „Bär Schuhe - November-Special" (sonst die Marke). */
  title: string;
  category: CategoryId;
  /** Anzeige im Discount-Badge: „-15%", „< -46%" (bis zu), „> -10%" (ab). Ohne Rabatt (CUPRA) leer. */
  discount: string;
  /** Rabatt in Prozent für die Sortierung. */
  discountValue: number;
  /** Ausgeschrieben: „15% Rabatt", „bis zu 46% Rabatt". */
  discountText: string;
  /** Kurztext der Karten und Listen. */
  teaser: string;
  /** Headline der Detailseite. */
  headline: string;
  /** Text der Detailseite: Absätze, hervorgehobener Einstieg, Listen (`offerTexts.ts`). */
  body: OfferBlock[];
  options: OfferCode[];
  faqs: OfferFaq[];
  /** Kontakt des Anbieters für Fragen zum Angebot (Hinweis in der Seitenleiste): E-Mail-Adresse und/oder Telefonnummer. */
  contact?: OfferContact;
  /** Banner der Startseite: fullsize (318:151) oder bigsize (196:151). Nur-Listen-Angebote haben keins. */
  image?: string;
  format?: 'fullsize' | 'bigsize';
  logo?: string;
  special?: { type: OfferSpecialType; label?: string };
  /** Befristete Aktion: verbleibende Tage. */
  daysLeft?: number;
  /** Entfernung zum nächsten Standort (10117 Berlin). */
  distanceKm?: number;
  /** Standort auf dem Kartenausschnitt Berlin-Mitte (nur bis ca. 1,6 km). */
  store?: OfferStore;
  /** Bilder der Detailseite. */
  detail?: { hero?: string; campaign?: string; brands?: { name: string; logo: string }[] };
  addedAt: string;
  popularity: number;
}

const bannerFiles = import.meta.glob<string>('../assets/angebote/*.jpg', { eager: true, import: 'default' });
const logoFiles = import.meta.glob<string>('../assets/{logos,brands}/*.png', { eager: true, import: 'default' });
const detailFiles = import.meta.glob<string>('../assets/detail/*.{jpg,png}', { eager: true, import: 'default' });
const galleryFiles = import.meta.glob<string>('../assets/galerie/*.{jpg,webp}', { eager: true, import: 'default' });
/** Weitere Bilder eines Angebots für die Galerie der Detailseite: `assets/galerie/<id>-<n>.jpg` oder `.webp`. */
const gallery = (id: string) =>
  Object.keys(galleryFiles)
    .filter((file) => file.startsWith(`../assets/galerie/${id}-`))
    .sort()
    .map((file) => galleryFiles[file]!);
/** Alle Bilder eines Angebots: Motiv oder Banner zuerst, dann weitere Bilder (das Kampagnenbild steht eigens unter dem Text). Das
 * Markenlogo gehört nicht dazu: Galeriebilder füllen ihre Fläche ganz aus, ein Logo würde dabei beschnitten. */
/** Angebote, deren Galerie nur aus den hochauflösenden Galeriebildern besteht (das kleinere Kartenmotiv bleibt draußen). */
const GALLERY_ONLY = new Set(['subway']);
export const offerImages = (offer: Offer): string[] => GALLERY_ONLY.has(offer.id) ? gallery(offer.id) : [
  ...new Set(
    [
      offer.detail?.hero ?? offer.image,
      ...gallery(offer.id),
      offer.detail?.hero ? offer.image : undefined,
    ].filter(
      (src): src is string => Boolean(src)
    )
  ),
];
const banner = (id: string) => bannerFiles[`../assets/angebote/${id}.jpg`];
const logo = (id: string) => logoFiles[`../assets/logos/${id}.png`] ?? logoFiles[`../assets/brands/${id}.png`];
const detailFile = (name: string) => detailFiles[`../assets/detail/${name}`]!;

/* ── Rabatt-Schreibweise ─────────────────────────────────────────────────────────── */

/** `25` fester Rabatt · `<25` bis zu · `>20` ab · leer: kein Prozent-Rabatt. */
function parseDiscount(spec: string) {
  if (!spec) return { discount: '', discountValue: 0, discountText: 'Sonderkonditionen' };
  const value = Number(spec.replace(/[<>]/, ''));
  if (spec.startsWith('<')) return { discount: `< ${value}%`, discountValue: value, discountText: `bis zu ${value}% Rabatt` };
  if (spec.startsWith('>')) return { discount: `> ${value}%`, discountValue: value, discountText: `ab ${value}% Rabatt` };
  return { discount: `${value}%`, discountValue: value, discountText: `${value}% Rabatt` };
}

/* ── Standorte: Kartenausschnitt Berlin-Mitte, 1200 × 1200 px, ca. 2,9 m je px ────────── */

const MAP_SIZE = 1200;
const PX_PER_KM = 345;
/** Eigener Standort (10117 Berlin, Friedrichstraße / Unter den Linden). */
export const USER_MAP_POSITION = { x: (470 / MAP_SIZE) * 100, y: (560 / MAP_SIZE) * 100 };
const MAP_RADIUS_KM = 1.6;

function hash(text: string): number {
  let value = 7;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) % 100_003;
  return value;
}

/** Feste Positionen, wo der Ort bekannt ist; sonst Richtung aus der ID, Abstand aus der Entfernung. */
const KNOWN_POSITIONS: Record<string, { x: number; y: number }> = {
  // Theater am Potsdamer Platz
  'cirque-du-soleil': { x: (157 / MAP_SIZE) * 100, y: (838 / MAP_SIZE) * 100 },
};

function storeFor(id: string, distanceKm: number | undefined): OfferStore | undefined {
  if (distanceKm === undefined || distanceKm > MAP_RADIUS_KM) return undefined;
  const known = KNOWN_POSITIONS[id];
  if (known) return { map: known, distanceKm };
  const angle = ((hash(id) % 360) / 180) * Math.PI;
  const radius = Math.max(distanceKm, 0.12) * PX_PER_KM;
  const x = 470 + Math.cos(angle) * radius;
  const y = 560 + Math.sin(angle) * radius;
  const clamp = (value: number) => Math.min(96, Math.max(4, (value / MAP_SIZE) * 100));
  return { map: { x: clamp(x), y: clamp(y) }, distanceKm };
}

/* ── Einlösung und FAQ ───────────────────────────────────────────────────────────── */

function codeFor(id: string): string {
  const letters = id.replace(/[^a-z0-9]/g, '').toUpperCase().slice(0, 4).padEnd(3, 'X');
  return `CB-${letters}-${(hash(id) * 7919).toString(36).toUpperCase().slice(0, 5)}`;
}

/** Angebote, die in der Filiale eingelöst werden: Die Kaufoption heißt „{Rabatt} in der Filiale". */
const IN_STORE = new Set(['subway']);

/** Eigene Bezeichnung der Online-Kaufoption einzelner Angebote. */
const OPTION_NAMES: Record<string, string> = { 'paul-hewitt': '25% Nachlass' };

function defaultOptions(id: string, brand: string, discountText: string, local: boolean): OfferCode[] {
  if (IN_STORE.has(id)) {
    return [
      {
        name: `${discountText.replace(' Rabatt', '')} in der Filiale`,
        description: `Sichern Sie sich Ihren Gutschein und zeigen Sie den QR-Code in einem teilnehmenden Restaurant von ${brand} an der Kasse vor.`,
        code: codeFor(id),
      },
    ];
  }
  const options: OfferCode[] = [
    {
      name: OPTION_NAMES[id] ?? `Online ${discountText.replace(' Rabatt', '')}`,
      description: `Fordern Sie Ihren persönlichen Gutscheincode an und lösen Sie ihn im Onlineshop von ${brand} ein.`,
      code: codeFor(id),
    },
  ];
  if (local) {
    options.push({
      name: 'Vor Ort',
      description: 'Zeigen Sie Ihren persönlichen Gutscheincode vor Ort an der Kasse vor.',
      code: codeFor(`${id}-vor-ort`),
    });
  }
  return options;
}

/** Eigene Fragen und Antworten einzelner Angebote (vom Anbieter geliefert). */
const OWN_FAQS: Record<string, OfferFaq[]> = {
  'paul-hewitt': [
    { question: 'Was ist Ihr Mitarbeitervorteil?', list: ['25% Rabatt auf reguläre Artikel und auf Sale-Artikel'] },
    { question: 'Welche Bedingungen sollten Sie beachten?', list: ['Mindestbestellwert: 59 €', 'Nicht kombinierbar mit anderen Aktionsrabatten.'] },
    { question: 'Wie lösen Sie das Angebot ein?', list: ['Geben Sie den Gutscheincode im Onlineshop ein.'] },
  ],
  subway: [
    {
      question: 'Was ist Ihr Mitarbeitervorteil?',
      answer:
        'Gerne bieten wir Ihnen einen Nachlass von 30% auf regulär bepreiste Subway-Produkte außer Getränke in teilnehmenden Restaurants an: https://www.dein-subway.de/restaurantfinder/',
    },
    {
      question: 'Welche Bedingungen sollten Sie beachten?',
      answer:
        'Der Gutschein ist nur einmal pro Tag und pro Person verwendbar. Pro Bestellung kann maximal ein Gutschein eingelöst werden. Der Couponcode ist nur einmal einlösbar. Getränke sind ausgenommen. Nicht mit anderen Angeboten oder Aktionen, z. B. Sparmenüs oder Sub des Tages, kombinierbar.',
    },
    {
      question: 'Wie lösen Sie das Angebot ein?',
      answer: 'Einlösung ausschließlich an der Kasse mit gültigem QR-Code in teilnehmenden Subway-Restaurants vor Ort.',
    },
  ],
};

function defaultFaqs(discountText: string, local: boolean): OfferFaq[] {
  return [
    {
      question: 'Was ist Ihr Mitarbeitervorteil?',
      answer:
        discountText === 'Sonderkonditionen'
          ? 'Gerne bieten wir Ihnen exklusive Sonderkonditionen an.'
          : `Gerne bieten wir Ihnen einen Nachlass von ${discountText.replace(' Rabatt', '')} an.`,
    },
    {
      question: 'Welche Bedingungen sollten Sie beachten?',
      list: [
        'Der Gutscheincode ist persönlich, nicht übertragbar und ausschließlich zum privaten Gebrauch bestimmt.',
        'Nicht kombinierbar mit anderen Aktionen, Rabatten oder Gutscheinen.',
        'Gilt nicht für Versandkosten und Geschenkgutscheine.',
        'Keine Barauszahlung oder rückwirkende Anrechnung.',
      ],
    },
    {
      question: 'Wie lösen Sie das Angebot ein?',
      answer: local
        ? 'Das Angebot kann online und vor Ort in Anspruch genommen werden. Online geben Sie den Gutscheincode am Ende des Bestellvorgangs ein, vor Ort zeigen Sie ihn an der Kasse vor.'
        : 'Das Angebot kann ausschließlich online in Anspruch genommen werden. Geben Sie den Gutscheincode am Ende des Bestellvorgangs im Onlineshop ein.',
    },
  ];
}

/* ── Startseite ──────────────────────────────────────────────────────────────────── */

interface StartRow {
  id: string;
  brand: string;
  category: CategoryId;
  discount: string;
  teaser: string;
  distanceKm?: number;
  isNew?: boolean;
  /** Restlaufzeit in Tagen (Beispielwert der Vorschau) – nur bei einzelnen Angeboten. */
  daysLeft?: number;
}

const start = (
  id: string,
  brand: string,
  category: CategoryId,
  discount: string,
  teaser: string,
  extra: Pick<StartRow, 'distanceKm' | 'isNew' | 'daysLeft'> = {}
): StartRow => ({ id, brand, category, discount, teaser, ...extra });

const NEU = { isNew: true };

/** 16 `fullsize-banner` in der Reihenfolge der Startseite. */
const fullsizeRows: StartRow[] = [
  start('fossil', 'Fossil', 'mode', '<46', 'Sparen Sie auf den regulären Preis: 46% auf Schmuck, 40% auf Uhren, 29% auf Taschen & Geldbörsen – plus zusätzlich extra 5% Rabatt auf Outlet-Artikel!', NEU),
  start('subway', 'Subway', 'food', '30', 'Großer Hunger, großer Deal! Sichern Sie sich jetzt satte 30% Rabatt bei Subway® und genießen Sie Ihren nächsten Lieblingsmoment. Jetzt zugreifen!', { ...NEU, daysLeft: 5 }),
  start('sodastream', 'sodastream', 'wohnen', '15', 'Entdecken Sie Wassersprudler, drink mixes, Flaschen & Zubehör. 15% auch auf bereits reduzierte Artikel. Jetzt Lieblingsprodukte sichern und sparen!', { ...NEU, daysLeft: 12 }),
  start('russell-hobbs', 'Russell Hobbs', 'wohnen', '<30', 'Moderne und praktische Helfer für mehr Komfort im Alltag: Entdecken Sie vielseitige Produkte für Ihr Zuhause und erhalten Sie jetzt bis zu 30% Rabatt.', NEU),
  start('nordsee', 'NORDSEE', 'food', '21', 'Jetzt 21% Rabatt bei NORDSEE sichern! Entdecken Sie feine Fischspezialitäten und genießen Sie Ihren Vorteil bei Ihrem nächsten Besuch bei NORDSEE.', { isNew: true, distanceKm: 1.9 }),
  start('sportstech', 'SPORTSTECH', 'sport', '<20', 'Ihr Fitnessstudio zu Hause: Laufbänder, Rudergeräte, Crosstrainer, Kraftstationen & mehr von SPORTSTECH – jetzt zu Ihrem persönlichen Vorteilspreis.'),
  start('jysk', 'JYSK', 'wohnen', '10', 'Sei es alles für guten Schlaf, moderne Deko & Möbel im zeitlosen Skandi-Look: Die passenden Produkte für Ihr Zuhause finden Sie bei uns im Onlineshop!', { distanceKm: 2.4 }),
  start('lenovo', 'Lenovo', 'technik', '12', 'Entdecken Sie smarte Desktop-Computer, Laptops, Tablets, Business Geräte und Gaming Modelle zu attraktiven Preisen & sichern Sie sich 12% Rabatt!'),
  start('fitness-first', 'Fitness First', 'sport', '20', 'Entdecken Sie Fitness First BLACK: Sichern Sie sich 20% auf Ihren Wochentarif und genießen Sie Premium-Training, moderne Ausstattung und Wellness.', { distanceKm: 0.0 }),
  start('emma', 'Emma', 'wohnen', '<20', 'Besserer Schlaf beginnt hier: Sichern Sie sich mit Corporate Benefits bis zu 20% Rabatt auf ausgewählte Emma Produkte, entwickelt für besseren Schlaf.'),
  start('mac', 'M·A·C', 'beauty-gesundheit', '40', 'Entdecken Sie MAC Cosmetics - die Marke, der weltweit professionelle Make-up-Artists vertrauen. Sichern Sie sich 40% Rabatt! Jetzt nicht verpassen!'),
  start('sennheiser', 'Sennheiser', 'technik', '<35', 'Der perfekte Begleiter: Mit Kopfhörern und Soundbars von Sennheiser ist vollendeter Musikgenuss garantiert, unabhängig davon, wo Sie sich aufhalten.'),
  start('erwin-mueller', 'Erwin Müller', 'wohnen', '20', 'Hier finden Sie Schönes für Schlafen, Bad & Wohnen sowie personalisierte Geschenke für die ganze Familie! Sichern Sie sich jetzt Ihren Rabatt!'),
  start('cupra', 'CUPRA', 'auto', '', 'Entdecken Sie die CUPRA Modellvielfalt zu Top-Leasingkonditionen und erleben Sie sportlichen Fahrspaß, Komfort & unvergessliche Familienmomente!'),
  start('klarmobil', 'klarmobil', 'mobilfunk', '<25', 'Sparen Sie bei klarmobil bis zu 25% auf Ihren Mobilfunktarif. Wählen Sie aus Tarifen in den D-Netzen oder im Telefónica-Netz – ab 4,99 € monatlich.'),
  start('1und1', '1&1', 'mobilfunk', '<29', 'DSL und Glasfaser inklusive dem neuen 1&1 HomeServer Pro mit Wi-Fi 7. Nutzen Sie die aktuellste Generation der drahtlosen Netzwerktechnologie.'),
];

/** 27 `bigsize-banner` in der Reihenfolge der Startseite. */
const bigsizeRows: StartRow[] = [
  start('floris-van-bommel', 'Floris van Bommel', 'mode', '15', 'Erhalten Sie 15% Rabatt auf die Schuhkollektion im offiziellen Floris van Bommel Onlineshop und in den Markengeschäften in Köln und Düsseldorf.', NEU),
  start('buah', 'buah', 'food', '15', 'Entdecken Sie bei buah die natürliche Süßigkeiten-Alternative: 0% Zusatzstoffe, 100% Frucht, höchste Qualität. Sichern Sie sich jetzt 15% Rabatt.', { ...NEU, daysLeft: 9 }),
  start('moebel-martin', 'Möbel Martin', 'wohnen', '15', 'Entdecken Sie Möbel, Küchen und Wohnaccessoires bei MÖBEL MARTIN und sichern Sie sich dabei jetzt 15% Rabatt für Ihr persönliches Wohnfühl-Zuhause.', NEU),
  start('g-data', 'G DATA CyberDefense', 'technik', '35', 'IT-Sicherheit „Made in Germany" – jetzt 35 % Rabatt bei G DATA sichern und PC, Mac & Mobilgeräte vor Viren, Phishing und Datenverlust schützen.', NEU),
  start('le-boat', 'Le Boat', 'reisen', '10', 'Buchen Sie Ihren führerscheinfreien Hausbooturlaub mit Le Boat und erleben Sie Europas und Kanadas schönste Wasserwege mit 10% Zusatzrabatt.', NEU),
  start('7hauben', '7hauben', 'freizeit', '65', 'Lernen Sie Kochen und Backen online von Spitzenköchen wie Johann Lafer und Roland Trettl. Mit Ihrem Gutscheincode sparen Sie 65% auf den Jahrespass!', NEU),
  start('traveltraeger', 'travelträger', 'auto', '15', 'Mehr Platz im Urlaub: Mieten Sie Thule Dachboxen, Heckboxen und Fahrradträger bei travelträger – inklusive Montagehilfe vor Ort & jetzt 15% Rabatt!', { isNew: true, distanceKm: 7.7 }),
  start('devolo', 'devolo', 'technik', '26', '26% Vorteilsrabatt auf devolo Heimnetzwerk-Produkte: schnelles WLAN und stabiles Internet in jedem Raum Ihres Zuhauses. Jetzt bestellen und sparen!', NEU),
  start('impress', 'Impress', 'beauty-gesundheit', '<24', 'Sichern Sie sich ihr perfektes Lächeln. Mit unsichtbaren Zahnschienen von DR SMILE begradigen Sie Ihre Zähne diskret. Jetzt mit bis zu 24% Rabatt.', { isNew: true, distanceKm: 3.4 }),
  start('estee-lauder', 'Estée Lauder', 'beauty-gesundheit', '40', 'Entdecken Sie Estée Lauder und gönnen Sie Ihrer Haut besondere Pflege. Jetzt 40% Nachlass auf ausgewählte Beauty-Favoriten sichern und strahlen.'),
  start('melitta', 'Melitta', 'wohnen', '<30', 'Melitta® Genussmomente mit 30% Rabatt auf Vollautomaten und 25% Rabatt auf Filterkaffeemaschinen, Kaffeemühlen, Milchaufschäumer und Wasserkocher.'),
  start('holy', 'Holy Softdrinks', 'food', '15', 'Trinken Sie sich mit gutem Gewissen durch den Winter - und sparen Sie 15%! Entdecken Sie unsere Iced Teas, Milkshakes, Hydration- & Energy-Drinks.'),
  start('myprotein', 'Myprotein', 'sport', '<20', 'Mehr erreichen. Grenzen durchbrechen. Potenzial entfalten. Entdecken Sie Sporternährung, Supplements & Sportbekleidung – mit bis zu 20% Rabatt!'),
  start('clinique', 'Clinique', 'beauty-gesundheit', '45', 'Von dermatologisch entwickelter Pflege bis hin zu unverzichtbaren Make-up-Favoriten: Entdecken Sie jetzt Ihre Clinique Essentials mit 45% Rabatt.'),
  start('gorilla-sports', 'Gorilla Sports', 'sport', '<20', 'Möchten Sie so richtig fit werden? Richten Sie Ihr Home-Gym mit Gorilla Sports ein - 20% Rabatt auf Fitnessgeräte und 10% extra auf Sale-Produkte.'),
  start('bissell', 'BISSELL', 'wohnen', '<30', 'Sichern Sie sich ein BISSELL-Gerät mit bis zu 30% Rabatt! Unsere Expertise beschert Ihrem Zuhause & Ihrer Familie echte Sauberkeit & Behaglichkeit.'),
  start('warehouse-one', 'Warehouse One', 'sport', '<15', 'Bleiben Sie stylisch durch den Winter – mit UGG, Salomon, The North Face, Save the Duck & mehr. Jetzt 15% auf ausgewählte Wintermode & Streetwear!'),
  start('trotec', 'Trotec', 'wohnen', '15', 'Genießen Sie mit den Trotec Heizgeräten jetzt angenehme Wärme im Freien. Komfort und Wärme für Ihre Terrasse, Balkon, Garten und vieles mehr.'),
  start('stelton', 'Stelton', 'wohnen', '<38', '38% Rabatt auf Stelton Design + 10% auf bereits reduzierte Artikel sichern. Stelton Design-Ikonen für Küche & Zuhause - zeitlos & funktional.'),
  start('johnson-fitness', 'Johnson Fitness', 'sport', '20', 'Ob Laufbänder, Kraftstationen oder Massagegeräte – bei Johnson Fitness und Wellness profitieren Sie jetzt von 15% Rabatt auf das ganze Sortiment!', { distanceKm: 6.6 }),
  start('fidelity', 'Fidelity International', 'finanzen', '<40', 'Investieren zu Top-Konditionen. Starten Sie jetzt in Ihre finanzielle Zukunft und sichern Sie sich attraktive Vorteile bei der Depoteröffnung.'),
  start('heise-plus', 'heise+', 'technik', '55', 'Ein Jahr heise+ mit 55% Rabatt sichern: Fundierte Recherchen, Analysen und tiefgehende IT-Inhalte aus c’t, iX, Make, Mac & i und c’t Fotografie.'),
  start('phantasialand', 'Phantasialand Wintertraum', 'tickets', '>10', 'Erleben Sie den Phantasialand Wintertraum bei einem winterlichen Kurzurlaub. Jetzt Übernachtung inkl. Tickets im Hotel Ling Bao und Matamba sichern!', { distanceKm: 487 }),
  start('cirque-du-soleil', 'Cirque du Soleil ALIZÉ', 'tickets', '<25', 'Nutzen Sie jetzt Ihren attraktiven Vorteilsrabatt und tauchen Sie ein in eine Welt voller Magie und Weltklasse-Artistik am Berliner Potsdamer Platz.', { distanceKm: 1.0 }),
  start('holiday-on-ice', 'HOLIDAY ON ICE - MIRAGE', 'tickets', '<35', 'Erleben Sie Festival-Feeling, Glamour, Weltklasse-Eiskunstlauf, Luftakrobatik und actiongeladenes Stunt Skating! Jetzt bis zu 35% Rabatt sichern.', { distanceKm: 1.6 }),
  start('wintersport', 'Wintersport Highlights', 'tickets', '15', 'Erleben Sie die Top-Events des Deutschen Skiverbandes und sichern Sie sich 15% für Biathlon auf Schalke, in Oberhof und den Skisprung Weltcup in Willingen!', { distanceKm: 273.5 }),
  start('palazzo', 'PALAZZO - Die Dinner-Show im Spiegelpalast', 'tickets', '20', 'Sichern Sie sich das Vorteilsangebot für die Dinner-Show PALAZZO im Spiegelpalast und sparen Sie 20% auf den regulären Preis!', { distanceKm: 3.1 }),
];

/**
 * Weitere Angebote ohne Banner (nur Liste und Detailseite): Detailtexte aus dem Portal übernommen (`offerTexts.ts`).
 * Bilder liegen für sie nicht vor.
 */
const listRows: (StartRow & { daysLeft?: number })[] = [
  start('wmf', 'WMF', 'technik', '<30', 'Smarte Küchenhelfer für höchsten Genuss: 20% auf Kaffeevollautomaten, Avantgarde Küchenmaschine und Pizzaiolo Pro Pizzaofen, 30% auf das restliche Sortiment.'),
  {
    ...start('kitchenaid', 'KitchenAid', 'technik', '<50', 'Befristete Aktion: Feiern Sie Weihnachten mit KitchenAid! Sichern Sie sich bis zu 50% statt bis zu 40% auf Küchenfavoriten.'),
  },
  {
    ...start('philips', 'Philips', 'beauty-gesundheit', '<50', 'Weihnachten wird schöner mit Philips! Sparen Sie bis zum 31.12.2026 bis zu 50% statt bis zu 40% auf ausgewählte Produkte rund um Körperpflege.'),
    daysLeft: 22,
  },
];

/* ── Zusammenbau ─────────────────────────────────────────────────────────────────── */

const isLocal = (distanceKm: number | undefined) => distanceKm !== undefined && distanceKm <= 30;

function fromStart(row: StartRow, format: 'fullsize' | 'bigsize', index: number): Offer {
  const parsed = parseDiscount(row.discount);
  return {
    id: row.id,
    brand: row.brand,
    title: row.brand,
    category: row.category,
    ...parsed,
    teaser: row.teaser,
    ...offerText({ id: row.id, brand: row.brand, category: row.category, teaser: row.teaser }),
    options: defaultOptions(row.id, row.brand, parsed.discountText, isLocal(row.distanceKm)),
    faqs: OWN_FAQS[row.id] ?? defaultFaqs(parsed.discountText, isLocal(row.distanceKm)),
    image: banner(row.id),
    format,
    logo: logo(row.id),
    // Steht neben dem Reiter eine Laufzeit, heißt er „Extra Vorteil" statt „Neu" (befristeter Vorteil).
    special: row.isNew ? { type: row.daysLeft !== undefined ? 'extra-vorteil' : 'neu' } : undefined,
    daysLeft: row.daysLeft,
    distanceKm: row.distanceKm,
    store: storeFor(row.id, row.distanceKm),
    // Reihenfolge der Startseite = Aktualität: „Neu" zuerst.
    addedAt: row.isNew ? `2026-11-${String(12 - Math.min(index, 9)).padStart(2, '0')}` : '2026-10-01',
    popularity: 60 - index,
  };
}

/** Neue Angebote der Mode-Sidebar in dieser Reihenfolge. */
const MODE_NEWEST = ['astrid-lindgren', 'floris-van-bommel', 'fossil', 'shoepassion', 'woehrl'];
/** „Top 5 Angebote meiner Kollegen" der Kategorie Mode (soweit dort gelistet). */
const MODE_TOP = ['about-you', 'tchibo', 'fossil', 'christ', 'fielmann'];

function fromMode(row: ModeRow, index: number): Offer {
  const parsed = parseDiscount(row.discount);
  const brand = row.brand ?? row.title;
  const newestRank = MODE_NEWEST.indexOf(row.id);
  const topRank = MODE_TOP.indexOf(row.id);
  return {
    id: row.id,
    brand,
    title: row.title,
    category: 'mode',
    ...parsed,
    teaser: row.teaser,
    ...offerText({ id: row.id, brand, category: 'mode', teaser: row.teaser }),
    options: defaultOptions(row.id, brand, parsed.discountText, isLocal(row.distanceKm)),
    faqs: OWN_FAQS[row.id] ?? defaultFaqs(parsed.discountText, isLocal(row.distanceKm)),
    logo: logo(row.id === 'luamaya-adventskalender' ? 'luamaya' : row.id),
    special: row.special ? { type: row.special === 'neu' && row.daysLeft !== undefined ? 'extra-vorteil' : row.special } : undefined,
    daysLeft: row.daysLeft,
    distanceKm: row.distanceKm,
    store: storeFor(row.id, row.distanceKm),
    addedAt: newestRank >= 0 ? `2026-11-${String(10 - newestRank).padStart(2, '0')}` : '2026-09-01',
    popularity: topRank >= 0 ? 100 - topRank : 40 - index / 10,
  };
}

/** adidas (Extra-Vorteil-Special): Einlöseoptionen aus dem Portal – online per Gutscheincode, in der Filiale per Coupon. */
const adidasOptions: OfferCode[] = [
  {
    name: 'Bis zu 30% Nachlass',
    description:
      'Fordern Sie hier Ihren persönlichen Gutscheincode an und lösen Sie diesen im Onlineshop ein. Bitte beachten Sie, dass einige Produkte ausgeschlossen sein können. Bitte beachten Sie, dass Sie nur über den Button „Onlineshop“ Zugang zur vollen Auswahl der Kollektion erhalten.',
    code: codeFor('adidas'),
  },
  {
    name: '20% in der Filiale',
    description: 'Laden Sie sich hier Ihren Coupon herunter und drucken Sie diesen danach aus. Gültig in ausgewählten Stores.',
    code: codeFor('adidas-filiale'),
  },
];

/** ABOUT YOU: Inhalte der Angebotsdetailseite. */
const aboutYou: Partial<Offer> = {
  options: [
    {
      name: 'Online 15%',
      description:
        'Fordern Sie hier Ihren persönlichen Gutscheincode an und lösen Sie diesen im Onlineshop ein. Bitte beachten Sie die Ausschlüsse, die in den FAQs hinterlegt sind. Der Mindestbestellwert beträgt EUR 75.',
      code: codeFor('about-you'),
    },
  ],
  faqs: [
    {
      question: 'Was ist Ihr Mitarbeitervorteil?',
      answer: 'Gerne bieten wir Ihnen einen Nachlass von 15% in unserem Onlineshop an.',
    },
    {
      question: 'Welche Bedingungen sollten Sie beachten?',
      answer:
        'Bitte beachten Sie, dass der Gutscheincode am Ende des Bestellvorgangs im Onlineshop eingegeben werden muss. Der Mindestbestellwert beträgt EUR 75, der maximale Bestellwert EUR 1000. Die Versandkosten betragen EUR 4,90. Für Bestellungen ab EUR 29,90 ist der Versand kostenlos. Kostenloser Rückversand. Der Gutschein gilt nicht für Kosmetik- und Pflegeprodukte und nicht für die Marken Carhartt und On. Der Gutschein ist kompatibel mit regulär bepreisten Produkten sowie Sale Produkten (roter Sale Flag am Produkt). Der Gutschein kann nicht auf DEAL Rabatte (DEAL Flag am Produkt) angewendet werden. In einem Warenkorb kann entweder der Gutschein oder der DEAL Rabatt genutzt werden.',
    },
    {
      question: 'Wie lösen Sie das Angebot ein?',
      answer: 'Das Angebot kann ausschließlich online in Anspruch genommen werden.',
    },
  ],
  detail: {
    hero: detailFile('about-you-motiv.jpg'),
    campaign: detailFile('about-you-kampagne.jpg'),
    brands: [
      ['Levi’s', 'levis'],
      ['JACK & JONES', 'jack-jones'],
      ['ONLY', 'only'],
      ['Guido Maria Kretschmer', 'guido-maria-kretschmer'],
      ['RÆRE by Lorena Rae', 'raere'],
      ['EDITED', 'edited'],
      ['The North Face', 'the-north-face'],
      ['Calvin Klein', 'calvin-klein'],
      ['Tommy Hilfiger', 'tommy-hilfiger'],
      ['Tamaris', 'tamaris'],
      ['LeGer by Lena Gercke', 'leger'],
      ['GUESS', 'guess'],
      ['Nike', 'nike'],
      ['HUGO', 'hugo'],
      ['BIRKENSTOCK', 'birkenstock'],
    ].map(([name, file]) => ({ name: name!, logo: detailFile(`marke-${file}.png`) })),
  },
};

function buildOffers(): Offer[] {
  const byId = new Map<string, Offer>();
  fullsizeRows.forEach((row, index) => byId.set(row.id, fromStart(row, 'fullsize', index)));
  bigsizeRows.forEach((row, index) => byId.set(row.id, fromStart(row, 'bigsize', index + fullsizeRows.length)));
  modeRows.forEach((row, index) => {
    const existing = byId.get(row.id);
    const fromList = fromMode(row, index);
    // Fossil und Floris van Bommel stehen auf der Startseite und in der Mode-Liste: ein Angebot.
    byId.set(row.id, existing ? { ...existing, logo: fromList.logo, popularity: Math.max(existing.popularity, fromList.popularity) } : fromList);
  });
  listRows.forEach((row, index) => {
    const offer = fromStart(row, 'bigsize', index + fullsizeRows.length + bigsizeRows.length);
    byId.set(row.id, { ...offer, format: undefined, image: undefined, daysLeft: row.daysLeft });
  });
  byId.set('about-you', { ...byId.get('about-you')!, ...aboutYou });
  byId.set('adidas', { ...byId.get('adidas')!, options: adidasOptions });
  return [...byId.values()];
}

/** FAQ-Inhalte aus dem Portal – ersetzen je Angebot die Standardantworten (dieselben drei Fragen). */
const OFFER_FAQS: Record<string, OfferFaq[]> = {
  adidas: [
    {
      question: 'Was ist Ihr Mitarbeitervorteil?',
      list: [
        'Befristet bis zum 18.12.2026: 30% statt 20% online auf ausgewählte Vollpreis Artikel',
        '20% in ausgewählten Stores (Coupon zum Ausdrucken)',
      ],
    },
    {
      question: 'Welche Bedingungen sollten Sie beachten?',
      answer:
        'Einige Produkte sind von Rabattierungen ausgeschlossen, diese werden auf der jeweiligen Produktseite ausgewiesen. Mögliche weitere Einschränkungen werden auf der Webseite bekannt gegeben. Nur über den Button „Onlineshop“ erhalten Sie Zugang zur vollen Auswahl der Kollektion.',
    },
    {
      question: 'Wie lösen Sie das Angebot ein?',
      list: ['Online: Gutscheincode anfordern und im Onlineshop einlösen.', 'In der Filiale: Coupon herunterladen, ausdrucken und in einem ausgewählten Store vorzeigen.'],
    },
  ],
  fossil: [
    {
      question: 'Was ist Ihr Mitarbeitervorteil?',
      list: ['46% auf Schmuck', '40% auf Uhren', '29% auf Taschen & Geldbörsen', '5% Rabatt auf Sale-Artikel (im Outlet-Bereich der Marke)'],
    },
    {
      question: 'Welche Bedingungen sollten Sie beachten?',
      list: [
        'Nicht kombinierbar mit anderen Aktionen/Rabatten.',
        'Gilt nicht für limitierte Auflagen, die Signature-Kollektion, Sonnenbrillen, Sondereditionen oder Kooperationen.',
        'Keine Barauszahlung oder rückwirkende Anrechnung.',
      ],
    },
    {
      question: 'Wie lösen Sie das Angebot ein?',
      list: ['Geben Sie den Gutscheincode im Onlineshop ein.'],
    },
  ],
  wmf: [
    {
      question: 'Was ist Ihr Mitarbeitervorteil?',
      answer:
        'Gerne bieten wir Ihnen einen Nachlass von 20% auf Kaffeevollautomaten, Avantgarde Küchenmaschine und Pizzaiolo Pro Pizzaofen und 30% auf das restliche Sortiment im WMF Onlineshop an.',
    },
    {
      question: 'Welche Bedingungen sollten Sie beachten?',
      answer: [
        'Den 20% Nachlass erhalten Sie ausschließlich auf die Kaffeevollautomaten 840L, 890L, 640, den Pizzaiolo Pro Pizzaofen, sowie die Avantgarde Küchenmaschine.',
        'Beim 30% Nachlass sind ausgeschlossen: alle mit „Sale", „Lagerverkauf" und „Black Week" gekennzeichneten Produkte, alle Bundles, die Kaffeevollautomaten 640, 680, 880L, 780, die Espresso Pro, Espresso Pro Silk sowie alle Planchas und Outdoor-Produkte.',
        'Bitte beachten Sie, dass Sie nur 1x pro Monat einen Gutschein anfordern können. Dieser muss im Onlineshop eingegeben werden. Es gelten die Lieferbedingungen gemäß WMF Onlineshop. Der Gutschein ist nicht mit anderen Rabatten und Aktionen, sowie dem Affiliate-Programm kombinierbar und gilt nicht für Versandkosten. Eine Barauszahlung des Gutscheinwertes ist nicht möglich. Der Nutzer ist dazu angehalten, den Gutschein ausschließlich zum persönlichen Gebrauch zu nutzen.',
      ],
    },
    {
      question: 'Wie lösen Sie das Angebot ein?',
      answer: 'Das Angebot kann ausschließlich online in Anspruch genommen werden.',
    },
  ],
};

/** Kontakte der Anbieter – nur dort, wo eine echte Adresse oder Nummer vorliegt. */
const OFFER_CONTACTS: Record<string, OfferContact> = {
  fossil: { email: 'ecommerce@fossil.de' },
};

export const offers: Offer[] = buildOffers().map((offer) => {
  const contact = OFFER_CONTACTS[offer.id];
  const faqs = OFFER_FAQS[offer.id];
  // Kampagnenbild je Angebot: `assets/detail/<id>-kampagne.jpg`.
  const campaign = detailFiles[`../assets/detail/${offer.id}-kampagne.jpg`];
  return {
    ...offer,
    ...(contact ? { contact } : {}),
    ...(faqs ? { faqs } : {}),
    ...(campaign ? { detail: { ...offer.detail, campaign } } : {}),
  };
});

export function findOffer(id: string | undefined): Offer | undefined {
  return offers.find((offer) => offer.id === id);
}

export const pickOffers = (ids: string[]): Offer[] =>
  ids.map((id) => findOffer(id)).filter((offer): offer is Offer => Boolean(offer));

/* ── Zusammenstellungen ──────────────────────────────────────────────────────────── */

export const startFullsizeIds = fullsizeRows.map((row) => row.id);
export const startBigsizeIds = bigsizeRows.map((row) => row.id);

/** Abschnitte der Listenansicht je Kategorie. Mode ist wie im Portal gegliedert. */
export interface OfferSection {
  title?: string;
  offers: Offer[];
}

export const modeOfferSections: OfferSection[] = modeSections.map((section) => ({
  title: section.title,
  offers: pickOffers(section.ids),
}));

/** Die fünf neuesten Angebote, optional einer Kategorie. */
export const newestOffers = (category?: CategoryId): Offer[] =>
  offers
    .filter((offer) => !category || offer.category === category)
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt) || b.popularity - a.popularity)
    .slice(0, 5);

/** Die fünf beliebtesten Angebote, optional einer Kategorie. */
export const topOffers = (category?: CategoryId): Offer[] =>
  offers
    .filter((offer) => !category || offer.category === category)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 5);

/** Angebote mit Standort auf dem Kartenausschnitt (Karte, Kartenvorschau). */
export const localOffers = (): Offer[] => offers.filter((offer) => offer.store);

/**
 * `kat-nav-banner` einer Kategorie (176×146, im Navigations-Dropdown der Kategorie): immer vier.
 * Zuerst die Angebote der Kategorie mit Banner (Bigsize-Motive zuerst, ihr Format liegt dem Slot am
 * nächsten, dann nach Beliebtheit); fehlen welche, füllen die beliebtesten Banner des Portals auf.
 */
export function katNavTeasers(category: string): Offer[] {
  const byFit = (a: Offer, b: Offer) =>
    Number(b.format === 'bigsize') - Number(a.format === 'bigsize') || b.popularity - a.popularity;
  const withBanner = offers.filter((offer) => offer.image);
  const own = withBanner.filter((offer) => offer.category === category).sort(byFit);
  const fill = withBanner.filter((offer) => offer.category !== category).sort((a, b) => b.popularity - a.popularity);
  return [...own, ...fill].slice(0, 4);
}
