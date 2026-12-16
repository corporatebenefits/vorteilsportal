import premiumDealImg from '../assets/kampagnen/premium-deal-technik.svg';
import ciBackground from '../assets/hero/buehne-start.jpg';
import mercedesBenzLogo from '../assets/unternehmen/mercedes-benz.png';
import yourCompanyLogo from '../assets/unternehmen/yourcompany.png';
import type { FooterColumn, FooterLink } from '@cb/ui';
import { hashHref, paths } from '../lib/paths';
import { testumgebung } from '../lib/variante';
import adventSpecialImg from '../assets/kampagnen/adventskalender-special.jpg';
import adventPremiumImg from '../assets/kampagnen/adventskalender-premium.jpg';
import adventTeaserImg from '../assets/kampagnen/adventskalender-teaser.jpg';
import giftTeaserImg from '../assets/kampagnen/geschenkgutscheine-teaser.jpg';
import skyscraperDrykorn from '../assets/kampagnen/skyscraper-drykorn.jpg';
import skyscraperGStar from '../assets/kampagnen/skyscraper-g-star.jpg';
import listTeaserMomox from '../assets/kampagnen/list-teaser-momox.jpg';
import listTeaserRoeckl from '../assets/kampagnen/list-teaser-roeckl.jpg';
import ceweLogo from '../assets/brands/cewe.png';
import expediaLogo from '../assets/brands/expedia.png';
import hpLogo from '../assets/brands/hp.png';
import kitchenaidLogo from '../assets/brands/kitchenaid.png';
import samsungLogo from '../assets/brands/samsung.png';
import sixtLogo from '../assets/brands/sixt.png';
import skyLogo from '../assets/brands/sky.png';
import stageLogo from '../assets/brands/stage.png';
import tchiboLogo from '../assets/brands/tchibo.png';
import wmfLogo from '../assets/brands/wmf.png';

/** Portal-Inhaber: die Firmenkundenplattform von corporate benefits (ihre.mitarbeiterangebote.de). */
export const company = {
  name: 'corporate benefits GmbH',
  slug: 'cb-firmenkunden',
  portalTitle: 'Firmenkundenplattform',
  location: '10117 Berlin',
};

/**
 * Unternehmen (UN), dessen Logo und Name auf der Loginseite stehen. Solange kein Kundenunternehmen
 * hinterlegt ist, gilt das Standard-Artwork „your company" der `CompanyLogo`-Komponente; Name und
 * Logo werden hier gemeinsam getauscht (`logo` = Bilddatei).
 */
export const unternehmen: { name: string; logo?: string; initiative: string } =
  // Testumgebung (Branch `test-environment`, Build mit `VITE_UNTERNEHMEN=yourcompany`): neutrales Unternehmen
  // „yourcompany" mit dem vom Auftraggeber bereitgestellten Logo, ohne Bezug zu Mercedes-Benz.
  import.meta.env.VITE_UNTERNEHMEN === 'yourcompany'
    ? { name: 'yourcompany', logo: yourCompanyLogo, initiative: 'Eine Initiative Ihres Konzernbetriebsrates' }
    : {
        name: 'Mercedes-Benz',
        // Artwork der Komponente `company-logo` aus Figma (CDX-Token, 2216:21572), 600×100.
        logo: mercedesBenzLogo,
        initiative: 'Eine Initiative Ihres Konzernbetriebsrates',
      };

export const searchPlaceholder = 'Marken, Angebote und Aktionen suchen';

/**
 * Produktwelten von corporate benefits. Sie stehen in der Gruppen-Navigation hinter den Kategorien
 * (`company` = Lock-up des Produkts) und bündeln die Angebote der passenden Kategorien.
 */
const allProductWorlds = [
  {
    id: 'experience',
    company: 'tickets',
    label: 'Experiences',
    appendix: 'Tickets',
    title: 'Experiences',
    claim: 'Redaktionell ausgewählte Angebote in Ihrer Stadt erkunden: Events, Shows und Erlebnisse zu Mitarbeiterkonditionen.',
    categories: ['tickets', 'freizeit'],
  },
  {
    id: 'mystay',
    company: 'mystay+',
    label: 'mystay+',
    appendix: 'mystay+',
    title: 'mystay+',
    claim: 'Rabattierte Hotels finden und die passende Reise direkt buchen.',
    categories: ['reisen'],
  },
] as const;

/** In der Testumgebung gibt es nur das Vorteilsportal – keine weiteren Produkte (Navigation, Menüs, Footer, Routen). */
export const productWorlds = allProductWorlds.filter(() => !testumgebung);

export type ProductWorldId = (typeof allProductWorlds)[number]['id'];
export const findProductWorld = (id: string | undefined) => productWorlds.find((world) => world.id === id);

/** Special der Startseite im `premium-banner` zwischen Fullsize- und Bigsize-Raster. */
/**
 * Premium-Deal der Startseite (`premium-banner`), Inhalte und Motiv nach der Figma-Vorlage (826:3): Ankündigung des
 * monatlichen Deals mit Erinnerung – kein Produktbild. Die Karte liegt auf dem CI-Hintergrundbild, rechts steht nur
 * eine Illustration der Kategorie.
 */
export const premiumDeal = {
  period: 'vom 15.09. - 21.09.',
  category: 'Kategorie: Technik',
  exclusivity: 'nur bei corporate benefits',
  description:
    'Jeden Monat ein neuer Premium Deal – nur bei corporate benefits und nur für eine Woche. Diesen Monat aus der Kategorie Technik.',
  /** Text, sobald die Erinnerung eingeschaltet ist. */
  cta: 'Erinnerung einschalten',
  ctaActive: 'Erinnerung ausschalten',
  /** Illustration im Bildbereich: nur einige Elektronikartikel (Linienzeichnung, transparent). */
  image: premiumDealImg,
  /** CI-Hintergrundbild der ganzen Karte. */
  background: ciBackground,
};

export const adventSpecial = {
  title: 'Special: Adventskalender',
  description:
    'Entdecken Sie die große Auswahl an Adventskalendern zu Top-Konditionen. Bereiten Sie 24 Tage lang Freude mit Kosmetik, Pflegeprodukten, Schmuck, u.v.m.',
  cta: 'Zum Special',
  /** Meta-Zeilen des `premium-banner` nach der Figma-Vorlage: Laufzeit · Kategorie · Anbieterhinweis. */
  period: 'vom 16.11. - 24.12.',
  category: 'Kategorie: Specials',
  exclusivity: 'nur bei corporate benefits',
  /** Motiv im Bildslot des `premium-banner` (358:272). */
  image: adventPremiumImg,
  /** Motiv der Special-Seite (318:151). */
  heroImage: adventSpecialImg,
  imageAlt: 'Verlockende Adventskalender',
  /** Angebote des Specials. */
  offerIds: ['elli', 'luamaya-adventskalender'],
};

/** `sidebar/special` — Landingpage-Teaser je Seite. */
export const sidebarSpecials = {
  start: {
    title: 'Specials',
    image: giftTeaserImg,
    imageAlt: 'So einfach kann schenken sein: Geschenkgutscheine mit bis zu 20% Rabatt',
    href: hashHref(paths.offers),
  },
  mode: {
    title: 'Specials',
    image: adventTeaserImg,
    imageAlt: 'Verlockende Adventskalender: große Auswahl zu Top-Konditionen',
    href: hashHref(paths.special('adventskalender')),
  },
};

/** Listen der Sidebar wie im Portal (Stand 13.11.2026). */
export const sidebarLists = {
  startNew: [
    'Mud Masters 2027',
    'SIXDAYS BREMEN 2027',
    'Staatsoper Unter den Linden - Festtage 2027',
    'Basketball Löwen Braunschweig - Saison 2026/27',
    'CRIMINAL MINDS - The Serial Killer Exhibition',
  ],
  startTop: ['Samsung', 'Subway', 'JYSK', 'ABOUT YOU', 'Expedia'],
  modeNew: ['Astrid Lindgren', 'Floris van Bommel', 'Fossil', 'SHOEPASSION', 'WÖHRL'],
  modeTop: ['ABOUT YOU', 'Tchibo', 'Fossil', 'CHRIST', 'Fielmann'],
};

/** Werbemittel: `skyscraper` (250×650) und `list-teaser` (688×58). */
export const adSlots = {
  skyscraperStart: { image: skyscraperDrykorn, alt: 'DRYKORN – People wear tomorrow', offerQuery: 'DRYKORN' },
  skyscraperMode: { image: skyscraperGStar, alt: 'G-STAR: bis zu 25% Rabatt', offerId: 'g-star' },
  listTeasers: {
    zero: { image: listTeaserMomox, alt: 'momox fashion: 15% Rabatt', offerId: 'momox-fashion' },
    roeckl: { image: listTeaserRoeckl, alt: 'ROECKL: 20% Rabatt', offerId: 'roeckl' },
  } as Record<string, { image: string; alt: string; offerId: string }>,
};

/** Legacy-Login (Figma „Login | Vorteilsportal"): Begrüßungstext, übernommen ins CDX-Layout. */
export const welcome = {
  title: 'Herzlich willkommen!',
  lead: 'Bei dem ersten Besuch unseres Portals für Mitarbeiterangebote ist eine Registrierung erforderlich.',
  paragraphs: [
    'Die angegebenen Daten werden ausschließlich zur Darstellung der Seite und deren Funktionalitäten verwendet. Bitte nehmen Sie sich eine Minute Zeit, um die Registrierung durchzuführen.',
  ],
  brandsTitle: 'Eine Auswahl einer Vielzahl teilnehmender Marken',
};

/** Vorteilskommunikation der Loginseite (Texte aus der Login-Vorlage von @cb/ui). */
export const loginBenefits = {
  title: 'Ihre Vorteile',
  lead: 'Attraktive Rabatte starker Marken – an einem Ort.',
  items: [
    { id: 'marken', title: 'Über 1.500 Marken', text: 'Attraktive Rabatte in allen Kategorien – von Mode bis Reisen.' },
    { id: 'kostenlos', title: 'Kostenlos für Mitarbeitende', text: 'Keine Gebühren, keine Verpflichtungen – Ihr Unternehmen stellt das Portal bereit.' },
    { id: 'sicher', title: 'Sicher und datensparsam', text: 'Ihre Daten dienen nur dem Zugang zur Plattform.' },
  ],
};

export const partnerBrands = [
  { name: 'WMF', logo: wmfLogo },
  { name: 'Expedia', logo: expediaLogo },
  { name: 'Sky', logo: skyLogo },
  { name: 'Samsung', logo: samsungLogo },
  { name: 'KitchenAid', logo: kitchenaidLogo },
  { name: 'SIXT', logo: sixtLogo },
  { name: 'CEWE', logo: ceweLogo },
  { name: 'Stage Entertainment', logo: stageLogo },
  { name: 'Tchibo', logo: tchiboLogo },
  { name: 'HP', logo: hpLogo },
];

/** Plattformsuche (Figma cb-App „Platformsuche"): Portale, die sich finden lassen. */
export interface PortalEntry {
  id: string;
  name: string;
  host: string;
}

export const portals: PortalEntry[] = [
  { id: 'cb-firmenkunden', name: 'corporate benefits GmbH – Firmenkundenplattform', host: 'ihre.mitarbeiterangebote.de' },
];

export const findPortal = (id: string | null | undefined) => portals.find((portal) => portal.id === id);

/** Hilfe & FAQ (Figma cb-App „Platformsuche_FAQ"). */
export const faqNotice =
  'Bitte berücksichtigen Sie, dass Sie die Funktionen des Vorteilsportals nur nutzen können, wenn Ihr Arbeitgeber oder Verband einer unserer Partner ist und die Nutzung freigegeben hat.';

export const faqs = [
  {
    question: 'Gibt es Mitarbeiter- oder Mitgliederangebote für mein Unternehmen oder meinen Verband?',
    answer:
      'Bitte wenden Sie sich an die zuständige Ansprechperson bei Ihrem Arbeitgeber oder Verband, um zu erfahren, ob bereits eine Partnerschaft besteht. Falls nicht, ist es häufig sinnvoll, den Wunsch beim Betriebsrat, bei der Personalabteilung oder bei den Zuständigen im Verband zu äußern.',
  },
  {
    question: 'Was ist corporate benefits?',
    answer:
      'corporate benefits betreibt Vorteilsportale für Unternehmen und Verbände. Über Ihr Portal erhalten Sie als Mitarbeitende oder Mitglied attraktive Rabatte bei Marken, Shops und Dienstleistern.',
  },
  {
    question: 'Was kann das Vorteilsportal?',
    answer:
      'Sie finden Angebote nach Kategorien, über die Suche und auf der Karte in Ihrer Nähe. Gutscheincodes generieren Sie direkt beim Angebot, Favoriten speichern Sie auf Ihrer Merkliste.',
  },
  {
    question: 'Wie kann ich mich anmelden?',
    answer:
      'Beim ersten Besuch registrieren Sie sich mit Ihrer E-Mail-Adresse. Danach melden Sie sich mit E-Mail-Adresse und Passwort an – auch von zu Hause aus.',
  },
  {
    question: 'Wie nutze ich den QR-Code und wo finde ich ihn?',
    answer:
      'Den QR-Code Ihres Vorteilsportals erhalten Sie über Ihren Arbeitgeber oder Verband, zum Beispiel im Intranet oder auf einem Aushang. In der App öffnet der Code Ihr Portal direkt.',
  },
];

/** Hinweis auf jeder Angebotsdetailseite. */
export const confidentialityNotice =
  'Bitte beachten Sie, dass es sich bei diesem Angebot um vertrauliche Firmenkonditionen handelt. Sollten die Konditionen extern bekannt werden, wird der Anbieter das Angebot einstellen.';

/* ── Footer (Figma `footer`, Viewport Desktop/Mobile) ──────────────────────────────── */

const CB_SITE = 'https://www.corporate-benefits.de';

export const footerColumns: FooterColumn[] = [
  {
    heading: 'Vorteilsportal',
    links: [
      { label: 'Alle Angebote', href: hashHref(paths.offers) },
      { label: 'Neue Angebote', href: hashHref(`${paths.offers}?sortierung=neu`) },
      { label: 'Angebote in der Nähe', href: hashHref(paths.map) },
      { label: 'Merkliste', href: hashHref(paths.bookmarks) },
      { label: 'Hilfe & FAQ', href: hashHref(paths.info('hilfe')) },
    ],
  },
  {
    heading: 'Beliebte Kategorien',
    links: [
      { label: 'Mode', href: hashHref(paths.category('mode')) },
      { label: 'Wohnen', href: hashHref(paths.category('wohnen')) },
      { label: 'Technik', href: hashHref(paths.category('technik')) },
      { label: 'Tickets', href: hashHref(paths.category('tickets')) },
      { label: 'Sport', href: hashHref(paths.category('sport')) },
    ],
  },
  ...(productWorlds.length
    ? [
        {
          heading: 'Produktwelten',
          links: productWorlds.map((world) => ({ label: world.label, href: hashHref(paths.world(world.id)) })),
        },
      ]
    : []),
];

export const footerLegal: { claim: string; copyright: string; links: FooterLink[] } = {
  claim: 'Attraktive Rabatte für Mitarbeitende.',
  copyright: '© 2026 corporate benefits',
  links: [
    { label: 'Kontakt', href: `${CB_SITE}/kontakt` },
    { label: 'Impressum', href: `${CB_SITE}/impressum` },
    { label: 'Datenschutz', href: `${CB_SITE}/datenschutz` },
    { label: 'Barrierefreiheit', href: `${CB_SITE}/barrierefreiheit` },
  ],
};
