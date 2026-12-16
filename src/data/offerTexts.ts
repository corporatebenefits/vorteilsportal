import type { CategoryId } from './categories';

/**
 * Texte der Angebotsdetailseite. Ein Angebotstext besteht aus einer eigenen Headline und Blöcken: Absatz,
 * hervorgehobener Einstieg (fett, z. B. eine befristete Aktion) oder Liste (mit oder ohne Überschrift).
 *
 * WMF, Fossil, KitchenAid und Philips sind aus dem Portal übernommen und zeigen die Bandbreite: zwei kurze
 * Absätze (Fossil) bis zu einer Liste mit 18 Punkten (KitchenAid). Für alle übrigen Angebote liegt aus dem
 * Portal nur der Kurztext vor – ihr Text wird daraus und aus Absätzen der Kategorie in derselben Form gebaut.
 */
export type OfferBlock = string | { lead: string } | { title?: string; list: string[] };

export interface OfferText {
  headline: string;
  body: OfferBlock[];
}

export const OFFER_TEXTS: Record<string, OfferText> = {
  subway: {
    headline: 'Jetzt 30% Rabatt bei Subway® sichern!',
    body: [
      'Frisch belegt, heiß geliebt. Goldbraun gebackenes Brot, knackiges Gemüse, würzige Saucen und zart schmelzender Käse – so schmeckt Subway®. Ob Sub, Wrap, Salat, Cookie oder Snack: Mit Ihrem Gutschein genießen Sie 30% Rabatt auf regulär bepreiste Produkte. Getränke sind ausgenommen.',
      {
        title: 'So einfach geht’s:',
        list: [
          'Sichern Sie sich Ihren Subway®-Gutschein.',
          'Finden Sie ein teilnehmendes Restaurant: https://www.dein-subway.de/restaurantfinder/',
          'Zeigen Sie Ihren gültigen QR-Code an der Kasse vor oder scannen Sie ihn am Ende der Bestellung am Bestellterminal.',
        ],
      },
      'Bitte beachten Sie: Der Gutschein ist nur einmal pro Tag/Person erhältlich und einlösbar; pro Bestellung ist nur ein Gutschein zulässig. Der Code kann in teilnehmenden Subway® Restaurants in Deutschland eingelöst werden. Nicht über die Subway® App oder online einlösbar. Getränke sind ausgeschlossen. Nicht mit anderen Angeboten, Aktionen, Rabatten oder Gutscheinen kombinierbar (z. B. Sparmenü oder Sub des Tages). Keine Barauszahlung, kein Umtausch und keine Rückerstattung. Weitergabe oder Verkauf des Codes an Dritte ist nicht gestattet. Weitere Informationen zu den Produkten finden Sie unter subway.com oder im Restaurant. Subway® ist eine eingetragene Marke von Subway IP LLC. ©2026 Subway IP LLC.',
    ],
  },
  'paul-hewitt': {
    headline: 'Erhalten Sie 25% Rabatt bei Paul Hewitt',
    body: [
      'Weihnachten wird persönlich: Bei Paul Hewitt erhalten Sie 25% Rabatt auf alles – auch auf bereits rabattierte Produkte. Ob Ring, Kette oder Armband: Finden Sie Schmuck, der unter dem Baum Wellen schlägt, und machen Sie ihn mit einer Gravur zu einem Geschenk, das bleibt.',
      'Paul Hewitt ist eine norddeutsche Schmuckmarke, die seit 2009 coole, unverwechselbare Designs in exzellenter Handwerkskunst herstellt und ausrangierte Schiffe in Schmuck mit echtem Charakter verwandelt. Der Designansatz ist klar: Was auffällt, bleibt. Was Wellen schlägt, gewinnt.',
      'Inspiriert von der rauen Schönheit der Nordsee vereint Paul Hewitt nordischen Minimalismus mit starker, authentischer Formsprache. Technische Kanten, organische Kurven, ehrliche Materialien – jedes Teil erzählt eine Geschichte, die verbindet. Genau das macht es zu einem Geschenk mit Bedeutung.',
      'Gefertigt aus MARINIUM® Ocean Steel und recyceltem Sterling Silber steht Paul Hewitt für verantwortungsbewussten Style mit norddeutscher Haltung – North Sea Cool, auch zum Fest.',
    ],
  },
  wmf: {
    headline: 'WMF-Technik – smarte Küchenhelfer für höchsten Genuss.',
    body: [
      'WMF steht seit über 160 Jahren für Qualität, Design und Innovation rund ums Kochen, Genießen und Gastgeben. In der Kategorie Technik bringt WMF diese Tradition mit moderner Funktionalität zusammen: Ob leistungsstarke Küchenmaschinen, praktische Wasserkocher, stilvolle Kaffeemaschinen oder vielseitige Mixer – jedes Gerät überzeugt durch intuitive Bedienung, hochwertige Materialien und ein zeitlos elegantes Design.',
      'Mit Technik von WMF wird Kochen nicht nur einfacher, sondern auch zu einem echten Erlebnis. Dank durchdachter Features und innovativer Details holen Sie sich intelligente Unterstützung in Ihre Küche – für mehr Effizienz, Komfort und Genuss im Alltag.',
      'Nutzen Sie jetzt attraktive Vorteile auf ausgewählte Technik-Produkte von WMF und erleben Sie, wie moderne Küchentechnologie Ihre Routine bereichert.',
    ],
  },
  adidas: {
    headline: 'Sichern Sie sich bis zu 30% Nachlass bei adidas!',
    body: [
      {
        lead: 'Befristete Aktion: Sichern Sie sich einen Nachlass von 30% statt 20% online auf ausgewählte Vollpreis Artikel. Gültig bis zum 18.12.2026.',
      },
      'adidas ist die Marke mit den drei Streifen – die Ikone. Vom Stadion auf die Straße. Vom Court auf die Laufstege dieser Welt. Mit einer langen Geschichte in Performance und Leidenschaft im Sport, strebt adidas immer danach, besser zu werden. In Zusammenarbeit mit Top-Athleten und Influencern aus Kunst und Musik vereint adidas innovative Technologien und modernstes Design.',
      '*Bitte beachten Sie, dass einige Produkte von Rabattierungen ausgeschlossen sind, diese werden auf der jeweiligen Produktseite ausgewiesen. Mögliche weitere Einschränkungen werden auf der Webseite bekannt gegeben.',
    ],
  },
  fossil: {
    headline: 'Fossil Glanzmomente',
    body: [
      'Seit mehr als 40 Jahren designt Fossil Uhren und Accessoires, die für Qualität, Handwerkskunst und Wertigkeit stehen. Unsere Produkte inspirieren zur Selbstentfaltung und schenken Selbstvertrauen.',
      'Fossil steht für zeitlosen Stil und feiert die Meilensteine des Lebens. Vom Schulabschluss über den ersten Job bis hin zum Gang vor den Traualtar – eine Fossil Uhr ist oft das Geschenk, mit dem diese besonderen Momente gefeiert werden.',
    ],
  },
  kitchenaid: {
    headline: 'Professionelle Küchengeräte mit Vorteilsrabatt',
    body: [
      {
        lead: 'Befristete Aktion: Feiern Sie Weihnachten mit KitchenAid! Sichern Sie sich bis zu 50% statt bis zu 40% auf Küchenfavoriten. Schenken Sie Freude & backen Sie Erinnerungen.',
      },
      'Zeitloses, elegantes Design, handwerkliche Qualität und professioneller Anspruch – KitchenAid verwandelt jede Küche in ein perfektes Kochumfeld. Entdecken Sie Haushaltsgeräte der Premiumklasse!',
      {
        title: 'Ihre Vorteile:',
        list: [
          '30% auf die ausgewählten 4,8l Artisan 5KSM175 & 5KSM193 Maschinen',
          '40% auf die Classic Küchenmaschine 5K45SS',
          '40% auf ausgewählte 5,6l Artisan 5KSM60SPX & 45% auf ausgewählte 6,6L Artisan 5KSM70SHX Maschinen',
          '35% auf die 4,7l Design-Serie Blossom 5KSM180LE Küchenmaschine',
          '45% auf die Monochrome Küchenmaschine (5KSM156CX)',
          '25% auf die 4,8l ARTISAN 5KSM125 & 35% auf die 4,8l ARTISAN 5KSM195PSED Maschinen (COTY)',
          '40% auf ausgewählte Pure Power Standmixer',
          '40% auf ausgewählte Food Processoren und Zerkleinerer, 45% auf 5KFC3516E',
          '40% auf ausgewählte 2-Scheiben Toaster und 1,25 L Wasserkocher',
          '40% auf 1,5 L und 35% auf 1,7 L Wasserkocher',
          '40% auf 2- und 4-Scheiben Toaster Artisan',
          '40% auf Handrührer mit 5 und 35% auf Handrührer mit 9 Geschwindigkeitsstufen',
          '45% auf Stabmixer 5KHBV83',
          '40% auf ausgewählte Filterkaffeemaschinen',
          '35% auf ausgewählte Kaffeevollautomaten 5KES8557EBK, 5KES8558EBK & 50% auf 5KES8556EBK',
          '45% auf ausgewählte Halbautomatische Espressomaschinen',
          '40% auf Go kabellose Küchengeräte',
          '50% auf ausgewähltes Zubehör der Küchenmaschine, 45% auf 5KSM3MPA & 5KSM3PPA',
        ],
      },
    ],
  },
  philips: {
    headline: 'Alles rund um Körperpflege',
    body: [
      {
        lead: 'Weihnachten wird schöner mit Philips! Freuen Sie sich nur bis zum 31.12.2026 auf zusätzliche Rabatte auf ausgewählte Produkte und sparen Sie somit bis zu 50% statt bis zu 40% auf unsere unverbindliche Preisempfehlung:',
      },
      {
        list: [
          'WavePro HairStyler 9000 mit Sense IQ (BHB968/00) mit 50% statt 40%',
          'i9000 Wet & Dry elektrischer Rasierer mit SkinIQ (X9000/30) mit 40% statt 35%',
          'Sonicare Premium Plaque Defence 4 Pack Bürstenkopf (HX9044/87) mit 50% statt 40%',
          'OneBlade 360 Ersatzklinge (QP440/50) mit 50% statt 40%',
          'Philips Sonicare Cordless Power Flosser (HX3826/33) mit 40% statt 35%',
        ],
      },
      'Entdecken Sie Geschenkideen für Ihre Liebsten und sichern Sie sich festliche Angebote für unvergessliche Momente.',
      'Philips Sonicare bietet Ihnen alles, was Sie für einen gesunden Mund benötigen – für ein strahlendes Lächeln. Sonicare Produkte wurden von Zahnmedizinern entwickelt, um optimale Ergebnisse zu ermöglichen. Mit mehr als 100 Jahren Erfahrung mit Gesundheitsprodukten können Sie darauf vertrauen, dass Sie mit Sonicare Ihrer Mundgesundheit etwas Gutes tun. Hart zu Stoppeln und spürbar glatt sind unsere Philips Rasierer. Egal ob klassischer Rasierapparat oder unser innovativer OneBlade zum Stylen, Trimmen und Rasieren: Mit Philips kommen Sie gepflegt durch den Tag. Ebenso für glatte Haut sorgt unsere Lumea IPL-Haarentfernungstechnologie.',
    ],
  },
  'about-you': {
    headline: 'Ihr neues Lieblingsoutfit von ABOUT YOU',
    body: [
      'Lassen Sie sich beim Shoppen gerne von neuen, aktuellen Trends inspirieren und sind auf der Suche nach Ihrem neuen Lieblingsoutfit? Entdecken Sie noch heute neueste Mode bei ABOUT YOU - Europas persönlichstem Fashion Online Shop.',
      'Bei ABOUT YOU können Sie aus über 600.000 Produkten von mehr als 3.000 Marken wählen. Der Online Shop steht für ein vielfältiges Sortiment an hochwertiger Damen-, Herren- und Kindermode. Erleben Sie Ihr personalisiertes Shopping Erlebnis und entdecken Sie Ihre neuen Lieblingsstücke.',
      {
        title: 'ABOUT YOU bietet Ihnen:',
        list: ['Großes Sortiment an Top-Marken', 'Kauf auf Rechnung', 'Schnelle Lieferung', '30 Tage Rückgaberecht'],
      },
    ],
  },
};

/** Eigene Headlines der Angebote mit Banner auf der Startseite (aus dem jeweiligen Kurztext abgeleitet). */
const HEADLINES: Record<string, string> = {
  sodastream: 'Sprudelwasser auf Knopfdruck',
  'russell-hobbs': 'Praktische Helfer für mehr Komfort im Alltag',
  nordsee: 'Feine Fischspezialitäten zum Vorteilspreis',
  sportstech: 'Ihr Fitnessstudio für zu Hause',
  jysk: 'Wohnen und Schlafen im Skandi-Look',
  lenovo: 'Smarte Technik für Arbeit, Alltag und Gaming',
  'fitness-first': 'Premium-Training mit Fitness First BLACK',
  emma: 'Besserer Schlaf beginnt hier',
  mac: 'Make-up, dem Profis vertrauen',
  sennheiser: 'Vollendeter Klang, wo immer Sie sind',
  'erwin-mueller': 'Schönes für Schlafen, Bad & Wohnen',
  cupra: 'Sportlicher Fahrspaß zu Top-Leasingkonditionen',
  klarmobil: 'Ihr Mobilfunktarif zum Vorteilspreis',
  '1und1': 'Schnelles Internet für Ihr Zuhause',
  'floris-van-bommel': 'Schuhe mit Charakter',
  buah: '100% Frucht, 0% Zusatzstoffe',
  'moebel-martin': 'Ihr persönliches Wohnfühl-Zuhause',
  'g-data': 'IT-Sicherheit „Made in Germany"',
  'le-boat': 'Hausbooturlaub ohne Führerschein',
  '7hauben': 'Kochen und Backen lernen von Spitzenköchen',
  traveltraeger: 'Mehr Platz für Ihren Urlaub',
  devolo: 'Stabiles WLAN in jedem Raum',
  impress: 'Ihr Weg zum perfekten Lächeln',
  'estee-lauder': 'Besondere Pflege für Ihre Haut',
  melitta: 'Genussmomente mit Melitta®',
  holy: 'Mit gutem Gewissen durch den Winter',
  myprotein: 'Mehr erreichen mit Myprotein',
  clinique: 'Ihre Clinique Essentials',
  'gorilla-sports': 'Ihr Home-Gym von Gorilla Sports',
  bissell: 'Echte Sauberkeit für Ihr Zuhause',
  'warehouse-one': 'Stylisch durch den Winter',
  trotec: 'Angenehme Wärme im Freien',
  stelton: 'Design-Ikonen für Küche & Zuhause',
  'johnson-fitness': 'Fitness und Wellness für zu Hause',
  fidelity: 'Investieren zu Top-Konditionen',
  'heise-plus': 'Fundiertes IT-Wissen mit heise+',
  phantasialand: 'Ein winterlicher Kurzurlaub im Phantasialand',
  'cirque-du-soleil': 'Magie und Weltklasse-Artistik am Potsdamer Platz',
  'holiday-on-ice': 'Weltklasse-Eiskunstlauf mit Festival-Feeling',
  wintersport: 'Die Top-Events des Wintersports live erleben',
  palazzo: 'Ein Abend im Spiegelpalast',
};

interface CategoryText {
  /** Headlines für Angebote ohne eigene Headline; `{brand}` wird ersetzt. */
  headlines: string[];
  /** Absatz-Paare; `{brand}` wird ersetzt. */
  bodies: [string, string][];
}

const SHOP: [string, string] = [
  'Stöbern Sie in Ruhe im Sortiment von {brand} und stellen Sie Ihren Warenkorb zusammen. Ihren persönlichen Gutscheincode fordern Sie direkt hier im Vorteilsportal an und geben ihn am Ende des Bestellvorgangs ein – der Nachlass wird sofort von der Bestellsumme abgezogen.',
  'Das Angebot gilt exklusiv für Mitarbeitende und steht Ihnen dauerhaft zur Verfügung. Welche Produkte ausgenommen sind und was Sie beim Einlösen beachten sollten, lesen Sie in den FAQs weiter unten.',
];

const CATEGORY_TEXTS: Record<CategoryId, CategoryText> = {
  mode: {
    headlines: ['Neue Lieblingsstücke von {brand}', '{brand}: Ihr Stil, Ihr Vorteil', 'Entdecken Sie {brand} zu Vorteilskonditionen'],
    bodies: [
      [
        'Ob für den Alltag, das Büro oder einen besonderen Anlass: Bei {brand} finden Sie Stücke, die zu Ihnen passen und lange Freude machen. Nehmen Sie sich Zeit für die aktuelle Kollektion und entdecken Sie neben bewährten Klassikern auch die Neuheiten der Saison.',
        'Ihren persönlichen Gutscheincode fordern Sie direkt hier im Vorteilsportal an. Geben Sie ihn am Ende des Bestellvorgangs ein – der Nachlass wird sofort von der Bestellsumme abgezogen. Welche Artikel ausgenommen sind, lesen Sie in den FAQs weiter unten.',
      ],
      [
        'Gute Qualität erkennt man an den Details: an Materialien, die sich angenehm tragen, an sauberer Verarbeitung und an Schnitten, die auch nach vielen Saisons noch sitzen. Genau dafür steht {brand}. Lassen Sie sich von der aktuellen Auswahl inspirieren.',
        'Als Mitarbeiterin oder Mitarbeiter profitieren Sie dauerhaft von diesem Angebot. Fordern Sie Ihren Gutscheincode an, lösen Sie ihn bei Ihrer Bestellung ein und sparen Sie direkt beim Einkauf. Die genauen Bedingungen finden Sie in den FAQs.',
      ],
      [
        'Sie suchen etwas Neues für sich oder ein Geschenk für einen lieben Menschen? Bei {brand} werden Sie fündig. Entdecken Sie die Auswahl in Ruhe und sichern Sie sich Ihre Favoriten zu Konditionen, die es nur über Ihr Vorteilsportal gibt.',
        'So einfach geht es: Gutscheincode hier anfordern, Auswahl treffen und den Code beim Bezahlen eingeben. Der Code ist persönlich und nicht übertragbar. Alle Einzelheiten zu Ausschlüssen und zur Einlösung stehen in den FAQs weiter unten.',
      ],
    ],
  },
  technik: {
    headlines: ['Technik von {brand} zum Vorteilspreis', '{brand}: Technik, die den Alltag leichter macht'],
    bodies: [
      [
        'Gute Technik soll zuverlässig funktionieren und sich einfach bedienen lassen. Bei {brand} finden Sie Produkte, die genau das leisten – für die Arbeit, für unterwegs und für zu Hause. Vergleichen Sie in Ruhe und wählen Sie das Modell, das zu Ihren Anforderungen passt.',
        'Ihren persönlichen Gutscheincode fordern Sie direkt hier im Vorteilsportal an und geben ihn am Ende des Bestellvorgangs ein. Bitte beachten Sie, dass einzelne Produkte oder bereits reduzierte Artikel ausgenommen sein können – die Einzelheiten stehen in den FAQs weiter unten.',
      ],
      SHOP,
    ],
  },
  wohnen: {
    headlines: ['Schönes für Ihr Zuhause von {brand}', '{brand}: mehr Komfort für jeden Tag'],
    bodies: [
      [
        'Ein Zuhause, in dem man sich wohlfühlt, entsteht aus vielen einzelnen Dingen: aus Möbeln und Textilien, die zueinander passen, und aus Helfern, die den Alltag leichter machen. Bei {brand} finden Sie die passende Auswahl für Küche, Wohn- und Schlafräume.',
        'Fordern Sie Ihren persönlichen Gutscheincode direkt hier im Vorteilsportal an und geben Sie ihn am Ende des Bestellvorgangs ein. Der Nachlass wird sofort abgezogen. Ausschlüsse und weitere Bedingungen finden Sie in den FAQs weiter unten.',
      ],
      SHOP,
    ],
  },
  food: {
    headlines: ['Genuss von {brand} zum Vorteilspreis', '{brand}: einfach gut essen und trinken'],
    bodies: [
      [
        'Gutes Essen und Trinken gehört zu den schönen Dingen des Alltags. Mit {brand} gönnen Sie sich eine Pause vom Gewohnten – allein, mit der Familie oder gemeinsam mit Kolleginnen und Kollegen. Probieren Sie Bewährtes und entdecken Sie Neues.',
        'Ihren persönlichen Gutscheincode fordern Sie direkt hier im Vorteilsportal an. Wo und wie Sie ihn einlösen und welche Produkte ausgenommen sind, lesen Sie in den FAQs weiter unten.',
      ],
    ],
  },
  sport: {
    headlines: ['Bleiben Sie in Bewegung mit {brand}', '{brand}: Ihr Training, Ihr Vorteil'],
    bodies: [
      [
        'Regelmäßige Bewegung tut gut – ob Sie gerade erst anfangen oder ein festes Trainingsziel verfolgen. Bei {brand} finden Sie, was Sie dafür brauchen, und bleiben auch dann motiviert, wenn der Alltag wenig Zeit lässt.',
        'Fordern Sie Ihren persönlichen Gutscheincode direkt hier im Vorteilsportal an und lösen Sie ihn bei Ihrer Bestellung oder Buchung ein. Die genauen Bedingungen und mögliche Ausschlüsse finden Sie in den FAQs weiter unten.',
      ],
    ],
  },
  'beauty-gesundheit': {
    headlines: ['Pflege und Wohlbefinden mit {brand}', '{brand}: Zeit für Sie'],
    bodies: [
      [
        'Sich etwas Gutes zu tun, beginnt mit den richtigen Produkten. Bei {brand} finden Sie eine Auswahl, die auf unterschiedliche Bedürfnisse abgestimmt ist – für die tägliche Routine ebenso wie für besondere Momente oder als Geschenk.',
        'Ihren persönlichen Gutscheincode fordern Sie direkt hier im Vorteilsportal an und geben ihn am Ende des Bestellvorgangs ein. Bitte beachten Sie, dass einzelne Produkte, Sets oder limitierte Editionen ausgenommen sein können – die Einzelheiten stehen in den FAQs weiter unten.',
      ],
    ],
  },
  tickets: {
    headlines: ['{brand} live erleben', 'Ihre Tickets für {brand}'],
    bodies: [
      [
        'Manche Abende bleiben lange in Erinnerung. Sichern Sie sich Ihre Plätze frühzeitig und erleben Sie die Veranstaltung gemeinsam mit Familie, Freundinnen und Freunden oder Ihrem Team. Die Vorteilskontingente sind begrenzt – beliebte Termine sind erfahrungsgemäß schnell vergriffen.',
        'Fordern Sie Ihren persönlichen Gutscheincode direkt hier im Vorteilsportal an und geben Sie ihn bei der Ticketbuchung ein. Für welche Termine und Preiskategorien der Nachlass gilt, lesen Sie in den FAQs weiter unten.',
      ],
    ],
  },
  reisen: {
    headlines: ['Ihre nächste Reise mit {brand}', '{brand}: Urlaub zu Vorteilskonditionen'],
    bodies: [
      [
        'Ob eine lange geplante Reise oder eine kurze Auszeit zwischendurch: Mit {brand} wird aus der Idee ein Urlaub. Lassen Sie sich von den Reisezielen inspirieren und wählen Sie den Zeitraum, der zu Ihnen und Ihren Mitreisenden passt.',
        'Ihren persönlichen Gutscheincode fordern Sie direkt hier im Vorteilsportal an und geben ihn bei der Buchung ein. Für welche Reisezeiträume und Angebote der Nachlass gilt, lesen Sie in den FAQs weiter unten.',
      ],
    ],
  },
  freizeit: {
    headlines: ['Mehr aus Ihrer Freizeit machen mit {brand}', '{brand}: Zeit für Neues'],
    bodies: [
      [
        'Freie Zeit ist wertvoll. Mit {brand} nutzen Sie sie für etwas, das Ihnen Freude macht – allein, zu zweit oder mit der ganzen Familie. Entdecken Sie das Angebot und probieren Sie etwas Neues aus.',
        'Fordern Sie Ihren persönlichen Gutscheincode direkt hier im Vorteilsportal an und lösen Sie ihn bei Ihrer Bestellung oder Buchung ein. Die genauen Bedingungen finden Sie in den FAQs weiter unten.',
      ],
    ],
  },
  auto: {
    headlines: ['Mobil mit {brand}', '{brand}: Ihr Vorteil rund ums Auto'],
    bodies: [
      [
        'Ob für den täglichen Weg zur Arbeit oder die Fahrt in den Urlaub: Mit {brand} sind Sie gut unterwegs. Informieren Sie sich über die aktuellen Angebote und wählen Sie die Lösung, die zu Ihrem Bedarf passt.',
        'Die Sonderkonditionen gelten exklusiv für Mitarbeitende. Wie Sie das Angebot in Anspruch nehmen und welche Nachweise gegebenenfalls erforderlich sind, lesen Sie in den FAQs weiter unten.',
      ],
    ],
  },
  finanzen: {
    headlines: ['{brand}: Ihre Finanzen in guten Händen', 'Vorteilskonditionen bei {brand}'],
    bodies: [
      [
        'Wer seine Finanzen im Blick hat, kann gelassener planen. Bei {brand} erhalten Sie als Mitarbeiterin oder Mitarbeiter Konditionen, die es so nur über Ihr Vorteilsportal gibt. Prüfen Sie das Angebot in Ruhe und entscheiden Sie, was zu Ihrer Situation passt.',
        'Wie Sie das Angebot in Anspruch nehmen und welche Voraussetzungen gelten, lesen Sie in den FAQs weiter unten. Bitte beachten Sie: Dieses Angebot stellt keine Anlageberatung dar.',
      ],
    ],
  },
  mobilfunk: {
    headlines: ['{brand}: gut verbunden zum Vorteilspreis', 'Ihr Tarif bei {brand}'],
    bodies: [
      [
        'Telefonieren, Surfen, Streamen: Ein Tarif sollte zu Ihrem Alltag passen und nicht umgekehrt. Bei {brand} wählen Sie aus verschiedenen Tarifen denjenigen aus, der Ihrem Verbrauch entspricht – für sich selbst oder für die ganze Familie.',
        'Die Vorteilskonditionen gelten exklusiv für Mitarbeitende. Wie Sie den Vorteil bei der Bestellung erhalten und welche Laufzeiten gelten, lesen Sie in den FAQs weiter unten.',
      ],
    ],
  },
};

function hash(text: string): number {
  let value = 7;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) % 100_003;
  return value;
}

/** Text eines Angebots: der übernommene Portaltext, sonst Kurztext plus Absätze der Kategorie. */
export function offerText(offer: { id: string; brand: string; category: CategoryId; teaser: string }): OfferText {
  const own = OFFER_TEXTS[offer.id];
  if (own) return own;
  const category = CATEGORY_TEXTS[offer.category];
  const seed = hash(offer.id);
  const fill = (text: string) => text.split('{brand}').join(offer.brand);
  const headline = HEADLINES[offer.id] ?? fill(category.headlines[seed % category.headlines.length]!);
  const body = category.bodies[seed % category.bodies.length]!;
  return { headline, body: [offer.teaser, ...body.map(fill)] };
}
