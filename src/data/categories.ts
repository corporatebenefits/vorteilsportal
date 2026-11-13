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
