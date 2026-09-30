import type { CategoryId } from './categories';
import accorImg from '../assets/offers/accor.jpg';
import adidasImg from '../assets/offers/adidas.jpg';
import amorelieImg from '../assets/offers/amorelie.jpg';
import ankerSolixImg from '../assets/offers/anker-solix.jpg';
import birkenstockImg from '../assets/offers/birkenstock.jpg';
import bodenImg from '../assets/offers/boden.jpg';
import bonprixImg from '../assets/offers/bonprix.jpg';
import drykornImg from '../assets/offers/drykorn.jpg';
import gourmetfleischImg from '../assets/offers/gourmetfleisch.jpg';
import hansNaturImg from '../assets/offers/hans-natur.jpg';
import hisenseImg from '../assets/offers/hisense.jpg';
import immoscoutImg from '../assets/offers/immoscout24.jpg';
import jdSportsImg from '../assets/offers/jd-sports.jpg';
import marellaImg from '../assets/offers/marella.jpg';
import mercedesMuseumImg from '../assets/offers/mercedes-museum.jpg';
import napapijriImg from '../assets/offers/napapijri.jpg';
import numaImg from '../assets/offers/numa.jpg';
import pitstopImg from '../assets/offers/pitstop.jpg';
import ritualsImg from '../assets/offers/rituals.jpg';
import satchImg from '../assets/offers/satch.jpg';
import sonyImg from '../assets/offers/sony.jpg';
import sportThiemeImg from '../assets/offers/sport-thieme.jpg';
import tiqetsImg from '../assets/offers/tiqets.jpg';

/**
 * Angebote des Vorteilsportals. Motive stammen aus dem CDX-Figma-File und aus den Beispielbildern
 * von @cb/ui; Texte, Codes und Filialen sind Demo-Inhalte für den Prototyp.
 */

export type OfferSpecialType = 'extra-vorteil' | 'neu' | 'premium-deal' | 'blackweek';

export interface OfferFaq {
  question: string;
  answer: string;
}

/** Eine Einlöseoption (Figma `.sidebar/kaufoption`): Name, Beschreibung und der persönliche Code. */
export interface OfferCode {
  name: string;
  description: string;
  code: string;
}

export interface OpeningHours {
  days: string;
  time: string;
}

/** Filiale in der Nähe — Grundlage für Distanz, Kartenpin und den Abschnitt „Standort“. */
export interface OfferStore {
  name: string;
  street: string;
  zipCity: string;
  phone: string;
  hours: OpeningHours[];
  /** Position auf der Karte in Prozent der Kartenfläche (Motiv Düsseldorf aus Figma). */
  map: { x: number; y: number };
  distanceKm: number;
}

export interface Offer {
  id: string;
  brand: string;
  title: string;
  category: CategoryId;
  /** Anzeige im Discount-Badge, z. B. „-15%“. */
  discount: string;
  /** Rabatt in Prozent für die Sortierung. */
  discountValue: number;
  /** Kurztext der Karten (max. 150 Zeichen). */
  teaser: string;
  description: string;
  highlights: string[];
  options: OfferCode[];
  faqs: OfferFaq[];
  image: string;
  /** Bildformat des Motivs: fullsize (318:151) oder bigsize (196:151). */
  format: 'fullsize' | 'bigsize';
  special?: { type: OfferSpecialType; label?: string };
  /** Laufzeit, z. B. „nur noch 10 Tage“, „bis 31.12.2026“, „dauerhaft“. */
  duration: string;
  website: string;
  store?: OfferStore;
  /** In „Angebote in diesem Monat“. */
  monthly?: boolean;
  /** Geeignet als Geschenk (Special „Geschenkgutscheine“). */
  gift?: boolean;
  addedAt: string;
  popularity: number;
}

const STORE_HOURS: OpeningHours[] = [
  { days: 'Montag – Freitag', time: '10:00 – 19:00 Uhr' },
  { days: 'Samstag', time: '10:00 – 18:00 Uhr' },
  { days: 'Sonntag', time: 'geschlossen' },
];

const WORKSHOP_HOURS: OpeningHours[] = [
  { days: 'Montag – Freitag', time: '07:30 – 18:00 Uhr' },
  { days: 'Samstag', time: '08:00 – 13:00 Uhr' },
  { days: 'Sonntag', time: 'geschlossen' },
];

/** Standard-FAQ je Angebot — Fragen wie im Figma-Angebotsdetail. */
function faqsFor(
  brand: string,
  discountText: string,
  local: boolean,
  grammar: { bei: string; von: string } = { bei: `bei ${brand}`, von: `von ${brand}` }
): OfferFaq[] {
  return [
    {
      question: 'Welche Vorteile bietet dieses Angebot?',
      answer: `Als Mitarbeitende erhalten Sie ${grammar.bei} ${discountText}${
        local ? ' – im Onlineshop und in der Filiale in Ihrer Nähe' : ' im Onlineshop'
      }. Der Nachlass ist nur mit Ihrem persönlichen Vorteilscode erhältlich.`,
    },
    {
      question: 'Wie löse ich meinen Vorteilscode ein?',
      answer:
        'Klicken Sie bei „Ihre Vorteilscodes“ auf „Generieren“. Der Code erscheint an derselben Stelle und wird automatisch in die Zwischenablage kopiert. Geben Sie ihn im Warenkorb bzw. bei der Buchung auf der Seite des Anbieters ein oder zeigen Sie ihn in der Filiale vor.',
    },
    {
      question: 'Was ist bei der Bestellung zu berücksichtigen?',
      answer:
        'Jeder Code ist persönlich und kann pro Option nur einmal generiert werden. Der Rabatt ist nicht mit anderen Gutscheinen kombinierbar, sofern beim Angebot nichts anderes angegeben ist.',
    },
    {
      question: 'Wen kontaktiere ich bei Rückfragen?',
      answer: `Bei Fragen zu Bestellung, Versand oder Umtausch hilft Ihnen der Kundenservice ${grammar.von}. Bei Fragen zum Vorteilsportal erreichen Sie uns über „Hilfe & FAQ“.`,
    },
  ];
}

const online = (code: string, percent: string): OfferCode => ({
  name: `Online ${percent}`,
  description: 'Code im Warenkorb des Onlineshops eingeben',
  code,
});

const inStore = (code: string, percent: string): OfferCode => ({
  name: `Filialgutschein ${percent}`,
  description: 'Code an der Kasse in der Filiale vorzeigen',
  code,
});

export const offers: Offer[] = [
  {
    id: 'rituals',
    brand: 'Rituals',
    title: 'Körperpflege & Düfte',
    category: 'beauty-gesundheit',
    discount: '-15%',
    discountValue: 15,
    teaser: 'Kleine Auszeit für jeden Tag: 15 % Rabatt auf Körperpflege, Düfte und Geschenksets – online und im Store.',
    description:
      'Mit Rituals holen Sie sich kleine Momente der Ruhe nach Hause. Über Ihr Vorteilsportal erhalten Sie 15 % Rabatt auf das gesamte Sortiment aus Körperpflege, Raumdüften und Geschenksets. Der Rabatt gilt im Onlineshop und im Store in Ihrer Nähe – ideal für den eigenen Vorrat oder für ein Geschenk, das gut ankommt. Das Angebot läuft nur noch wenige Tage.',
    highlights: [
      '15 % auf das gesamte Sortiment, auch auf Geschenksets',
      'Online und im Store in Ihrer Nähe einlösbar',
      'Nur für kurze Zeit: noch 10 Tage gültig',
    ],
    options: [online('CB-RIT15-7Q4M', '15 %'), inStore('CB-RITS15-2K8P', '15 %')],
    faqs: faqsFor('Rituals', '15 % Rabatt auf das gesamte Sortiment', true),
    image: ritualsImg,
    format: 'fullsize',
    special: { type: 'extra-vorteil' },
    duration: 'nur noch 10 Tage',
    website: 'rituals.com',
    store: {
      name: 'Rituals Store Düsseldorf',
      street: 'Friedrichstraße 29',
      zipCity: '40217 Düsseldorf',
      phone: '0211 123 45 60',
      hours: STORE_HOURS,
      map: { x: 69, y: 36 },
      distanceKm: 2.5,
    },
    gift: true,
    addedAt: '2026-09-20',
    popularity: 98,
  },
  {
    id: 'jd-sports',
    brand: 'JD Sports',
    title: 'Saison-Styles',
    category: 'sport',
    discount: '-15%',
    discountValue: 15,
    teaser:
      'Möchten Sie Ihren Look auffrischen? Sichern Sie sich die neuesten Saison-Styles sowie 15 % Rabatt auf alles bei JD Sports.',
    description:
      'Sneaker, Trainingsanzüge und Streetwear der großen Sportmarken: Bei JD Sports sparen Sie als Mitarbeitende 15 % auf das komplette Sortiment. Der Rabatt gilt auch für neue Kollektionen und lässt sich online wie im Store nutzen.',
    highlights: [
      '15 % auf alles – auch auf Neuheiten',
      'Sneaker und Sportmode der großen Marken',
      'Online und im Store in Ihrer Nähe einlösbar',
    ],
    options: [online('CB-JDS15-9TRW', '15 %')],
    faqs: faqsFor('JD Sports', '15 % Rabatt auf alles', true),
    image: jdSportsImg,
    format: 'fullsize',
    special: { type: 'extra-vorteil' },
    duration: 'nur noch 10 Tage',
    website: 'jdsports.de',
    store: {
      name: 'JD Sports Düsseldorf',
      street: 'Herzogstraße 12',
      zipCity: '40217 Düsseldorf',
      phone: '0211 123 45 61',
      hours: STORE_HOURS,
      map: { x: 55, y: 45 },
      distanceKm: 2.5,
    },
    addedAt: '2026-09-18',
    popularity: 95,
  },
  {
    id: 'napapijri',
    brand: 'Napapijri',
    title: 'Herbst-Kollektion',
    category: 'mode',
    discount: '-25%',
    discountValue: 25,
    teaser: 'Outdoor-Jacken und Streetwear für jedes Wetter: 25 % Rabatt auf die aktuelle Herbst-Kollektion.',
    description:
      'Napapijri verbindet Outdoor-Funktion mit urbanem Stil. Mit Ihrem Vorteilsportal erhalten Sie 25 % Rabatt auf Jacken, Hoodies und Accessoires der aktuellen Kollektion – rechtzeitig vor der kalten Jahreszeit.',
    highlights: ['25 % auf die Herbst-Kollektion', 'Jacken, Hoodies und Accessoires', 'Im Onlineshop und im Store gültig'],
    options: [online('CB-NAP25-3HXD', '25 %'), inStore('CB-NAPS25-5WUB', '25 %')],
    faqs: faqsFor('Napapijri', '25 % Rabatt auf die aktuelle Kollektion', true),
    image: napapijriImg,
    format: 'fullsize',
    special: { type: 'extra-vorteil' },
    duration: 'nur noch 10 Tage',
    website: 'napapijri.de',
    store: {
      name: 'Napapijri Store',
      street: 'Kirchfeldstraße 58',
      zipCity: '40217 Düsseldorf',
      phone: '0211 123 45 62',
      hours: STORE_HOURS,
      map: { x: 76, y: 88 },
      distanceKm: 2.7,
    },
    addedAt: '2026-09-15',
    popularity: 90,
  },
  {
    id: 'hans-natur',
    brand: 'HANS NATUR',
    title: 'Naturtextilien für Kinder',
    category: 'mode',
    discount: '-20%',
    discountValue: 20,
    teaser: 'Kleidung, Bettwaren und Spielzeug aus Naturmaterialien: 20 % Rabatt für die ganze Familie.',
    description:
      'HANS NATUR steht für Produkte aus natürlichen, schadstoffgeprüften Materialien – von Babykleidung über Bettwaren bis zu Holzspielzeug. Über Ihr Vorteilsportal sparen Sie 20 % auf das gesamte Sortiment, online und im Laden.',
    highlights: [
      '20 % auf Kleidung, Bettwaren und Spielzeug',
      'Naturmaterialien für Babys und Kinder',
      'Online und im Laden einlösbar',
    ],
    options: [online('CB-HNT20-6MZA', '20 %')],
    faqs: faqsFor('HANS NATUR', '20 % Rabatt auf das gesamte Sortiment', true),
    image: hansNaturImg,
    format: 'fullsize',
    special: { type: 'extra-vorteil' },
    duration: 'nur noch 10 Tage',
    website: 'hansnatur.de',
    store: {
      name: 'HANS NATUR Laden',
      street: 'Luisenstraße 20',
      zipCity: '40215 Düsseldorf',
      phone: '0211 123 45 63',
      hours: STORE_HOURS,
      map: { x: 84, y: 25 },
      distanceKm: 3.0,
    },
    gift: true,
    addedAt: '2026-09-12',
    popularity: 84,
  },
  {
    id: 'drykorn',
    brand: 'DRYKORN',
    title: 'Herbst-Special',
    category: 'mode',
    discount: '-10%',
    discountValue: 10,
    teaser: 'Mode, die die Persönlichkeit ihrer Träger:innen betont: 10 % Rabatt online, 20 % mit dem Filialgutschein.',
    description:
      'Mode, bei der es nicht um höher, schneller, weiter geht, sondern um die Persönlichkeit der Träger:innen. Sichern Sie sich 10 % Rabatt auf die aktuelle Kollektion im Onlineshop. In den DRYKORN Stores erhalten Sie mit dem Filialgutschein sogar 20 % – einfach den Code an der Kasse vorzeigen.',
    highlights: [
      '10 % online, 20 % mit dem Filialgutschein im Store',
      'Gültig auf die aktuelle Kollektion',
      'Einfach per Code im Warenkorb einlösen',
    ],
    options: [online('CB-DRY10-4F7K', '10 %'), inStore('CB-DRYS20-9KQ2', '20 %')],
    faqs: faqsFor('DRYKORN', '10 % Rabatt im Onlineshop und 20 % mit dem Filialgutschein', true),
    image: drykornImg,
    format: 'fullsize',
    special: { type: 'neu' },
    duration: 'bis 31.10.2026',
    website: 'drykorn.com',
    store: {
      name: 'DRYKORN Store Düsseldorf',
      street: 'Graf-Adolf-Platz 7',
      zipCity: '40213 Düsseldorf',
      phone: '0211 123 45 64',
      hours: STORE_HOURS,
      map: { x: 55, y: 16 },
      distanceKm: 1.8,
    },
    addedAt: '2026-09-28',
    popularity: 80,
  },
  {
    id: 'adidas',
    brand: 'adidas',
    title: 'Trikot-Special',
    category: 'sport',
    discount: '-15%',
    discountValue: 15,
    teaser: 'Trikots, Sneaker und Trainingsbekleidung: 15 % Rabatt im adidas Onlineshop.',
    description:
      'Ob Fanartikel, Laufschuhe oder Trainingsbekleidung – mit Ihrem Vorteilscode sparen Sie 15 % im adidas Onlineshop. Der Code gilt für eine Bestellung pro Person.',
    highlights: ['15 % auf Trikots, Sneaker und Trainingsbekleidung', 'Einmal pro Person einlösbar', 'Versand direkt nach Hause'],
    options: [online('CB-ADI15-8LPQ', '15 %')],
    faqs: faqsFor('adidas', '15 % Rabatt', false),
    image: adidasImg,
    format: 'fullsize',
    duration: 'bis 31.12.2026',
    website: 'adidas.de',
    addedAt: '2026-09-10',
    popularity: 92,
  },
  {
    id: 'birkenstock',
    brand: 'BIRKENSTOCK',
    title: 'Sandalen & Clogs',
    category: 'mode',
    discount: '-12%',
    discountValue: 12,
    teaser: 'Klassiker für jeden Tag: 12 % Rabatt auf Sandalen, Clogs und Schuhe von BIRKENSTOCK.',
    description:
      'Mit dem Vorteilscode erhalten Sie 12 % Rabatt auf das Sortiment im BIRKENSTOCK Onlineshop – von der klassischen Sandale bis zum Clog für den Alltag.',
    highlights: ['12 % auf das gesamte Sortiment', 'Dauerhaft gültig', 'Online einlösbar'],
    options: [online('CB-BIR12-5VNE', '12 %')],
    faqs: faqsFor('BIRKENSTOCK', '12 % Rabatt', false),
    image: birkenstockImg,
    format: 'fullsize',
    duration: 'dauerhaft',
    website: 'birkenstock.com',
    addedAt: '2026-06-01',
    popularity: 70,
  },
  {
    id: 'sony',
    brand: 'Sony',
    title: 'Heimkino & Audio',
    category: 'technik',
    discount: '-25%',
    discountValue: 25,
    teaser: 'Fernseher, Soundbars und Kopfhörer: bis zu 25 % Rabatt auf ausgewählte Produkte.',
    description:
      'Holen Sie sich das Stadion ins Wohnzimmer: Sie sparen bis zu 25 % auf ausgewählte Fernseher, Soundbars und Kopfhörer von Sony. Die Höhe des Rabatts wird im Warenkorb angezeigt.',
    highlights: ['Bis zu 25 % auf ausgewählte Produkte', 'Fernseher, Soundbars und Kopfhörer', 'Rabatt wird im Warenkorb angezeigt'],
    options: [online('CB-SNY25-1WQT', 'bis zu 25 %')],
    faqs: faqsFor('Sony', 'bis zu 25 % Rabatt auf ausgewählte Produkte', false),
    image: sonyImg,
    format: 'fullsize',
    duration: 'bis 30.11.2026',
    website: 'sony.de',
    addedAt: '2026-09-05',
    popularity: 88,
  },
  {
    id: 'satch',
    brand: 'satch',
    title: 'Schulrucksäcke',
    category: 'freizeit',
    discount: '-22%',
    discountValue: 22,
    teaser: 'Ergonomische Schulrucksäcke und Zubehör: bis zu 22 % Rabatt für Ihre Kinder.',
    description:
      'satch Schulrucksäcke sind ergonomisch, wachsen mit und bestehen aus recycelten Materialien. Mit Ihrem Vorteilsportal sparen Sie bis zu 22 % auf Rucksäcke, Sporttaschen und Zubehör.',
    highlights: ['Bis zu 22 % auf Rucksäcke und Zubehör', 'Ergonomisch und mitwachsend', 'Online einlösbar'],
    options: [online('CB-SAT22-4RMK', 'bis zu 22 %')],
    faqs: faqsFor('satch', 'bis zu 22 % Rabatt', false),
    image: satchImg,
    format: 'fullsize',
    duration: 'dauerhaft',
    website: 'satch.com',
    gift: true,
    addedAt: '2026-08-20',
    popularity: 60,
  },
  {
    id: 'anker-solix',
    brand: 'Anker SOLIX',
    title: 'Balkonkraftwerke',
    category: 'wohnen',
    discount: '-15%',
    discountValue: 15,
    teaser: 'Strom vom Balkon: über 15 % Rabatt auf Balkonkraftwerke und Speicher von Anker SOLIX.',
    description:
      'Mit einem Balkonkraftwerk erzeugen Sie Ihren eigenen Solarstrom. Über Ihr Vorteilsportal erhalten Sie mehr als 15 % Rabatt auf Komplettsets, Speicher und Powerstations von Anker SOLIX.',
    highlights: ['Über 15 % auf Komplettsets und Speicher', 'Solarstrom direkt vom Balkon', 'Lieferung nach Hause'],
    options: [online('CB-ANK15-7DSV', '15 %')],
    faqs: faqsFor('Anker SOLIX', 'über 15 % Rabatt', false),
    image: ankerSolixImg,
    format: 'fullsize',
    duration: 'bis 31.12.2026',
    website: 'ankersolix.com',
    addedAt: '2026-09-24',
    popularity: 76,
  },
  {
    id: 'pitstop',
    brand: 'pitstop',
    title: 'Werkstatt-Service',
    category: 'auto',
    discount: '-15%',
    discountValue: 15,
    teaser: 'Inspektion, Reifen und Bremsen: 15 % Rabatt auf Werkstattleistungen bei pitstop.',
    description:
      'Bei pitstop erhalten Sie 15 % Rabatt auf Werkstattleistungen wie Inspektion, Reifenwechsel oder Bremsenservice. Buchen Sie Ihren Termin online und geben Sie den Vorteilscode bei der Buchung an.',
    highlights: ['15 % auf Werkstattleistungen', 'Termin einfach online buchen', 'Filiale in Ihrer Nähe'],
    options: [
      { name: 'Werkstatt 15 %', description: 'Code bei der Terminbuchung angeben', code: 'CB-PIT15-3JHB' },
    ],
    faqs: faqsFor('pitstop', '15 % Rabatt auf Werkstattleistungen', true),
    image: pitstopImg,
    format: 'fullsize',
    duration: 'dauerhaft',
    website: 'pitstop.de',
    store: {
      name: 'pitstop Düsseldorf-Friedrichstadt',
      street: 'Talstraße 22',
      zipCity: '40217 Düsseldorf',
      phone: '0211 123 45 65',
      hours: WORKSHOP_HOURS,
      map: { x: 92, y: 70 },
      distanceKm: 3.1,
    },
    addedAt: '2026-07-01',
    popularity: 66,
  },
  {
    id: 'immoscout24',
    brand: 'ImmoScout24',
    title: 'MieterPlus',
    category: 'wohnen',
    discount: '-15%',
    discountValue: 15,
    teaser: 'Schneller zur neuen Wohnung: bis zu 15 % Rabatt auf MieterPlus bei ImmoScout24.',
    description:
      'Mit MieterPlus sehen Sie neue Wohnungsangebote früher und heben Ihre Bewerbung hervor. Über Ihr Vorteilsportal sparen Sie bis zu 15 % auf die Mitgliedschaft.',
    highlights: ['Bis zu 15 % auf MieterPlus', 'Neue Angebote früher sehen', 'Dauerhaft gültig'],
    options: [online('CB-IS24-15-6YCF', 'bis zu 15 %')],
    faqs: faqsFor('ImmoScout24', 'bis zu 15 % Rabatt auf MieterPlus', false),
    image: immoscoutImg,
    format: 'fullsize',
    duration: 'dauerhaft',
    website: 'immobilienscout24.de',
    addedAt: '2026-05-15',
    popularity: 58,
  },
  {
    id: 'accor',
    brand: 'Accor',
    title: 'Hotels weltweit',
    category: 'reisen',
    discount: '-15%',
    discountValue: 15,
    teaser: 'Städtetrip oder Strandurlaub: 15 % Rabatt auf Übernachtungen in Hotels der Accor-Gruppe.',
    description:
      'Ob Geschäftsreise, Wochenendtrip oder Familienurlaub: Mit Ihrem Vorteilscode sparen Sie 15 % auf Übernachtungen in teilnehmenden Hotels der Accor-Gruppe. Buchen Sie direkt beim Anbieter und geben Sie den Code im Buchungsprozess ein.',
    highlights: ['15 % auf Übernachtungen', 'Viele Hotelmarken für jedes Budget', 'Code direkt bei der Buchung eingeben'],
    options: [{ name: 'Hotelbuchung 15 %', description: 'Code im Buchungsprozess eingeben', code: 'CB-ACC15-2NWE' }],
    faqs: faqsFor('Accor', '15 % Rabatt auf Übernachtungen', false),
    image: accorImg,
    format: 'bigsize',
    duration: 'dauerhaft',
    website: 'all.accor.com',
    addedAt: '2026-04-01',
    popularity: 89,
  },
  {
    id: 'boden',
    brand: 'BODEN',
    title: 'Herbstmode',
    category: 'mode',
    discount: '-25%',
    discountValue: 25,
    teaser: 'Britische Mode mit Farbe und Mustern: 25 % Rabatt auf die Herbstkollektion von BODEN.',
    description:
      'BODEN steht für farbenfrohe Mode mit britischem Charme. Mit Ihrem Vorteilsportal sparen Sie 25 % auf Damen-, Herren- und Kindermode – im Onlineshop und im Pop-up-Store.',
    highlights: ['25 % auf Damen-, Herren- und Kindermode', 'Online und im Pop-up-Store', 'Gültig bis zum 31.12.2026'],
    options: [online('CB-BOD25-8PLU', '25 %')],
    faqs: faqsFor('BODEN', '25 % Rabatt', true),
    image: bodenImg,
    format: 'bigsize',
    duration: 'bis 31.12.2026',
    website: 'boden.de',
    store: {
      name: 'BODEN Pop-up-Store',
      street: 'Fürstenwall 70',
      zipCity: '40219 Düsseldorf',
      phone: '0211 123 45 66',
      hours: STORE_HOURS,
      map: { x: 36, y: 66 },
      distanceKm: 2.5,
    },
    addedAt: '2026-09-08',
    popularity: 83,
  },
  {
    id: 'tiqets',
    brand: 'Tiqets',
    title: 'Museen & Attraktionen',
    category: 'tickets',
    discount: '-13%',
    discountValue: 13,
    teaser: 'Tickets für Museen, Sehenswürdigkeiten und Touren: 13 % Rabatt bei Tiqets.',
    description:
      'Mit Tiqets buchen Sie Tickets für Museen, Sehenswürdigkeiten und Touren direkt aufs Smartphone. Über Ihr Vorteilsportal sparen Sie 13 % auf Ihre Buchung.',
    highlights: ['13 % auf Tickets weltweit', 'Tickets direkt aufs Smartphone', 'Ideal für den nächsten Städtetrip'],
    options: [online('CB-TIQ13-5GAR', '13 %')],
    faqs: faqsFor('Tiqets', '13 % Rabatt', false),
    image: tiqetsImg,
    format: 'bigsize',
    duration: 'dauerhaft',
    website: 'tiqets.com',
    monthly: true,
    gift: true,
    addedAt: '2026-09-01',
    popularity: 71,
  },
  {
    id: 'numa',
    brand: 'numa',
    title: 'Apartments & Boutique-Hotels',
    category: 'reisen',
    discount: '-21%',
    discountValue: 21,
    teaser: 'Design-Apartments in europäischen Städten: 21 % Rabatt auf Ihren Aufenthalt bei numa.',
    description:
      'numa bietet digitale Boutique-Hotels und Apartments in europäischen Städten – mit kontaktlosem Check-in und viel Platz. Sichern Sie sich 21 % Rabatt auf Ihre Buchung.',
    highlights: ['21 % auf Übernachtungen', 'Kontaktloser Check-in per App', 'Apartments mit Küche für längere Aufenthalte'],
    options: [online('CB-NUM21-9XEF', '21 %')],
    faqs: faqsFor('numa', '21 % Rabatt', false),
    image: numaImg,
    format: 'bigsize',
    duration: 'dauerhaft',
    website: 'numastays.com',
    monthly: true,
    addedAt: '2026-08-28',
    popularity: 69,
  },
  {
    id: 'marella',
    brand: 'Marella',
    title: 'Kollektion zum Vollpreis',
    category: 'mode',
    discount: '-15%',
    discountValue: 15,
    teaser: 'Italienische Damenmode: 15 % Rabatt auf alle Artikel zum Vollpreis bei Marella.',
    description:
      'Marella steht für italienische Damenmode mit klaren Linien. Mit Ihrem Vorteilscode sparen Sie 15 % auf alle Artikel zum Vollpreis – online und im Store.',
    highlights: ['15 % auf Artikel zum Vollpreis', 'Online und im Store einlösbar', 'Gültig bis 31.10.2026'],
    options: [online('CB-MAR15-2TYU', '15 %')],
    faqs: faqsFor('Marella', '15 % Rabatt auf Artikel zum Vollpreis', true),
    image: marellaImg,
    format: 'bigsize',
    duration: 'bis 31.10.2026',
    website: 'marella.com',
    store: {
      name: 'Marella Store',
      street: 'Haroldstraße 4',
      zipCity: '40213 Düsseldorf',
      phone: '0211 123 45 67',
      hours: STORE_HOURS,
      map: { x: 22, y: 12 },
      distanceKm: 1.9,
    },
    addedAt: '2026-09-22',
    popularity: 55,
  },
  {
    id: 'hisense',
    brand: 'Hisense',
    title: 'TV & Laser-Projektoren',
    category: 'technik',
    discount: '-10%',
    discountValue: 10,
    teaser: 'Fernseher und Laser-Projektoren: über 10 % Rabatt im Hisense Onlineshop.',
    description:
      'Großes Kino für zu Hause: Mit Ihrem Vorteilsportal sparen Sie mehr als 10 % auf Fernseher, Laser-TVs und Soundbars von Hisense.',
    highlights: ['Über 10 % auf Fernseher und Projektoren', 'Lieferung nach Hause', 'Dauerhaft gültig'],
    options: [online('CB-HIS10-4QPW', '10 %')],
    faqs: faqsFor('Hisense', 'über 10 % Rabatt', false),
    image: hisenseImg,
    format: 'bigsize',
    duration: 'dauerhaft',
    website: 'hisense.de',
    monthly: true,
    addedAt: '2026-09-03',
    popularity: 63,
  },
  {
    id: 'amorelie',
    brand: 'AMORELIE',
    title: 'Wellness & Pflege',
    category: 'beauty-gesundheit',
    discount: '-25%',
    discountValue: 25,
    teaser: 'Pflegeprodukte, Massageöle und Geschenkideen: 25 % Rabatt im AMORELIE Onlineshop.',
    description:
      'Entdecken Sie Pflegeprodukte, Massageöle und Geschenkideen für zwei. Über Ihr Vorteilsportal sparen Sie 25 % – der Versand erfolgt in neutraler Verpackung.',
    highlights: ['25 % auf das Sortiment', 'Diskreter Versand', 'Dauerhaft gültig'],
    options: [online('CB-AMO25-7BNM', '25 %')],
    faqs: faqsFor('AMORELIE', '25 % Rabatt', false),
    image: amorelieImg,
    format: 'bigsize',
    duration: 'dauerhaft',
    website: 'amorelie.de',
    monthly: true,
    gift: true,
    addedAt: '2026-07-20',
    popularity: 52,
  },
  {
    id: 'gourmetfleisch',
    brand: 'Gourmetfleisch.de',
    title: 'Premium-Fleisch',
    category: 'food',
    discount: '-20%',
    discountValue: 20,
    teaser: 'Steaks und Grillspezialitäten in Metzgerqualität: 20 % Rabatt bei Gourmetfleisch.de.',
    description:
      'Dry Aged Beef, Burger-Patties oder Grillpakete: Gourmetfleisch.de liefert gekühlt direkt nach Hause. Mit Ihrem Vorteilscode sparen Sie 20 % auf Ihre Bestellung.',
    highlights: ['20 % auf Ihre Bestellung', 'Gekühlter Versand nach Hause', 'Grillpakete und Spezialitäten'],
    options: [online('CB-GFL20-3KDS', '20 %')],
    faqs: faqsFor('Gourmetfleisch.de', '20 % Rabatt', false),
    image: gourmetfleischImg,
    format: 'bigsize',
    duration: 'dauerhaft',
    website: 'gourmetfleisch.de',
    gift: true,
    addedAt: '2026-08-10',
    popularity: 74,
  },
  {
    id: 'sport-thieme',
    brand: 'Sport-Thieme',
    title: 'Fitness & Training',
    category: 'sport',
    discount: '-15%',
    discountValue: 15,
    teaser: 'Fitnessgeräte und Trainingszubehör für zu Hause: bis zu 15 % Rabatt bei Sport-Thieme.',
    description:
      'Von der Gymnastikmatte bis zum Hantelset: Bei Sport-Thieme sparen Sie bis zu 15 % auf Fitnessgeräte und Trainingszubehör – online und im Shop.',
    highlights: ['Bis zu 15 % auf Fitness und Training', 'Große Auswahl an Zubehör', 'Dauerhaft gültig'],
    options: [online('CB-SPT15-6HJK', 'bis zu 15 %')],
    faqs: faqsFor('Sport-Thieme', 'bis zu 15 % Rabatt', true),
    image: sportThiemeImg,
    format: 'bigsize',
    duration: 'dauerhaft',
    website: 'sport-thieme.de',
    store: {
      name: 'Sport-Thieme Shop',
      street: 'Florastraße 51',
      zipCity: '40217 Düsseldorf',
      phone: '0211 123 45 68',
      hours: STORE_HOURS,
      map: { x: 11, y: 57 },
      distanceKm: 3.4,
    },
    addedAt: '2026-06-15',
    popularity: 57,
  },
  {
    id: 'mercedes-benz-museum',
    brand: 'Mercedes-Benz Museum',
    title: 'Eintritt',
    category: 'freizeit',
    discount: '-25%',
    discountValue: 25,
    teaser: 'Automobilgeschichte zum Anfassen: 25 % Ermäßigung auf den Eintritt ins Mercedes-Benz Museum.',
    description:
      'Erleben Sie Automobilgeschichte zum Anfassen. Mit Ihrem Vorteilscode erhalten Sie 25 % Ermäßigung auf Tagestickets – ein Ausflugstipp für die ganze Familie.',
    highlights: ['25 % Ermäßigung auf Tagestickets', 'Ausflugstipp für die ganze Familie', 'Tickets online buchen'],
    options: [{ name: 'Tagesticket 25 %', description: 'Code bei der Ticketbuchung eingeben', code: 'CB-MBM25-1ZUI' }],
    faqs: faqsFor('Mercedes-Benz Museum', '25 % Ermäßigung auf Tagestickets', false, {
      bei: 'im Mercedes-Benz Museum',
      von: 'des Mercedes-Benz Museums',
    }),
    image: mercedesMuseumImg,
    format: 'bigsize',
    duration: 'bis 31.12.2026',
    website: 'mercedes-benz.com/museum',
    monthly: true,
    gift: true,
    addedAt: '2026-09-26',
    popularity: 64,
  },
  {
    id: 'bonprix',
    brand: 'bonprix',
    title: 'Mode für die ganze Familie',
    category: 'mode',
    discount: '-10%',
    discountValue: 10,
    teaser: 'Mode, Schuhe und Wohnideen für die ganze Familie: 10 % Rabatt auf Ihre Bestellung bei bonprix.',
    description:
      'Bei bonprix finden Sie Mode, Schuhe und Wohnaccessoires für die ganze Familie. Mit Ihrem Vorteilscode sparen Sie 10 % auf Ihre Bestellung.',
    highlights: ['10 % auf Mode, Schuhe und Wohnen', 'Für die ganze Familie', 'Dauerhaft gültig'],
    options: [online('CB-BPX10-8QWE', '10 %')],
    faqs: faqsFor('bonprix', '10 % Rabatt', false),
    image: bonprixImg,
    format: 'bigsize',
    duration: 'dauerhaft',
    website: 'bonprix.de',
    monthly: true,
    addedAt: '2026-09-14',
    popularity: 61,
  },
];

export function findOffer(id: string | undefined): Offer | undefined {
  return offers.find((offer) => offer.id === id);
}

/* ── Zusammenstellungen der Startseite (Figma „Vorteilsportal | Startseite“) ─────────── */

/** 2×2 `fullsize-banner` „Extra Vorteile“. */
export const extraVorteilIds = ['rituals', 'jd-sports', 'napapijri', 'hans-natur'];

/** 3×2 `bigsize-banner` „Angebote“. */
export const startAngebotIds = ['accor', 'boden', 'tiqets', 'numa', 'hisense', 'gourmetfleisch'];

export const pickOffers = (ids: string[]): Offer[] =>
  ids.map((id) => findOffer(id)).filter((offer): offer is Offer => Boolean(offer));

/** Die fünf neuesten Angebote (Sidebar „Neue Angebote“). */
export const newestOffers = (): Offer[] => [...offers].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 5);

/** Die fünf beliebtesten Angebote (Sidebar „Top 5 Angebote Ihrer Kolleg:innen“). */
export const topOffers = (): Offer[] => [...offers].sort((a, b) => b.popularity - a.popularity).slice(0, 5);

/** Angebote mit Filiale in der Nähe (Karte, Kartenvorschau). */
export const localOffers = (): Offer[] => offers.filter((offer) => offer.store);

export const offerLabel = (offer: Offer) => `${offer.brand} – ${offer.title}`;
