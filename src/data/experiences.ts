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
  /** Stationen des Tagesplans (drei oder vier): Uhrzeit, Titel, Text */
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
/** Schlüssel, Titel, Zeile, Anzahl (bezogen auf Berlin) */
export const experienceThemes: [string, string, string, number][] = [
  ['musicals', 'Musicals und Shows', 'Große Bühnen, kleine Varietés und Premieren.', 38],
  ['dinner', 'Best dinner spots', 'Von Rooftop bis Chef’s Table.', 64],
  ['sights', 'Sehenswürdigkeiten', 'Die Klassiker, ohne Warteschlange.', 41],
  ['hotels', 'Boutique-Hotels', 'Kleine Häuser mit großem Charakter.', 27],
  ['shops', 'Besondere Läden', 'Manufakturen und Concept Stores.', 33],
];
/** Weitere Themenwelten: Titel, Zeile, Angebotszahl (bezogen auf Berlin). */
export const experienceMoreThemes: [string, string, number][] = [
  ['Comedy und Kabarett', 'Kleine Bühnen, große Pointen.', 24],
  ['Museen', 'Von alter Kunst bis Technik zum Anfassen.', 46],
  ['Rooftop-Bars', 'Drinks mit Blick über die Dächer.', 18],
  ['Wellness und Spa', 'Auszeit mit Sauna, Massage und Pool.', 21],
  ['Familienausflüge', 'Tierpark, Technik und Abenteuer für alle.', 37],
  ['Nachtleben', 'Clubs, Bars und späte Konzerte.', 29],
  ['Stadtführungen', 'Zu Fuß, per Rad oder mit dem Schiff.', 33],
];

/**
 * Einzelne Hotels je Stadt (Titel, Unterzeile, Bewertung, Preis, Vorteil, Stadtteil, Adresse); Städte ohne Eintrag zeigen
 * die allgemeinen Hoteltypen aus `experienceHotels`.
 */
export const experienceCityHotels: Record<string, [string, string, string, string, string, string, string][]> = {
  berlin: [
    ['Hotel Adlon Kempinski', 'Grandhotel am Pariser Platz, direkt am Brandenburger Tor – mit Spa, Pool und einer der bekanntesten Hotellobbys der Stadt.', '4,8', '329,00 €', '−20 %', 'Mitte', 'Unter den Linden 77, 10117 Berlin'],
    ['Hotel Zoo Berlin', 'Design-Hotel am Kurfürstendamm: hohe Räume, eine Bar für lange Abende und im Sommer die Dachterrasse über dem Boulevard.', '4,7', '189,00 €', '−25 %', 'Charlottenburg', 'Kurfürstendamm 25, 10719 Berlin'],
    ['Hotel Oderberger', 'Übernachten im historischen Stadtbad von 1902 – morgens geht es zum Schwimmen in die denkmalgeschützte Halle.', '4,6', '149,00 €', '−30 %', 'Prenzlauer Berg', 'Oderberger Straße 57, 10435 Berlin'],
  ],
  hamburg: [
    ['Hotel Atlantic Hamburg', 'Das weiße Grandhotel an der Außenalster von 1909 – mit Blick aufs Wasser und einer Bar mit Geschichte.', '4,7', '289,00 €', '−20 %', 'St. Georg', 'An der Alster 72–79, 20099 Hamburg'],
    ['The Fontenay', 'Rund gebautes Haus im Park an der Alster: viel Licht, Spa mit Pool über den Dächern.', '4,8', '349,00 €', '−15 %', 'Rotherbaum', 'Fontenay 10, 20354 Hamburg'],
    ['25hours Hotel HafenCity', 'Kojen statt Zimmer, Seemannsgarn an den Wänden und der Hafen vor der Tür.', '4,5', '139,00 €', '−25 %', 'HafenCity', 'Überseeallee 5, 20457 Hamburg'],
  ],
  mnchen: [
    ['Hotel Bayerischer Hof', 'Grandhotel am Promenadeplatz seit 1841 – mit Dachgarten, Blue Spa und Blick auf die Frauenkirche.', '4,7', '319,00 €', '−20 %', 'Altstadt', 'Promenadeplatz 2–6, 80333 München'],
    ['Hotel Vier Jahreszeiten Kempinski', 'Die erste Adresse an der Maximilianstraße, zwischen Oper und Boutiquen.', '4,7', '299,00 €', '−15 %', 'Altstadt', 'Maximilianstraße 17, 80539 München'],
    ['25hours Hotel The Royal Bavarian', 'Im alten Postamt am Hauptbahnhof: königlich-verspielt eingerichtet, mit Bar und Restaurant.', '4,5', '149,00 €', '−25 %', 'Ludwigsvorstadt', 'Bahnhofplatz 1, 80335 München'],
  ],
  dsseldorf: [
    ['Breidenbacher Hof', 'Grandhotel an der Königsallee seit 1812 – Tradition, Butlerservice und die Kö vor der Tür.', '4,8', '339,00 €', '−15 %', 'Stadtmitte', 'Königsallee 11, 40212 Düsseldorf'],
    ['Steigenberger Icon Parkhotel', 'Zwischen Hofgarten, Oper und Kö: klassisches Haus mit Terrasse zum Park.', '4,6', '219,00 €', '−20 %', 'Stadtmitte', 'Königsallee 1a, 40212 Düsseldorf'],
    ['25hours Hotel Das Tour', 'Französisch inspiriert im Quartier Central, mit Restaurant und Bar hoch über der Stadt.', '4,5', '129,00 €', '−25 %', 'Pempelfort', 'Louis-Pasteur-Platz 1, 40211 Düsseldorf'],
  ],
};

/**
 * Weitere Landeshauptstädte: Name, Bundesland, Angebotszahl, vier Stadtteile, Leitzeile und vier Sehenswürdigkeiten
 * (Titel, Ort). Shows und Tagesplan entstehen daraus nach einem gemeinsamen Muster.
 */
const moreCapitals: [string, string, number, [string, string, string, string], string, [string, string][]][] = [
  ['Stuttgart', 'Baden-Württemberg', 356, ['Mitte', 'West', 'Bad Cannstatt', 'Süd'], 'Kessel, Kultur und Automobilgeschichte', [import.meta.env.VITE_UNTERNEHMEN === 'yourcompany' ? ['Schlossplatz', 'Mitte'] : ['Mercedes-Benz Museum', 'Bad Cannstatt'], ['Fernsehturm Stuttgart', 'Degerloch'], ['Staatsgalerie', 'Mitte'], ['Wilhelma', 'Bad Cannstatt']]],
  ['Düsseldorf', 'Nordrhein-Westfalen', 342, ['Altstadt', 'Carlstadt', 'MedienHafen', 'Flingern'], 'Rhein, Kunst und Königsallee', [['Rheinturm', 'MedienHafen'], ['Kunstsammlung K20', 'Altstadt'], ['Schifffahrt auf dem Rhein', 'Ab Burgplatz'], ['Schloss Benrath', 'Benrath']]],
  ['Dresden', 'Sachsen', 318, ['Altstadt', 'Neustadt', 'Blasewitz', 'Striesen'], 'Barock, Elbe und große Oper', [['Frauenkirche mit Kuppelaufstieg', 'Altstadt'], ['Grünes Gewölbe', 'Residenzschloss'], ['Zwinger', 'Altstadt'], ['Dampferfahrt auf der Elbe', 'Ab Terrassenufer']]],
  ['Hannover', 'Niedersachsen', 264, ['Mitte', 'List', 'Linden', 'Südstadt'], 'Gärten, Maschsee und Messe', [['Herrenhäuser Gärten', 'Herrenhausen'], ['Erlebnis-Zoo Hannover', 'Zoo'], ['Kuppelaufzug im Neuen Rathaus', 'Mitte'], ['Sprengel Museum', 'Am Maschsee']]],
  ['Bremen', 'Bremen', 221, ['Altstadt', 'Viertel', 'Schnoor', 'Überseestadt'], 'Hanse, Weser und Stadtmusikanten', [['Rathaus und Roland', 'Altstadt'], ['Universum Bremen', 'Horn-Lehe'], ['Böttcherstraße mit Führung', 'Altstadt'], ['Weserfahrt', 'Ab Martinianleger']]],
  ['Wiesbaden', 'Hessen', 187, ['Mitte', 'Westend', 'Nordost', 'Biebrich'], 'Kurstadt, Thermen und Rheingau', [['Kaiser-Friedrich-Therme', 'Mitte'], ['Nerobergbahn', 'Nordost'], ['Kurhaus mit Führung', 'Mitte'], ['Schloss Biebrich', 'Biebrich']]],
  ['Mainz', 'Rheinland-Pfalz', 176, ['Altstadt', 'Neustadt', 'Oberstadt', 'Gonsenheim'], 'Dom, Wein und Gutenberg', [['Gutenberg-Museum', 'Altstadt'], ['Mainzer Dom', 'Altstadt'], ['Chagall-Fenster in St. Stephan', 'Oberstadt'], ['Weinprobe am Rhein', 'Altstadt']]],
  ['Kiel', 'Schleswig-Holstein', 158, ['Altstadt', 'Düsternbrook', 'Gaarden', 'Schilksee'], 'Förde, Segel und Meerluft', [['Hafenrundfahrt auf der Förde', 'Ab Bahnhofsbrücke'], ['Marine-Ehrenmal Laboe', 'Laboe'], ['Schifffahrtsmuseum', 'Altstadt'], ['Aquarium GEOMAR', 'Düsternbrook']]],
  ['Magdeburg', 'Sachsen-Anhalt', 142, ['Altstadt', 'Stadtfeld', 'Buckau', 'Werder'], 'Dom, Elbe und Hundertwasser', [['Magdeburger Dom', 'Altstadt'], ['Grüne Zitadelle mit Führung', 'Altstadt'], ['Elbauenpark mit Jahrtausendturm', 'Herrenkrug'], ['Wasserstraßenkreuz', 'Hohenwarthe']]],
  ['Erfurt', 'Thüringen', 149, ['Altstadt', 'Andreasviertel', 'Brühl', 'Löbervorstadt'], 'Mittelalter, Dom und Krämerbrücke', [['Krämerbrücke mit Führung', 'Altstadt'], ['Erfurter Dom', 'Domplatz'], ['Zitadelle Petersberg', 'Petersberg'], ['egapark', 'Hochheim']]],
  ['Potsdam', 'Brandenburg', 203, ['Innenstadt', 'Holländisches Viertel', 'Babelsberg', 'Berliner Vorstadt'], 'Schlösser, Parks und Filmgeschichte', [['Schloss Sanssouci', 'Park Sanssouci'], ['Filmpark Babelsberg', 'Babelsberg'], ['Museum Barberini', 'Innenstadt'], ['Schlösserrundfahrt', 'Ab Lange Brücke']]],
  ['Schwerin', 'Mecklenburg-Vorpommern', 118, ['Altstadt', 'Schelfstadt', 'Paulsstadt', 'Zippendorf'], 'Schloss, Seen und Residenzflair', [['Schweriner Schloss', 'Schlossinsel'], ['Staatliches Museum', 'Alter Garten'], ['Schifffahrt auf dem Schweriner See', 'Ab Schlossbucht'], ['Schweriner Dom mit Turm', 'Altstadt']]],
  ['Saarbrücken', 'Saarland', 124, ['St. Johann', 'Alt-Saarbrücken', 'Nauwieser Viertel', 'St. Arnual'], 'Saar, Barock und Savoir-vivre', [['Saarbrücker Schloss', 'Alt-Saarbrücken'], ['Ludwigskirche', 'Alt-Saarbrücken'], ['Moderne Galerie', 'St. Johann'], ['Völklinger Hütte', 'Völklingen']]],
];
const sightExtras: [string, string, string][] = [
  ['Ca. 2 Stunden', '14,00 €', '−15 %'],
  ['1,5 Stunden', '12,00 €', '−10 %'],
  ['2 Stunden', '16,00 €', '−20 %'],
  ['Halbtägig', '19,00 €', '−10 %'],
];
for (const [name, state, total, districts, theme, sights] of moreCapitals) {
  experienceCities.push({
    name,
    key: name.toLowerCase().replace(/[^a-z]/g, ''),
    kicker: state,
    line: `${theme} — entdecken Sie die besten Erlebnisse, Hotels und Events in ${name} zu Ihren Mitarbeiterkonditionen.`,
    meta: `${state} · ${total} Angebote`,
    districts,
    total,
    musicals: [
      ['Musical-Abend', `Theater in ${name}`, 'Fr. und Sa. 19:30 Uhr', '45,00 €', '−20 %'],
      ['Varieté-Show', `Varieté ${name}`, 'Mi. bis So.', '39,00 €', '−15 %'],
      ['Klassik-Konzert', `Konzertsaal ${name}`, '29. November', '35,00 €', '−10 %'],
      ['Comedy und Kabarett', `Kleinkunstbühne ${districts[1]}`, 'Do. 20:00 Uhr', '24,00 €', '−25 %'],
    ],
    sights: sights.map(([title, place], index) => [title, sightExtras[index]![0], place, sightExtras[index]![1], sightExtras[index]![2]]),
    day: [
      ['09:30', sights[0]![0], `Der Tag beginnt früh: ${sights[0]![1]}, bevor es voll wird.`],
      ['12:30', `Mittag in ${districts[1]}`, 'Regionale Küche und kleine Lokale, die man als Gast leicht übersieht.'],
      ['15:00', sights[2]![0], `Am Nachmittag: ${sights[2]![1]}, mit Zeit für einen Kaffee danach.`],
      ['19:30', 'Abend auf der Bühne', `Musical, Varieté oder Konzert – der Tag endet mit Applaus in ${name}.`],
    ],
  });
}

// Düsseldorf hat einen eigenen, ausformulierten Tagesplan.
const duesseldorf = experienceCities.find((city) => city.name === 'Düsseldorf');
if (duesseldorf) {
  duesseldorf.day = [
    ['09:30', 'Morgens auf dem Rheinturm', 'Mit dem Aufzug auf 168 Meter: der Blick über Rhein, Hafen und Altstadt, bevor es voll wird.'],
    ['12:30', 'Mittag am Carlsplatz', 'Marktstände, Suppenküchen und Kaffee auf dem Wochenmarkt der Carlstadt.'],
    ['15:00', 'Am Rhein entlang', 'Ein Spaziergang über die Rheinuferpromenade von der Altstadt bis zum MedienHafen.'],
    ['19:30', 'Abend im Schauspielhaus', 'Eine Vorstellung am Gustaf-Gründgens-Platz, danach ein Altbier in der Altstadt.'],
  ];
}

// Frankfurt am Main (keine Landeshauptstadt, aber als Reiseziel dabei) mit eigenem Tagesplan.
experienceCities.push({
  name: 'Frankfurt',
  key: 'frankfurt',
  kicker: 'Hessen',
  line: 'Skyline, Altstadt und Apfelwein — entdecken Sie die besten Erlebnisse, Hotels und Events in Frankfurt zu Ihren Mitarbeiterkonditionen.',
  meta: 'Hessen · 331 Angebote',
  districts: ['Altstadt', 'Sachsenhausen', 'Westend', 'Nordend'],
  total: 331,
  musicals: [
    ['Konzert in der Alten Oper', 'Alte Oper', '29. November', '39,00 €', '−15 %'],
    ['Musical-Abend', 'Theater in Frankfurt', 'Fr. und Sa. 19:30 Uhr', '45,00 €', '−20 %'],
    ['Varieté-Show', 'Varieté Frankfurt', 'Mi. bis So.', '39,00 €', '−15 %'],
    ['Comedy und Kabarett', 'Kleinkunstbühne Sachsenhausen', 'Do. 20:00 Uhr', '24,00 €', '−25 %'],
  ],
  sights: [
    ['Main Tower mit Aussichtsplattform', 'Ca. 1 Stunde', 'Innenstadt', '9,00 €', '−10 %'],
    ['Städel Museum', '2 bis 3 Stunden', 'Museumsufer', '16,00 €', '−15 %'],
    ['Schifffahrt auf dem Main', '1,5 Stunden', 'Ab Eiserner Steg', '14,00 €', '−20 %'],
    ['Palmengarten', 'Halbtägig', 'Westend', '7,00 €', '−10 %'],
  ],
  day: [
    ['09:30', 'Morgens am Kaiserdom', 'Der Blick vom Domturm über die Altstadt, bevor es voll wird.'],
    ['12:30', 'Mittag am Römer', 'Grüne Soße und Apfelwein am Römerberg, vor den Treppengiebeln des Rathauses.'],
    ['15:00', 'Skyline von oben', 'Mit dem Aufzug auf den Main Tower, 200 Meter über der Stadt.'],
    ['19:30', 'Abend in der Alten Oper', 'Ein Konzert im großen Saal, danach ein Apfelwein in Sachsenhausen.'],
  ],
});

/** Wählbare Städte: die 16 Landeshauptstädte und Frankfurt (Wien bleibt als Datensatz erhalten, steht aber nicht zur Wahl). */
export const experienceCityChoices = experienceCities.filter((city) => city.key !== 'wien');
/** Schnellauswahl als Chips. */
export const experienceQuickCities = ['Berlin', 'Hamburg', 'München', 'Stuttgart', 'Düsseldorf', 'Dresden'];
/** Beliebte Städte als Content-Banner (mit Stadtfoto) vor der Stadtwahl. */
export const experienceBannerCities = ['Berlin', 'Hamburg', 'München', 'Stuttgart', 'Düsseldorf'];

/** Konkrete Läden je Stadt (Titel, Unterzeile, Vorteil, Ort); Städte ohne Eintrag zeigen die allgemeinen Ladentypen. */
export const experienceCityShops: Record<string, [string, string, string, string][]> = {
  berlin: [
    ['KaDeWe', 'Das Kaufhaus des Westens: Mode, Design und die berühmte Feinschmeckeretage.', '−10 %', 'Tauentzienstraße, Schöneberg'],
    ['Bikini Berlin', 'Concept Mall mit jungen Labels und Blick auf den Zoo.', '−15 %', 'Budapester Straße, Charlottenburg'],
    ['Hackesche Höfe', 'Acht Höfe mit Manufakturen, Ateliers und kleinen Läden.', '−10 %', 'Rosenthaler Straße, Mitte'],
  ],
  hamburg: [
    ['Alsterhaus', 'Das Kaufhaus am Jungfernstieg: Mode, Beauty und eine Feinkostetage mit Blick auf die Binnenalster.', '−10 %', 'Jungfernstieg, Neustadt'],
    ['Europa Passage', 'Fünf Etagen zwischen Ballindamm und Mönckebergstraße, unter einem Glasdach.', '−15 %', 'Ballindamm, Altstadt'],
    ['Levantehaus', 'Kontorhaus mit Passage: kleine Läden, Manufakturen und Cafés abseits der großen Ketten.', '−10 %', 'Mönckebergstraße, Altstadt'],
  ],
  mnchen: [
    ['Dallmayr', 'Das Delikatessenhaus an der Dienerstraße: Kaffee, Pralinen und Feinkost seit über 300 Jahren.', '−10 %', 'Dienerstraße, Altstadt'],
    ['Oberpollinger', 'Kaufhaus in der Fußgängerzone mit Mode, Design und Dachterrasse.', '−10 %', 'Neuhauser Straße, Altstadt'],
    ['Fünf Höfe', 'Passagen und Höfe zwischen Theatinerstraße und Kardinal-Faulhaber-Straße, mit Kunsthalle.', '−15 %', 'Theatinerstraße, Altstadt'],
  ],
  dsseldorf: [
    ['Kö-Bogen', 'Geschwungene Fassaden am Hofgarten: Mode und Design am nördlichen Ende der Königsallee.', '−10 %', 'Königsallee, Stadtmitte'],
    ['Schadow Arkaden', 'Einkaufspassage an der Schadowstraße mit Läden, Cafés und Markthalle.', '−15 %', 'Schadowstraße, Stadtmitte'],
    ['Carlsplatz Markt', 'Der Wochenmarkt der Carlstadt: Feinkost, Blumen und Mittagstisch an festen Ständen.', '−10 %', 'Carlsplatz, Carlstadt'],
  ],
};
