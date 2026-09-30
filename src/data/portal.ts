import type { FooterColumn, FooterLink } from '@cb/ui';
import { hashHref, paths } from '../lib/paths';
import premiumDealImg from '../assets/portal/premium-deal.jpg';
import specialImg from '../assets/portal/special-gutscheine.jpg';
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

/** Portal-Inhaber (Platzhalter wie in Figma: „your company"). */
export const company = {
  name: 'your company',
  slug: 'your-company',
  initiative: 'eine Initiative Ihres Konzernbetriebsrates',
};

export const searchPlaceholder = {
  desktop: 'Marken, Shops oder Angebote suchen',
  /** Figma `navigation/mobile` Suche=Pill */
  mobile: 'Wonach suchen Sie?',
};

/** `premium-banner` der Startseite — Texte passend zum Motiv aus Figma. */
export const premiumDeal = {
  id: 'premium-deal-september',
  label: '+++ Premium Deal +++',
  brandName: 'corporate benefits',
  period: 'vom 15.09. – 21.09.',
  category: 'Kategorie: Technik',
  exclusivity: 'nur bei corporate benefits',
  description:
    'Jeden Monat ein neuer Premium Deal – nur bei corporate benefits und nur für eine Woche. Diesen Monat aus der Kategorie Technik.',
  cta: 'Erinnerung einschalten',
  ctaActive: 'Erinnerung ist eingeschaltet',
  image: premiumDealImg,
};

/** `sidebar/special` — Landingpage-Teaser. */
export const special = {
  title: 'Specials',
  imageAlt: 'So einfach kann schenken sein: Geschenkgutscheine mit bis zu 20 % Rabatt',
  image: specialImg,
  landingTitle: 'Geschenkideen',
  landingIntro: 'So einfach kann schenken sein: Gutscheine und Geschenkideen mit bis zu 25 % Rabatt.',
};

/** Legacy-Login (Figma „Login | Vorteilsportal"): Begrüßungstext, übernommen ins CDX-Layout. */
export const welcome = {
  title: 'Herzlich willkommen!',
  lead: 'Beim ersten Besuch unserer Plattform für Mitarbeiterangebote ist eine Registrierung erforderlich.',
  paragraphs: [
    'Die angegebenen Daten werden ausschließlich zur Darstellung der Seite und ihrer Funktionen verwendet. Bitte nehmen Sie sich eine Minute Zeit für die Registrierung.',
    'Das Vorteilsportal können Sie jederzeit auch von zu Hause aus aufrufen: Geben Sie die Adresse Ihres Portals im Browser ein und melden Sie sich wie gewohnt an.',
  ],
  brandsTitle: 'Eine Auswahl der teilnehmenden Marken',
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
  { id: 'your-company', name: 'your company GmbH', host: 'yourcompany.mitarbeiterangebote.de' },
  { id: 'cb-firmenkunden', name: 'corporate benefits GmbH – Firmenkundenplattform', host: 'ihre.mitarbeiterangebote.de' },
  { id: 'ihr-vorteil', name: 'Ihr Vorteil', host: 'ihrvorteil.mitarbeiterangebote.de' },
  { id: 'wache24', name: 'WACHE24', host: 'ihrewache24.mitarbeiterangebote.de' },
  { id: 'musterverband', name: 'Musterverband e. V.', host: 'musterverband.rahmenvereinbarungen.de' },
  { id: 'klinikum-musterstadt', name: 'Klinikum Musterstadt', host: 'klinikum-musterstadt.mitarbeiterangebote.de' },
];

export const findPortal = (id: string | null | undefined) => portals.find((portal) => portal.id === id);

/** Hilfe & FAQ (Figma cb-App „Platformsuche_FAQ"). */
export const faqNotice =
  'Bitte berücksichtigen Sie, dass Sie die Funktionen des Vorteilsportals nur nutzen können, wenn Ihr Arbeitgeber oder Verband einer unserer Partner ist und die Nutzung freigegeben hat.';

export const faqs = [
  {
    question: 'Was ist corporate benefits?',
    answer:
      'corporate benefits betreibt Vorteilsportale für Unternehmen und Verbände. Über Ihr Portal erhalten Sie als Mitarbeitende oder Mitglied exklusive Rabatte bei Marken, Shops und Dienstleistern.',
  },
  {
    question: 'Was kann das Vorteilsportal?',
    answer:
      'Sie finden Angebote nach Kategorien, über die Suche und auf der Karte in Ihrer Nähe. Vorteilscodes generieren Sie direkt beim Angebot, Favoriten speichern Sie auf Ihrer Merkliste.',
  },
  {
    question: 'Gibt es Mitarbeiter- oder Mitgliederangebote für mein Unternehmen oder meinen Verband?',
    answer:
      'Bitte wenden Sie sich an die zuständige Ansprechperson bei Ihrem Arbeitgeber oder Verband, um zu erfahren, ob bereits eine Partnerschaft besteht. Falls nicht, ist es häufig sinnvoll, den Wunsch beim Betriebsrat, bei der Personalabteilung oder bei den Zuständigen im Verband zu äußern.',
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

/** Hinweis auf jeder Angebotsdetailseite (Figma Angebotsdetail „Angebot nutzen"). */
export const confidentialityNotice = {
  title: 'Bitte berücksichtigen Sie,',
  description:
    'dass es sich bei diesem Angebot um vertrauliche Firmenkonditionen handelt. Sollten die Konditionen extern bekannt werden, wird der Anbieter das Angebot einstellen.',
};

/* ── Footer (Figma `footer`, Viewport Desktop/Mobile) ──────────────────────────────── */

export const footerColumns: FooterColumn[] = [
  {
    heading: 'Vorteilsportal',
    links: [
      { label: 'Alle Angebote', href: hashHref(paths.offers) },
      { label: 'Neue Angebote', href: hashHref(`${paths.offers}?sortierung=neu`) },
      { label: 'Angebote in der Nähe', href: hashHref(paths.map) },
      { label: 'Merkliste', href: hashHref(paths.bookmarks) },
      { label: 'Mein Profil', href: hashHref(paths.profile) },
    ],
  },
  {
    heading: 'Service',
    links: [
      { label: 'Hilfe & FAQ', href: hashHref(paths.info('hilfe')) },
      { label: 'Kontakt', href: hashHref(paths.info('kontakt')) },
      { label: 'Feedback geben', href: hashHref('/aktion/feedback') },
      { label: 'Barrierefreiheit', href: hashHref(paths.info('barrierefreiheit')) },
    ],
  },
  {
    heading: 'Unternehmen',
    links: [
      { label: 'Über corporate benefits', href: hashHref(paths.info('ueber-uns')) },
      { label: 'Karriere', href: hashHref(paths.info('karriere')) },
      { label: 'Presse', href: hashHref(paths.info('presse')) },
      { label: 'Partner werden', href: hashHref(paths.info('partner-werden')) },
    ],
  },
];

export const footerLegal: { claim: string; copyright: string; links: FooterLink[] } = {
  claim: 'Exklusive Vorteile für Mitarbeitende.',
  copyright: '© 2026 corporate benefits GmbH',
  links: [
    { label: 'Impressum', href: hashHref(paths.info('impressum')) },
    { label: 'Datenschutz', href: hashHref(paths.info('datenschutz')) },
    { label: 'AGB', href: hashHref(paths.info('agb')) },
    { label: 'Cookie-Einstellungen', href: hashHref(paths.info('cookie-einstellungen')) },
  ],
};

/** Seiten, die im Prototyp nur als Platzhalter existieren. */
export const infoPages: Record<string, string> = {
  hilfe: 'Hilfe & FAQ',
  kontakt: 'Kontakt',
  barrierefreiheit: 'Barrierefreiheit',
  'ueber-uns': 'Über corporate benefits',
  karriere: 'Karriere',
  presse: 'Presse',
  'partner-werden': 'Partner werden',
  impressum: 'Impressum',
  datenschutz: 'Datenschutz',
  agb: 'AGB',
  'cookie-einstellungen': 'Cookie-Einstellungen',
  kundenservice: 'Kundenservice des Anbieters',
  nutzungsbedingungen: 'Nutzungsbedingungen',
};
