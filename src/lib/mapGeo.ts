/**
 * Geografie des Kartenausschnitts Berlin-Mitte (1200 × 1200 px, ca. 345 px je km): Umrechnung zwischen
 * Koordinaten, Kartenposition (Prozent der Kartenfläche) und Entfernung – für „Standort ändern" und „Standort
 * ermitteln" auf der Karte. Der Prototyp hat keinen Kartendienst: Bekannt sind nur Orte und Postleitzahlen
 * innerhalb des Ausschnitts (ungefähre Lage).
 */
const MAP_SIZE = 1200;
const PX_PER_KM = 345;
/** Bezugspunkt: Friedrichstraße / Unter den Linden (10117 Berlin) liegt bei 470 / 560 px. */
const ORIGIN = { lat: 52.517, lon: 13.3889, x: 470, y: 560 };
const KM_PER_DEG_LAT = 111.2;
const KM_PER_DEG_LON = 67.7;

export interface MapPoint {
  /** Prozent der Kartenfläche. */
  x: number;
  y: number;
}

export interface MapLocation extends MapPoint {
  label: string;
}

/** Kartenposition zu Koordinaten – `null`, wenn der Punkt außerhalb des Ausschnitts liegt. */
export function geoToMap(lat: number, lon: number): MapPoint | null {
  const x = ORIGIN.x + (lon - ORIGIN.lon) * KM_PER_DEG_LON * PX_PER_KM;
  const y = ORIGIN.y - (lat - ORIGIN.lat) * KM_PER_DEG_LAT * PX_PER_KM;
  if (x < 0 || y < 0 || x > MAP_SIZE || y > MAP_SIZE) return null;
  return { x: (x / MAP_SIZE) * 100, y: (y / MAP_SIZE) * 100 };
}

/** Luftlinie zwischen zwei Kartenpositionen in km. */
export function distanceKm(a: MapPoint, b: MapPoint): number {
  const dx = ((a.x - b.x) / 100) * MAP_SIZE;
  const dy = ((a.y - b.y) / 100) * MAP_SIZE;
  return Math.hypot(dx, dy) / PX_PER_KM;
}

interface Place {
  label: string;
  /** Suchbegriffe (klein geschrieben, ohne Umlaute-Varianten). */
  terms: string[];
  lat: number;
  lon: number;
}

const PLACES: Place[] = [
  { label: '10117 Berlin', terms: ['10117', 'unter den linden', 'mitte'], lat: 52.517, lon: 13.3889 },
  { label: '10115 Berlin', terms: ['10115', 'chausseestrasse', 'nordbahnhof'], lat: 52.531, lon: 13.385 },
  { label: '10119 Berlin', terms: ['10119', 'rosenthaler platz'], lat: 52.53, lon: 13.405 },
  { label: '10178 Berlin', terms: ['10178'], lat: 52.5219, lon: 13.409 },
  { label: '10179 Berlin', terms: ['10179', 'jannowitzbruecke'], lat: 52.512, lon: 13.416 },
  { label: '10785 Berlin', terms: ['10785'], lat: 52.507, lon: 13.368 },
  { label: '10557 Berlin', terms: ['10557'], lat: 52.525, lon: 13.366 },
  { label: 'Alexanderplatz, Berlin', terms: ['alexanderplatz', 'alex'], lat: 52.5219, lon: 13.4132 },
  { label: 'Potsdamer Platz, Berlin', terms: ['potsdamer platz'], lat: 52.5096, lon: 13.376 },
  { label: 'Brandenburger Tor, Berlin', terms: ['brandenburger tor', 'pariser platz'], lat: 52.5163, lon: 13.3777 },
  { label: 'Berlin Hauptbahnhof', terms: ['hauptbahnhof', 'hbf'], lat: 52.5251, lon: 13.3694 },
  { label: 'Hackescher Markt, Berlin', terms: ['hackescher markt'], lat: 52.5226, lon: 13.4023 },
  { label: 'Gendarmenmarkt, Berlin', terms: ['gendarmenmarkt'], lat: 52.5137, lon: 13.3927 },
  { label: 'Museumsinsel, Berlin', terms: ['museumsinsel'], lat: 52.5169, lon: 13.4019 },
  { label: 'Checkpoint Charlie, Berlin', terms: ['checkpoint charlie'], lat: 52.5075, lon: 13.3904 },
  { label: 'Friedrichstraße, Berlin', terms: ['friedrichstrasse', 'bahnhof friedrichstrasse'], lat: 52.5203, lon: 13.387 },
];

const fold = (text: string) =>
  text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const toLocation = (place: Place): MapLocation | null => {
  const point = geoToMap(place.lat, place.lon);
  return point ? { label: place.label, ...point } : null;
};

/** Orte und Postleitzahlen im Ausschnitt, die zur Eingabe passen (für die Vorschläge der Suche). */
export function suggestPlaces(query: string): MapLocation[] {
  const needle = fold(query).replace(/ berlin$/, '').replace(/^berlin /, '');
  if (!needle) return [];
  const all = needle === 'berlin';
  return PLACES.filter((place) => all || place.terms.some((term) => term.startsWith(needle) || needle.startsWith(term)) || fold(place.label).includes(needle))
    .map(toLocation)
    .filter((location): location is MapLocation => Boolean(location));
}

/** Bester Treffer zur Eingabe – `null`, wenn der Ort nicht im Ausschnitt liegt oder unbekannt ist. */
export function findPlace(query: string): MapLocation | null {
  return suggestPlaces(query)[0] ?? null;
}

export const DEFAULT_LOCATION: MapLocation = { label: '10117 Berlin', x: (ORIGIN.x / MAP_SIZE) * 100, y: (ORIGIN.y / MAP_SIZE) * 100 };
