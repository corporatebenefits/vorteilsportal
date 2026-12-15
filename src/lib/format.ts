const numberFormat = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const countFormat = new Intl.NumberFormat('de-DE');

/** „ca. 2,5 km" */
export function formatDistance(km: number): string {
  return `ca. ${numberFormat.format(km)} km`;
}

/** „nur noch 17 Tage" · „nur noch heute" */
export function formatDaysLeft(days: number): string {
  if (days <= 0) return 'nur noch heute';
  return days === 1 ? 'nur noch 1 Tag' : `nur noch ${days} Tage`;
}

/** Kurzform für enge Stellen: „noch 17 Tage" · „noch heute" */
export function formatDaysLeftShort(days: number): string {
  if (days <= 0) return 'noch heute';
  return days === 1 ? 'noch 1 Tag' : `noch ${days} Tage`;
}

/** „1 Angebot" / „12 Angebote" */
export function countLabel(count: number, singular: string, plural: string): string {
  return `${countFormat.format(count)} ${count === 1 ? singular : plural}`;
}
