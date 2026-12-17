/**
 * Die 12 Kategorien der Hauptnavigation (`group-navigation`, Regelwerk §4.11d: höchstens 12 Punkte im
 * Vorteilsportal). „Regionales" entfällt als Kategorie – dafür gibt es den Filter „Entfernung" und die Karte.
 */
export const categories = [
  { id: 'auto', label: 'Auto' },
  { id: 'finanzen', label: 'Finanzen' },
  { id: 'reisen', label: 'Reisen' },
  { id: 'mode', label: 'Mode' },
  { id: 'freizeit', label: 'Freizeit' },
  { id: 'sport', label: 'Sport' },
  { id: 'tickets', label: 'Tickets' },
  { id: 'wohnen', label: 'Wohnen' },
  { id: 'food', label: 'Food' },
  { id: 'technik', label: 'Technik' },
  { id: 'mobilfunk', label: 'Mobilfunk' },
  { id: 'beauty-gesundheit', label: 'Beauty & Gesundheit' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];

export function findCategory(id: string | undefined) {
  return categories.find((category) => category.id === id);
}

/**
 * Unterkategorien für das Mega-Menü, wie im Portal („Unsere Kategorien“, Stand der Screenshots vom 17.12.2026).
 * Mode nutzt die Abschnitte der Listenansicht (`mode.ts`), die dieselben Namen tragen. Die Einträge führen vorerst
 * auf die Kategorieseite.
 */
export const subcategoryProposals: Partial<Record<CategoryId, string[]>> = {
  auto: ['Autoservice & Autoteile', 'Mietwagen', 'Motorradzubehör', 'Mietwagen Wohnmobile', 'GPS Navigation', 'Markenshops'],
  finanzen: ['Konto', 'Kredite', 'Kreditkarten', 'Festgeld | Investmentfonds', 'Robo-Advisors', 'Tierversicherungen'],
  reisen: [
    'Online Reiseportale',
    'Spezialreiseanbieter',
    'Hotel & Resortketten',
    'Ferienhotels',
    'Ferienhäuser | Ferienwohnungen',
    'Camping | Glamping',
    'Einzelhotels | kleinere Hotelketten',
    'Kreuzfahrten, Fähren & Yachtcharter',
    'Fluggesellschaften & Bus- und Bahnanbieter',
    'Mietwagen, Camper & Shuttle',
    'Reisegepäck (Koffer & Taschen)',
    'Reiseattraktionen',
    'Freizeitparks',
  ],
  freizeit: [
    'Online Partnersuche',
    'Outdoor- & Freizeitgeräte',
    'Bildung & Workshops',
    'Kino & Pay-TV & Streamingdienste',
    'Spielwaren, Kinderwagen & Co',
    'DIY & Schreibwaren & Schule',
    'Musik & Bücher & Andere Medien',
    'Blumen',
    'Gesundheit & Medizin & Drogerien',
    'Fotodruckservice & Fotostudio',
    'Zeitungen & Zeitschriften & E-Paper',
    'Tierbedarf',
    'Geschenkideen',
    'Geschenkgutscheine',
  ],
  sport: ['Sportbekleidung', 'Sportclubs | Sportarten', 'Sportausrüstung | Sportgeräte', 'Fahrräder | e-Mobilität', 'Sportnahrung', 'Sport Elektronik'],
  tickets: [
    'Neue Highlights',
    'Weihnachtliche Events',
    'Musicals',
    'Familienshows',
    'Festivals',
    'Konzerte',
    'Klassische Konzerte | Opern | Ballett',
    'Theater | Varieté',
    'Sport Events',
    'Shows | Entertainment',
    'Ausstellungen | Museen',
    'Messen',
    'Reisen | Sehenswürdigkeiten',
    'Freizeitparks',
    'Freizeitangebote',
  ],
  wohnen: [
    'Möbel',
    'Outdoor | Garten | Pflanzen',
    'Spezialanbieter Büro | Home Office-Möbel',
    'Küche',
    'Licht',
    'Heimwerkerbedarf | Werkzeug',
    'Energieversorgung',
    'Heizlösungen | Kamine',
    'Bett | Bad',
    'Porzellan, Glas, Besteck & Backzubehör',
    'Bodenbeläge',
    'Fenster | Türen | Rollladen',
    'Wohnaccessoires & Wandbilder & Co',
    'Dienstleistungen',
    'Haustechnik & Smart home',
    'Haushalt',
    'Bauen & Renovieren',
  ],
  food: [
    'Naturkost | Vegan | Gewürze',
    'Supermarkt, Großmarkt & Getränkemarkt',
    'Nahrungsergänzung & Sportnahrung',
    'Müsli & Co',
    'Fisch | Fleisch',
    'Saftkuren | Getränkezusätze',
    'Wein',
    'Kaffee | Tee',
    'Schokolade & Co',
    'Foodboxen',
    'Restaurants | Cafés',
    'Feinkost',
    'Suppen | Reis',
  ],
  technik: [
    'Home Entertainment | TV',
    'Computer Hardware | Zubehör',
    'Drucker | Tinte | Toner',
    'Tablets, Smartphones & Zubehör',
    'Elektro | Haushaltsgeräte',
    'Staubsauger | Saugroboter',
    'GPS Navigation',
    'Software',
    'Kaffee | Teeautomaten',
    'Foto & Video',
    'Lichttechnik / Leuchtmittel',
  ],
  mobilfunk: [
    'Mobilfunkvertrag mit Smartphone / Tablet',
    'Mobilfunkvertrag ohne Smartphone',
    'Vertragsverlängerungen zu Mitarbeiterkonditionen',
    'Datentarife',
    'Handys & Tablets ohne Vertrag',
    'Zubehör Handys & Tablets',
    'HD Fernsehen inkl. DSL',
    'DSL & Festnetz',
    'Prepaid Mobilfunkangebote',
  ],
  'beauty-gesundheit': [
    'Make-up | Kosmetik',
    'Haut- & Körperpflege',
    'Haarpflege | Styling',
    'Beauty-Tools | Geräte',
    'Körperpflege | Hygiene',
    'Wohlbefinden | Wellness',
    'Medizin | Gesundheit',
  ],
};

/**
 * Beliebte Marken im Mega-Menü, wie im Portal („Top Anbieter dieser Kategorie“, Screenshots vom 17.12.2026), ohne
 * Kampagnenzusätze wie „Extra-Vorteil-Special“. `offerId`, wo der Prototyp ein Angebot der Marke hat – sonst führt der
 * Eintrag auf die Kategorieseite. Auto und Finanzen zeigen im Portal keine Top-Anbieter; dort bleiben die beliebtesten
 * Angebote des Prototyps.
 */
export const popularBrands: Partial<Record<CategoryId, { label: string; offerId?: string }[]>> = {
  reisen: [{ label: 'Urlaubsguru' }, { label: 'Expedia' }, { label: 'Eurowings Holidays' }, { label: 'ab in den urlaub' }, { label: 'SIXT Holidaycars' }],
  mode: [
    { label: 'Peek & Cloppenburg* Düsseldorf', offerId: 'peek-cloppenburg' },
    { label: 'Takko Fashion', offerId: 'takko' },
    { label: 'Mister Spex', offerId: 'mister-spex' },
    { label: 'ABOUT YOU', offerId: 'about-you' },
    { label: 'Outletcity Metzingen', offerId: 'outletcity' },
    { label: 'Hunkemöller', offerId: 'hunkemoeller' },
  ],
  freizeit: [{ label: 'WOW' }, { label: 'CinemaxX' }, { label: 'UCI Kino' }, { label: 'Philips Körperpflege', offerId: 'philips' }],
  sport: [
    { label: '11teamsports' },
    { label: 'adidas', offerId: 'adidas' },
    { label: 'B.O.C.' },
    { label: 'Garmin' },
    { label: 'Lucky Bike' },
    { label: 'New Balance', offerId: 'new-balance' },
    { label: 'FISCHER' },
  ],
  tickets: [
    { label: 'DTM 2027' },
    { label: 'Cirque du Soleil ALIZÉ', offerId: 'cirque-du-soleil' },
    { label: 'Disneys DER KÖNIG DER LÖWEN – DAS MUSICAL' },
  ],
  wohnen: [{ label: 'Tchibo', offerId: 'tchibo' }],
  food: [{ label: 'Don Carne' }, { label: 'Selgros' }, { label: 'PAPER & TEA' }, { label: 'OTTO GOURMET' }, { label: 'HONEST CATCH' }],
  technik: [
    { label: 'Samsung' },
    { label: 'JBL' },
    { label: 'HP Store' },
    { label: 'Dyson' },
    { label: 'KitchenAid', offerId: 'kitchenaid' },
    { label: 'SharkNinja' },
    { label: 'Bauknecht Hausgeräte' },
  ],
  // Im Screenshot abgeschnitten: nur die sicher lesbaren Namen, ohne die abgeschnittenen Zusätze.
  mobilfunk: [
    { label: 'o2 Business' },
    { label: 'o2 Deals' },
    { label: '1&1', offerId: '1und1' },
    { label: 'Telekom' },
    { label: 'o2 Internet' },
    { label: 'congstar' },
    { label: 'freenet' },
  ],
  'beauty-gesundheit': [
    { label: 'ghd' },
    { label: 'PAULA’S CHOICE' },
    { label: 'Oral-B' },
    { label: 'Lancôme' },
    { label: 'Braun Pflegeprodukte' },
    { label: 'M·A·C', offerId: 'mac' },
    { label: 'Estée Lauder', offerId: 'estee-lauder' },
    { label: 'Bobbi Brown' },
  ],
};
