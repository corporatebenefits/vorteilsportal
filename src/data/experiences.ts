/**
 * Inhalte der Produktseite cb Experiences, übernommen aus dem Prototyp „cb Experiences" (Design-Artifact): vier
 * Reiseziele mit Musicals/Shows, Sehenswürdigkeiten und Tagesplan; Restaurants, Hotels und Läden gelten je Stadt
 * mit deren Vierteln. Bilder liegen bisher nur für Berlin vor (`assets/experiences`) – ohne Bild erscheint eine
 * Karte ohne Bildfläche, nie mit Platzhalter.
 */
const images = import.meta.glob<string>('../assets/experiences/*.webp', { eager: true, import: 'default' });
export const experienceImage = (name: string): string | undefined => images[`../assets/experiences/${name}.webp`];

export interface ExperienceCity {
  name: string;
  key: string;
  kicker: string;
  line: string;
  meta: string;
  districts: [string, string, string, string];
  total: number;
  /** Titel, Ort, Termin, Preis, Vorteil */
  musicals: [string, string, string, string, string][];
  /** Titel, Dauer, Ort, Preis, Vorteil */
  sights: [string, string, string, string, string][];
  /** Uhrzeit, Titel, Text */
  day: [string, string, string][];
}

export const experienceCities: ExperienceCity[] = [
  {
    name: 'Berlin',
    key: 'berlin',
    kicker: '',
    line: 'Kultur, Kiez und Küche — entdecken Sie die besten Erlebnisse, Hotels und Events der Hauptstadt zu Ihren Mitarbeiterkonditionen.',
    meta: 'Deutschland · 642 Angebote',
    districts: ['Mitte', 'Kreuzberg', 'Prenzlauer Berg', 'Charlottenburg'],
    total: 642,
    musicals: [
      ['Blue Man Group', 'Bluemax Theater', 'Täglich ab 19:30 Uhr', '49,00 €', '−20 %'],
      ['Grand Show im Friedrichstadt-Palast', 'Friedrichstadt-Palast', 'Ab 21. November', '59,00 €', '−15 %'],
      ['Musical-Gala', 'Theater des Westens', '28. November', '45,00 €', '−25 %'],
      ['Varieté-Abend', 'Wintergarten Varieté', 'Fr. und Sa. 20:00 Uhr', '39,00 €', '−20 %'],
    ],
    sights: [
      ['Fernsehturm mit Fast-Track', 'Ca. 1 Stunde', 'Mitte', '24,50 €', '−10 %'],
      ['Museumsinsel Tagesticket', 'Ganztägig', 'Mitte', '22,00 €', '−15 %'],
      ['Spreefahrt durch die Mitte', '2,5 Stunden', 'Ab Nikolaiviertel', '19,00 €', '−20 %'],
      ['Reichstagskuppel mit Führung', '1,5 Stunden', 'Tiergarten', '29,00 €', '−10 %'],
    ],
    day: [
      ['09:00', 'Kunst am Morgen', 'Starten Sie früh auf der Museumsinsel, bevor die Gruppen kommen.'],
      ['12:30', 'Mittag in der Markthalle', 'Regionale Stände und Streetfood in einer historischen Halle.'],
      ['15:00', 'Mauer und Murals', 'Ein Spaziergang entlang der East Side Gallery bis zur Oberbaumbrücke.'],
      ['19:30', 'Applaus im Westen', 'Ein Musical-Abend im Theater des Westens, danach Dinner in Charlottenburg.'],
    ],
  },
  {
    name: 'Hamburg',
    key: 'hamburg',
    kicker: 'Tor zur Welt',
    line: 'Hafen, Hanse und große Bühnen — entdecken Sie die besten Erlebnisse, Hotels und Events in Hamburg zu Ihren Mitarbeiterkonditionen.',
    meta: 'Deutschland · 518 Angebote',
    districts: ['HafenCity', 'St. Pauli', 'Sternschanze', 'Eppendorf'],
    total: 518,
    musicals: [
      ['Der König der Löwen', 'Stage Theater im Hafen', 'Di. bis So.', '69,00 €', '−15 %'],
      ['Musical-Premiere', 'Stage Theater an der Elbe', 'Ab 20. November', '59,00 €', '−20 %'],
      ['Show-Abend', 'Stage Operettenhaus', 'Mi. bis So.', '49,00 €', '−20 %'],
      ['Konzert in der Elbphilharmonie', 'Großer Saal', '30. November', '39,00 €', '−10 %'],
    ],
    sights: [
      ['Hafenrundfahrt', '1 Stunde', 'Landungsbrücken', '22,00 €', '−15 %'],
      ['Miniatur Wunderland', '2 bis 3 Stunden', 'Speicherstadt', '20,00 €', '−10 %'],
      ['Elbphilharmonie Plaza mit Führung', '1 Stunde', 'HafenCity', '18,00 €', '−20 %'],
      ['Speicherstadt-Führung', '2 Stunden', 'Speicherstadt', '16,00 €', '−15 %'],
    ],
    day: [
      ['09:30', 'Backstein und Kanäle', 'Die Speicherstadt im Morgenlicht, am besten zu Fuß.'],
      ['12:30', 'Fisch am Hafen', 'Ein Fischbrötchen an den Landungsbrücken gehört dazu.'],
      ['15:00', 'Über den Dächern', 'Die Plaza der Elbphilharmonie mit Blick über Hafen und Elbe.'],
      ['19:30', 'Großes Musical', 'Mit der Fähre zum Theater im Hafen und zurück ins Lichtermeer.'],
    ],
  },
  {
    name: 'München',
    key: 'mnchen',
    kicker: 'Weltstadt mit Herz',
    line: 'Biergarten, Bühne und Boutiquen — entdecken Sie die besten Erlebnisse, Hotels und Events in München zu Ihren Mitarbeiterkonditionen.',
    meta: 'Deutschland · 487 Angebote',
    districts: ['Altstadt', 'Glockenbachviertel', 'Schwabing', 'Haidhausen'],
    total: 487,
    musicals: [
      ['Musical-Gastspiel', 'Deutsches Theater', 'Ab 22. November', '55,00 €', '−20 %'],
      ['Varieté-Dinnershow', 'GOP Varieté-Theater', 'Do. bis So.', '49,00 €', '−15 %'],
      ['Konzertabend', 'Prinzregententheater', '29. November', '42,00 €', '−10 %'],
      ['Winterprogramm', 'Circus Krone', 'Ab 25. Dezember', '35,00 €', '−20 %'],
    ],
    sights: [
      ['Altstadt-Führung', '2 Stunden', 'Marienplatz', '18,00 €', '−15 %'],
      ['Schloss Nymphenburg', 'Ganztägig', 'Nymphenburg', '15,00 €', '−10 %'],
      ['BMW Welt und Museum', '2 Stunden', 'Olympiapark', '10,00 €', '−20 %'],
      ['Olympiaturm', '1 Stunde', 'Olympiapark', '13,00 €', '−10 %'],
    ],
    day: [
      ['09:00', 'Markt am Morgen', 'Weißwurst und Kaffee am Viktualienmarkt.'],
      ['12:00', 'Grün im Garten', 'Ein Spaziergang durch den Englischen Garten bis zum Eisbach.'],
      ['15:00', 'Kunst-Areal', 'Die Pinakotheken an einem Nachmittag, mit Pause im Museumscafé.'],
      ['19:30', 'Bühne frei', 'Ein Musical im Deutschen Theater, danach ins Glockenbachviertel.'],
    ],
  },
  {
    name: 'Wien',
    key: 'wien',
    kicker: 'Kaffeehaus und Kaiserstadt',
    line: 'Oper, Melange und Jugendstil — entdecken Sie die besten Erlebnisse, Hotels und Events in Wien zu Ihren Mitarbeiterkonditionen.',
    meta: 'Österreich · 403 Angebote',
    districts: ['Innere Stadt', 'Neubau', 'Leopoldstadt', 'Wieden'],
    total: 403,
    musicals: [
      ['Musical-Klassiker', 'Raimund Theater', 'Ab 19. November', '59,00 €', '−15 %'],
      ['Show-Premiere', 'Ronacher', 'Ab 26. November', '55,00 €', '−20 %'],
      ['Operettenabend', 'Volksoper Wien', 'Fr. und Sa.', '45,00 €', '−10 %'],
      ['Konzert im Musikverein', 'Goldener Saal', '1. Dezember', '49,00 €', '−10 %'],
    ],
    sights: [
      ['Schloss Schönbrunn Grand Tour', '1,5 Stunden', 'Hietzing', '29,00 €', '−10 %'],
      ['Riesenrad im Prater', '20 Minuten', 'Leopoldstadt', '15,00 €', '−15 %'],
      ['Stephansdom mit Turm', '1 Stunde', 'Innere Stadt', '14,00 €', '−10 %'],
      ['Albertina', '2 Stunden', 'Innere Stadt', '19,00 €', '−15 %'],
    ],
    day: [
      ['09:30', 'Kaiserlich', 'Schloss Schönbrunn und der Park, bevor es voll wird.'],
      ['12:30', 'Am Naschmarkt', 'Mittag zwischen Gewürzen, Käse und kleinen Lokalen.'],
      ['15:30', 'Melange-Pause', 'Ein klassisches Kaffeehaus mit Torte und Zeitung.'],
      ['19:00', 'Abend in der Oper', 'Ein Konzert oder eine Vorstellung — danach ein Glas in der Innenstadt.'],
    ],
  },
];

/** Titel, Unterzeile, Preis, Vorteil */
export const experienceDinner: [string, string, string, string][] = [
  ['Rooftop-Dinner mit Stadtblick', '4-Gänge-Menü über den Dächern', '69,00 €', '−20 %'],
  ['Chef’s Table', '7 Gänge, direkt an der Küche', '119,00 €', '−15 %'],
  ['Weinbar mit regionaler Küche', 'Kleine Teller, große Weinkarte', '39,00 €', '−10 %'],
  ['Brunch am Wochenende', 'Sa. und So. 10 bis 15 Uhr', '29,00 €', '−20 %'],
];
/** Titel, Unterzeile, Bewertung, Preis, Vorteil */
export const experienceHotels: [string, string, string, string, string][] = [
  ['Design-Hotel im Altbau', 'Stuck, Parkett und ein ruhiger Innenhof, mitten im Viertel.', '4,8', '129,00 €', '−30 %'],
  ['Boutique-Hotel mit Rooftop-Bar', '42 Zimmer, Bar auf dem Dach und Frühstück bis mittags.', '4,7', '149,00 €', '−25 %'],
  ['Kleines Stadtpalais', 'Historisches Haus mit Spa und nur 18 Suiten.', '4,9', '189,00 €', '−20 %'],
];
/** Titel, Unterzeile, Vorteil */
export const experienceShops: [string, string, string][] = [
  ['Concept Store für Design', 'Möbel, Keramik und Bücher von kleinen Labels.', '−10 %'],
  ['Manufaktur für Lederwaren', 'Taschen und Gürtel, in der Werkstatt hinter dem Laden gefertigt.', '−15 %'],
  ['Vintage-Boutique', 'Ausgesuchte Designerstücke aus fünf Jahrzehnten.', '−10 %'],
  ['Feinkost und Delikatessen', 'Öle, Käse und Spezialitäten aus der Region.', '−12 %'],
];

export type ExperienceType = 'Alles' | 'Erlebnisse' | 'Hotels' | 'Events';
export const experienceTypes: ExperienceType[] = ['Alles', 'Erlebnisse', 'Hotels', 'Events'];
export const experienceChips = ['Mit Kindern', 'Unter 50 €', 'Drinnen'];
/** Schlüssel, Titel, Zeile, Anzahl (bezogen auf Berlin) */
export const experienceThemes: [string, string, string, number][] = [
  ['musicals', 'Musicals und Shows', 'Große Bühnen, kleine Varietés und Premieren.', 38],
  ['dinner', 'Best dinner spots', 'Von Rooftop bis Chef’s Table.', 64],
  ['sights', 'Sehenswürdigkeiten', 'Die Klassiker, ohne Warteschlange.', 41],
  ['hotels', 'Boutique-Hotels', 'Kleine Häuser mit großem Charakter.', 27],
  ['shops', 'Besondere Läden', 'Manufakturen und Concept Stores.', 33],
];
export const experienceMoreThemes = ['Comedy und Kabarett', 'Museen', 'Rooftop-Bars', 'Wellness und Spa', 'Familienausflüge', 'Nachtleben', 'Stadtführungen'];

/**
 * Einzelne Hotels je Stadt (Titel, Unterzeile, Bewertung, Preis, Vorteil, Stadtteil); Städte ohne Eintrag zeigen
 * die allgemeinen Hoteltypen aus `experienceHotels`.
 */
export const experienceCityHotels: Record<string, [string, string, string, string, string, string][]> = {
  berlin: [
    ['Hotel Adlon Kempinski', 'Grandhotel am Pariser Platz, direkt am Brandenburger Tor.', '4,8', '329,00 €', '−20 %', 'Mitte'],
    ['Hotel Zoo Berlin', 'Design-Hotel am Kurfürstendamm mit Dachterrasse.', '4,7', '189,00 €', '−25 %', 'Charlottenburg'],
    ['Hotel Oderberger', 'Übernachten im historischen Stadtbad, mit Schwimmhalle.', '4,6', '149,00 €', '−30 %', 'Prenzlauer Berg'],
  ],
};
