const numberFormat = new Intl.NumberFormat('de-DE');

/** „2,5 km entfernt" */
export function formatDistance(km: number): string {
  return `${numberFormat.format(km)} km entfernt`;
}

/** „-15%" → „15 % Rabatt" */
export function discountLabel(discount: string): string {
  const value = discount.replace(/[^0-9,]/g, '');
  return `${value} % Rabatt`;
}

/** „1 Angebot" / „12 Angebote" */
export function countLabel(count: number, singular: string, plural: string): string {
  return `${numberFormat.format(count)} ${count === 1 ? singular : plural}`;
}
