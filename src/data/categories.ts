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
 * Unterkategorien für das Mega-Menü. Mode nutzt die Abschnitte der Listenansicht aus dem Portal
 * (`mode.ts`). Für die übrigen Kategorien liegt keine Gliederung aus dem Portal vor: Die Einträge hier
 * sind ein Vorschlag und führen vorerst auf die Kategorieseite.
 */
export const subcategoryProposals: Partial<Record<CategoryId, string[]>> = {
  auto: ['Neuwagen & Leasing', 'Mietwagen', 'Carsharing', 'E-Mobilität', 'Reifen & Zubehör', 'Werkstatt & Service', 'Dachboxen & Träger', 'Fahrrad & E-Bike'],
  finanzen: ['Geldanlage', 'Depot & Wertpapiere', 'Konto & Karte', 'Versicherungen', 'Altersvorsorge', 'Kredit & Finanzierung'],
  reisen: ['Hotels', 'Pauschalreisen', 'Ferienhäuser', 'Hausboot & Kreuzfahrt', 'Flüge', 'Mietwagen', 'Reisegepäck'],
  freizeit: ['Kochen & Genuss', 'Online-Kurse', 'Hobby & Kreativ', 'Bücher & Medien', 'Spielwaren', 'Erlebnisse'],
  sport: ['Fitnessgeräte', 'Fitnessstudios', 'Sporternährung', 'Sportbekleidung', 'Outdoor', 'Fahrrad'],
  tickets: ['Shows & Musicals', 'Konzerte', 'Freizeitparks', 'Sportevents', 'Dinner-Shows', 'Zirkus & Artistik'],
  wohnen: ['Möbel', 'Schlafen', 'Küche & Haushalt', 'Haushaltsgeräte', 'Heimtextilien', 'Deko & Design', 'Garten & Balkon'],
  food: ['Restaurants', 'Snacks & Süßes', 'Getränke', 'Kaffee & Tee', 'Kochboxen', 'Feinkost'],
  technik: ['Computer & Laptops', 'Audio & Kopfhörer', 'Smartphones', 'Software & Sicherheit', 'Netzwerk & WLAN', 'Abos & Medien'],
  mobilfunk: ['Handytarife', 'DSL & Glasfaser', 'Smartphones mit Vertrag', 'Prepaid'],
  'beauty-gesundheit': ['Make-up', 'Hautpflege', 'Düfte', 'Zahngesundheit', 'Wellness', 'Apotheke'],
};
