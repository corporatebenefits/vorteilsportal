# cb-Vorteilsportal

Neubau des corporate benefits Vorteilsportals auf Basis des CDX-Designsystems
[`@cb/ui`](https://github.com/ursschary/cdx-library). Vorlage für Inhalt und Umfang ist das laufende
Portal (Firmenkundenplattform, Stand 13.11.2026): Login, Startseite, Kategorieseite in der Listenansicht
und Angebotsdetailseite. Aufbau, Komponenten und Regeln kommen aus CDX (`@cb/ui` 0.5.0): Jede Seite folgt
der Seitenvorlage der Bibliothek aus Gruppen-Navigation, `PageLayout`, `SectionHeader`, `BannerGrid`,
`Sidenav` und `Footer`. Das Portal ist eine responsive Website mit den Breakpoints der Bibliothek
(760 · 1000 · 1100 · 1200 · 1440).

> Die Anmeldung akzeptiert jede E-Mail-Adresse und jedes Passwort, und es wird nichts übertragen.
> Vorteilscodes sind Beispielcodes. Merkliste, Codes und Bewertungen bleiben im Browser (localStorage).

## Inhalte

Angebote, Banner, Logos, Texte, Rabatte und Entfernungen sind aus dem Portal übernommen
(`src/data/offers.ts`, `src/data/mode.ts`, `src/assets/`):

- **Startseite:** 16 Fullsize- und 27 Bigsize-Banner in der Reihenfolge des Portals, das Special
  „Adventskalender" im `premium-banner`, die Sidenav-Listen „Neue Angebote" und „Top 5".
- **Kategorie Mode:** 128 Listenzeilen in 14 Abschnitten („Angebot des Monats", „Damen & Herren-Mode",
  „Schuhe" …) mit den Markenlogos, dazu die `list-teaser` von momox fashion und ROECKL.
- **Angebotsdetail ABOUT YOU:** Motiv, Angebotstext, Kampagnen-Banner, Markenwand und die drei FAQ.
- **Werbemittel:** Skyscraper (CEWE, G-STAR), Sidenav-Teaser.
- **Karte:** Ausschnitt Berlin-Mitte aus OpenStreetMap (`src/assets/bildnachweise.json`). Angebote bis
  1,6 km Entfernung liegen als Pins darauf. Die Pin-Positionen sind aus der Entfernung abgeleitet, nicht
  aus Adressen; nur Cirque du Soleil steht am Potsdamer Platz.

Übrige Kategorien zeigen die Angebote der Startseite, die zu ihnen gehören. Rabatt-Schreibweise im Discount-Badge: `-15%`, `bis -46%` (im Portal
„< 46%"), `ab -20%` (im Portal „> 20%").

## Seiten

| Route | Seite | Aufbau aus `@cb/ui` |
|---|---|---|
| `/login` | Login | Zweigeteilt: links auf dem CI-Bühnenbild `CompanyLogo`, Willkommen, `LoginForm`, Passwort vergessen und Registrierung; rechts auf heller Fläche Vorteilskommunikation (`TrustBar`) und Markenwand. Am Desktop passt alles in einen Viewport (ab 1280×720); unter 760 px stehen die Hälften untereinander |
| `/` | Startseite | `SectionHeader`, `BannerGrid` 2-spaltig mit `FullsizeBanner`, `PremiumBanner` (Special), `BannerGrid` 3-spaltig mit `BigsizeBanner`, `Sidenav` (Kartenvorschau, Neu, Specials, Top 5), `Skyscraper` |
| `/angebote`, `/angebote/:kategorie`, `?q=` | Kategorie und Suche (Listenansicht) | `SectionHeader` (Kicker, Zähler), `FilterBar` (Rabatt, Entfernung, Sortierung), Abschnitte mit Listenzeilen, `ListTeaser`, `Sidenav`, `Skyscraper` |
| `/angebot/:id` | Angebotsdetail | `BackLink`, `SectionHeader`, Motiv, `Tabs` (Angebot · Über die Marke · Bedingungen) mit `DiscountBadge`, `DetailKampagnenBanner`, `Accordion`, `Alert`; `Sidenav` (Kaufoptionen, Hinweis, Merkliste, Bewertung) |
| `/welt/:id` | Produktwelt | Experiences (Tickets, Freizeit), mystay+ (Reisen), Cars (Auto) als Listenansicht |
| `/special/adventskalender` | Special | Angebote des Adventskalender-Specials |
| `/karte` | Karte | Pins, Cluster, Vorschau, Standortliste |
| `/merkliste` | Merkliste | Gemerkte Angebote als Liste |
| `/info/hilfe` | Hilfe & FAQ | Kontakt, Impressum und Datenschutz verlinkt der Footer auf corporate-benefits.de |

### Navigation

Eine Navigation für alle Größen: die **Gruppen-Navigation** (`group-navigation`, Regelwerk §4.11d,
`layout/PortalNavigation.tsx`). Sie ersetzt seit 0.5.0 `navigation/desktop` und `navigation/mobile`.

- **Zeile 1:** cb-Logo (Fokus `cb`, das Portal gehört corporate benefits selbst), Suche, Merkliste,
  Hilfe & Kontakt, Profil mit Namen.
- **Zeile 2:** die 12 Kategorien, dahinter durch einen Trenner abgesetzt die **Produktwelten**
  cb-experience, cb-mystay+ und cb-cars. In einer Produktwelt steht links ihr Lock-up, die Navigation
  zeigt ihre Kategorien, und das Vorteilsportal steht bei den Produkten.
- **Kategorie-Zeile:** Die Textnavigation der Bibliothek (Zeile 2) ist in jeder Breite ausgeblendet.
  Unter der Kopfzeile steht immer eine eigene Zeile (`layout/CategoryBar.tsx`): Knopf „Alle Kategorien", Trenner, je
  Kategorie ein Chip, dahinter die Produktwelten. Die Chip-Reihe läuft rechts aus dem Bildschirm und lässt sich wischen.
  Der Knopf öffnet ein Mega-Menü über die Content-Breite: links alle Kategorien untereinander, rechts die gewählte
  Kategorie mit Unterkategorien, vier `kat-nav-banner` und den Logos beliebter Marken, unten die Produkte mit ihren
  Original-Logos. Unterkategorien: Mode nutzt die Abschnitte der Liste aus dem Portal; für die übrigen Kategorien sind
  sie ein Vorschlag (`subcategoryProposals` in `data/categories.ts`) und führen auf die Kategorieseite.
- **Schrift und Produkte:** Navigationspunkte und Chips stehen in Montserrat. Die Produkte erscheinen als cb-Signet mit
  Appendix in Versalien und Markenfarbe (EXPERIENCES, MYSTAY+, CARS; `components/ProductMark.tsx`).
- **Nutzer-Dropdown** (`layout/UserMenu.tsx`): Der Profil-Knopf öffnet beim Überfahren, per Klick oder Tastatur ein
  Overlay mit Persönliche Daten, Benachrichtigungen (je ein Dialog), dem QR-Code des Portals für die App und Abmelden.
  Eine eigene Profilseite gibt es nicht.
- **Chip-Reihe:** Auf Touch-Geräten wird gewischt; mit Maus erscheinen Pfeil-Knöpfe, sobald die Reihe nicht passt.
- **Andocken:** Kopfzeile und Kategorie-Zeile bleiben beim Scrollen oben stehen.
- **Kein Menü-Knopf:** Der Burger der Bibliothek ist ausgeblendet. Merkliste, Hilfe & Kontakt und Profil bleiben in jeder
  Breite in der Kopfzeile (unter 1000 px als eigene Icon-Buttons).
- „Regionales" ist keine Kategorie mehr (höchstens 12 Punkte). Dafür gibt es den Filter „Entfernung"
  und die Karte.

## Stack

Vite 6 · React 18 · TypeScript (strict) · Tailwind CSS 3 mit dem Preset von `@cb/ui` · React Router 6
· Vitest, Testing Library und jest-axe.

```
src/
  pages/        eine Datei pro Seite
  layout/       Portalrahmen: Gruppen-Navigation, Seitenraster (PageLayout), Footer
  components/   Zusammensetzungen aus @cb/ui (Angebotskarten, Listenzeilen, Sidenav-Konfigurationen, Karte, Dialoge)
  data/         Angebote (Startseite, Mode-Liste), Kategorien, Portal-Texte
  state/        Anmeldung, Merkliste/Codes/Bewertungen, Toasts, Dialoge
  lib/          Routen, Filter und Sortierung, Karten-Cluster, Formatierung
  assets/       Banner, Logos und Werbemittel aus dem Portal, Karte Berlin-Mitte
```

## Regeln für den Code

- Oberflächen entstehen nur aus `@cb/ui`-Komponenten und Token-Utilities mit Figma-Namen
  (`bg-bg-surface`, `gap-space-24`, `rounded-24`, `cdx-type-heading-h2`). Keine Hex-Werte, keine
  eigenen Schatten oder Schriftgrößen.
- Jede Seite nutzt `PageLayout` (Seitencontainer max. 1400 statt 1280 der Bibliothek, Content fluid, Sidenav 340, Abstand 24).
  Mit Skyscraper ist das Raster ab 1440 dreispaltig. Unter 1100 fällt die Sidenav unter den Content;
  auf der Angebotsdetailseite steht sie dann direkt unter dem Motiv, damit „Angebot nutzen" oben bleibt.
- **Fullsize- und Bigsize-Banner werden nie gemischt.** Die Startseite zeigt erst das Fullsize-Raster,
  dann den `premium-banner` als Trenner, dann das Bigsize-Raster (`BannerGrid`). „Das könnte Ihnen auch
  gefallen" zeigt nur Angebote im Format des Angebots. Kategorien, Suche und Merkliste nutzen die
  Listenansicht.
- **Banner einer Reihe sind gleich hoch**, ihre CTAs stehen auf einer Linie (`cb-banner-cell`/`cb-banner-card` in
  `styles.css`). Der Offer-Special-Reiter ragt 29 px über die Karte; eine Karte ohne Reiter hält diesen Platz frei,
  wenn eine andere Karte derselben Reihe einen trägt.
- Die Banner beschneiden Bilder nie: Die Motive liegen im Seitenverhältnis des Slots vor (Fullsize
  318 : 151, Bigsize 196 : 151, Premium 358 : 272).
- Für diese Stellen gibt es in `@cb/ui` noch keine Komponente. Sie sind aus Tokens und
  `@cb/ui`-Bausteinen gebaut und Kandidaten für die Bibliothek:
  - **Kategorie-Zeile mit Mega-Menü** (`layout/CategoryBar.tsx`)
  - **Listenzeile eines Angebots** mit Abschnittstiteln (`components/OfferList.tsx`). `OfferRow` der
    Bibliothek ist die Fahrzeugzeile des Mitarbeiterautohauses (Foto, Preis) und passt nicht.
  - **Kartenpins und Kartenfläche** (`components/map/`) und der **Leerzustand** (`components/EmptyState.tsx`)
- Der Dark Mode von `@cb/ui` ist laut Regelwerk ein Platzhalter. Beim Build wird der Selektor von
  `[data-theme="dark"]` auf `[data-cdx-theme="dark"]` umbenannt (`vite.config.ts`). Sonst würde das
  Portal in Umgebungen, die `data-theme` selbst setzen, ungefragt dunkel.
- Die Schriften sind selbst gehostet (`src/fonts.ts`, @fontsource). Damit gibt es beim Seitenaufruf
  keinen Aufruf des Google-CDN, und der Google-Fonts-Import der Bibliothek wird beim Build entfernt.

## Abweichungen in @cb/ui 0.5.0

Beim Umstieg auf 0.5.0 aufgefallen und im Portal überbrückt:

| Befund | Wirkung | Überbrückung |
|---|---|---|
| `PageLayout` legt die Sidenav in ein `aside`, `Sidenav` ist selbst ein `aside` | axe: `landmark-complementary-is-top-level` (verschachteltes Landmark) | `role="region"` an der `Sidenav` |
| `GroupNavigation`: Zeile 2 fasst 12 Kategorien und drei Produkte erst ab etwa 1290 px, darunter nur Burger-Menü; kein Slot für Meta-Buttons unter 1000 px | Kategorien, Produkte und Meta-Funktionen verschwinden im Menü | eigene Kategorie-Zeile, Menü-Knopf per CSS ausgeblendet, Meta-Buttons in die mobile Kopfzeile eingehängt (`layout/PortalNavigation.tsx`) |
| `FullsizeBanner`/`BigsizeBanner`: Karte auf 353 bzw. 227 px begrenzt, füllt die Rasterzeile nicht, Lesezeichen nur als Glass-Knopf auf dem Bild | Lücken in breiten Spalten, ungleiche Höhen, kein Merken-Knopf neben dem CTA | `cb-banner-cell`/`cb-banner-card` in `styles.css`, eigener Icon-Button (`components/OfferCards.tsx`) |
| `Sidenav` hat ab 1000 px fest 340 px Breite | Unter 1100 px, wenn sie unter den Content fällt, bleibt sie schmal | Breitenklassen an der `Sidenav` |
| `BigsizeBanner` `layout="mobile"`: CTA passt unter 360 px nicht neben das Bild | horizontaler Überlauf bei 320 px | unter 360 px gestapeltes Layout (`components/OfferCards.tsx`) |
| `Tabs`: Leiste läuft bei 320 px über | horizontaler Überlauf | `overflow-x-auto` an der `TabsList` |
| `ToastVariant` wird nicht über den Index exportiert | Typ muss aus `ToastProps` abgeleitet werden | `src/state/toast.tsx` |

## Entwicklung

```bash
npm ci               # Abhängigkeiten (inkl. @cb/ui aus vendor/)
npm run dev          # Dev-Server auf :5173
npm test             # Vitest + Testing Library + jest-axe
npm run typecheck
npm run lint
npm run build        # statischer Build nach dist/ (Hash-Routing, läuft auf jedem Static Host)
npm run build:preview  # Live-Preview als eine HTML-Datei: dist-preview/vorteilsportal.html
```

### @cb/ui einbinden und aktualisieren

`cdx-library` ist privat und nicht in einer Registry veröffentlicht. Deshalb liegt der gepackte Stand
als Tarball in `vendor/` (`"@cb/ui": "file:vendor/cb-ui-<version>.tgz"`). So baut die CI ohne
Zugangsdaten. Zum Aktualisieren:

```bash
npm run update:cb-ui -- ../cdx-library    # lokaler Checkout
# oder ohne Checkout (flacher Klon, Token mit Lesezugriff auf ursschary/cdx-library):
CDX_LIBRARY_TOKEN=… npm run update:cb-ui
```

Das Skript baut die Bibliothek, packt sie nach `vendor/`, stellt `package.json` um und installiert neu.
Danach die Workarounds oben prüfen.

Eingebundener Stand: `@cb/ui` 0.7.1 aus `ursschary/cdx-library@7c0011e` (09.12.2026).

### Live-Preview

`npm run build:preview` baut mit `--mode artifact` (`.env.artifact`): Der Router läuft im Speicher,
alles liegt in einer Datei (klassisches Script, Bilder und Schriften als data:-URIs) und es gibt keine
externen Aufrufe. Die Datei lässt sich als Claude-Artifact veröffentlichen oder direkt öffnen.

## Abgleich mit dem Designsystem (CDX)

Der Austausch mit `cdx-library` läuft in beide Richtungen automatisch, Entscheidungen bleiben beim
Review in CDX. Ablauf und Einrichtung: [`docs/beitraege.md` in cdx-library](https://github.com/ursschary/cdx-library/blob/main/docs/beitraege.md).

**CDX → Vorteilsportal.** Der Workflow **CDX-Sync** (`.github/workflows/cdx-sync.yml`) läuft bei jedem
CDX-Release, wöchentlich und auf Zuruf. Er bindet den neuen Stand über `npm run update:cb-ui` ein und
öffnet einen Pull Request. Der eingebundene Stand steht in `vendor/cb-ui.stand.json`;
`node scripts/update-cb-ui.mjs --check` prüft ihn (Workflow **CDX-Check** in jedem PR).

**Vorteilsportal → CDX.** Eine Überbrückung, die eigentlich in die Bibliothek gehört, wird als Block markiert:

```css
/* cdx-vorschlag: fullsize-banner-innenabstand
   Titel: FullsizeBanner – Textblock mit 16 px Innenabstand
   Komponente: FullsizeBanner
   Figma: fullsize-banner 415:5281
   Grund: … */
.cb-fullsize-fix .rounded-32 > .pt-space-20 { … }
/* /cdx-vorschlag */
```

Beim Push auf den Standard-Branch reicht der Workflow **CDX-Vorschläge einreichen** jeden neuen Block
als Pull Request in `cdx-library` ein (Label `vorschlag`, `von:vorteilsportal`) und schreibt die
PR-Nummer in den Marker zurück. Welche Dateien nach Blöcken durchsucht werden, steht in
`scripts/cdx-vorschlag.json`. Lokal: `node scripts/cdx-vorschlag.mjs` (Status),
`--einreichen --dry-run` (Vorschau).

**Entscheidung aus CDX.** Wird der Vorschlag dort angenommen, entsteht hier ein Issue; der nächste
CDX-Sync-PR entfernt den Block. Wird er abgelehnt, öffnet der Workflow **CDX-Entscheidung** einen PR,
der den Block mit der Begründung aus dem Review entfernt. Soll die Abweichung trotzdem bleiben, wird
dieser PR geschlossen und der Block ohne Marker als lokale Entscheidung dokumentiert.
`node scripts/cdx-vorschlag.mjs --check` meldet abgelehnte Blöcke, die noch im Code stehen.

Benötigt wird in diesem Repo das Secret `CDX_SYNC_TOKEN` (Token mit Zugriff auf Inhalte, Pull Requests
und Issues in `cdx-library` und hier).
