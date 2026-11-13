# cb-Vorteilsportal

Neubau des corporate benefits Vorteilsportals auf Basis des CDX-Designsystems
[`@cb/ui`](https://github.com/ursschary/cdx-library). Vorlage für Inhalt und Umfang ist das laufende
Portal (Firmenkundenplattform, Stand 13.11.2026): Login, Startseite, Kategorieseite in der Listenansicht
und Angebotsdetailseite. Aufbau, Komponenten und Regeln kommen aus CDX. Das Portal ist eine responsive
Website: Ab 1024 px gilt `navigation/desktop`, darunter die mobile Website mit `navigation/mobile`
(Suchpille und Kategorie-Zeile).

> Die Anmeldung akzeptiert jede E-Mail-Adresse und jedes Passwort, und es wird nichts übertragen.
> Vorteilscodes sind Beispielcodes. Merkliste, Codes und Bewertungen bleiben im Browser (localStorage).

## Inhalte

Angebote, Banner, Logos, Texte, Rabatte und Entfernungen sind aus dem Portal übernommen
(`src/data/offers.ts`, `src/data/mode.ts`, `src/assets/`):

- **Startseite:** 16 Fullsize- und 27 Bigsize-Banner in der Reihenfolge des Portals, das Special
  „Adventskalender", die Sidebar-Listen „Neue Angebote" und „Top 5".
- **Kategorie Mode:** 128 Listenzeilen in 14 Abschnitten („Angebot des Monats", „Damen & Herren-Mode",
  „Schuhe" …) mit den Markenlogos, dazu die `list-teaser` von momox fashion und ROECKL.
- **Angebotsdetail ABOUT YOU:** Motiv, Angebotstext, Kampagnen-Banner, Markenwand und die drei FAQ.
- **Werbemittel:** Skyscraper (CEWE, G-STAR), Sidebar-Teaser, Footer-Banner (App, Teilen).
- **Karte:** Ausschnitt Berlin-Mitte aus OpenStreetMap (`src/assets/bildnachweise.json`). Angebote bis
  1,6 km Entfernung liegen als Pins darauf. Die Pin-Positionen sind aus der Entfernung abgeleitet, nicht
  aus Adressen; nur Cirque du Soleil steht am Potsdamer Platz.

Übrige Kategorien zeigen die Angebote der Startseite, die zu ihnen gehören. „Regionales" zeigt alle
Angebote im Umkreis von 10 km. Rabatt-Schreibweise im Discount-Badge: `-15%`, `bis -46%` (im Portal
„< 46%"), `ab -20%` (im Portal „> 20%").

## Seiten

| Route | Seite | Aufbau |
|---|---|---|
| `/login` | Login | `LoginForm`, Passwort vergessen, Registrierung, Markenwand |
| `/` | Startseite | `fullsize-banner` 2-spaltig, Special, `bigsize-banner` 3-spaltig, `sidebar` (Kartenvorschau, Neu, Specials, Top 5), `skyscraper` |
| `/angebote`, `/angebote/:kategorie`, `?q=` | Kategorie und Suche (Listenansicht) | Kategorie-Chips, Sortierung, Abschnitte mit Listenzeilen, `list-teaser`, `sidebar`, `skyscraper` |
| `/angebot/:id` | Angebotsdetail | Motiv, Logo mit `discount-badge`, Text, `detailseite-kampagnen-banner`, Markenwand, FAQ (`accordion`), `alert`, `sidebar` (Kaufoptionen, Hinweis, Merkliste, Bewertung) |
| `/welt/:id` | Produktwelt | cb-experience (Tickets, Freizeit), cb-mystay+ (Reisen), cb-cars (Auto) als Listenansicht |
| `/special/adventskalender` | Special | Angebote des Adventskalender-Specials |
| `/karte` | Karte | Pins, Cluster, Vorschau, Standortliste |
| `/merkliste` | Merkliste | Gemerkte Angebote als Liste |
| `/profil` | Profil | Konto, Benachrichtigungen, Abmelden |
| `/info/hilfe` | Hilfe & FAQ | Kontakt, Impressum und Datenschutz verlinkt der Footer auf corporate-benefits.de |

### Navigation

- **Produktwelten-Leiste** (alle Größen, über der Hauptnavigation): Vorteilsportal · cb-experience ·
  cb-mystay+ · cb-cars. Mobil scrollt sie horizontal.
- **Desktop (ab 1024 px):** `navigation/desktop` (Produkt=Vorteilsportal, Logo-Fokus=CB) mit cb-Logo,
  Suche, 13 Kategorien und den Meta-Buttons Merkliste, Hilfe & FAQ und Feedback. Das Portal gehört
  corporate benefits selbst, deshalb steht im Slot des zweiten Logos die angemeldete Person (Glass-Button
  zum Profil). Unter 1280 px rücken die Kategorien enger zusammen.
- **Mobil (unter 1024 px):** `navigation/mobile` (Logo-Fokus CB, Suche Pill): cb-Signet, Merkliste und
  Profil, darunter die Suchpille und die horizontal scrollende Kategorie-Zeile. Level-1-Seiten sind die
  Startseite, die Kategorien und die Produktwelten. Alle anderen Seiten zeigen den Zurück-Button.

## Stack

Vite 6 · React 18 · TypeScript (strict) · Tailwind CSS 3 mit dem Preset von `@cb/ui` · React Router 6
· Vitest, Testing Library und jest-axe.

```
src/
  pages/        eine Datei pro Seite
  layout/       Portalrahmen: Produktwelten-Leiste, NavigationDesktop, NavigationMobile mit Kategorie-Zeile, Footer, Seitenraster
  components/   Zusammensetzungen aus @cb/ui (Angebotskarten, Listenzeilen, Sidebar-Konfigurationen, Karte, Dialoge)
  data/         Angebote (Startseite, Mode-Liste), Kategorien, Portal-Texte
  state/        Anmeldung, Merkliste/Codes/Bewertungen, Toasts, Dialoge
  lib/          Routen, Filter und Sortierung, Karten-Cluster, Formatierung
  assets/       Banner, Logos und Werbemittel aus dem Portal, Karte Berlin-Mitte
```

## Regeln für den Code

- Oberflächen entstehen nur aus `@cb/ui`-Komponenten und Token-Utilities mit Figma-Namen
  (`bg-bg-surface`, `gap-space-24`, `rounded-24`, `cdx-type-heading-h2`). Keine Hex-Werte, keine
  eigenen Schatten oder Schriftgrößen.
- **Fullsize- und Bigsize-Banner werden nie gemischt.** Die Startseite zeigt erst das Fullsize-Raster,
  dann das Special als Trenner, dann das Bigsize-Raster. „Das könnte Ihnen auch gefallen" zeigt nur
  Angebote im Format des Angebots. Kategorien, Suche und Merkliste nutzen die Listenansicht.
- Die Bilder einer Reihe stehen auf einer Linie. Eine Karte ohne Offer-Special-Reiter reserviert dessen
  sichtbare Höhe (29 px), wenn eine andere Karte derselben Reihe einen Reiter trägt. Die Banner
  beschneiden Bilder nie: Die Motive liegen im Seitenverhältnis des Slots vor (Fullsize 318 : 151,
  Bigsize 196 : 151).
- Das Raster ist das der Figma-Startseite: Rand 170 · Content 736 · Gap 24 · Sidebar 340. Der
  `skyscraper` passt dort nicht neben die Sidebar und erscheint erst ab 1680 px Viewport rechts neben
  dem Raster.
- Für diese Stellen gibt es in `@cb/ui` noch keine Komponente. Sie sind aus Tokens und
  `@cb/ui`-Bausteinen gebaut und Kandidaten für die Bibliothek:
  - **Produktwelten-Leiste** (`layout/ProductWorldBar.tsx`)
  - **Listenzeile eines Angebots** mit Abschnittstiteln (`components/OfferList.tsx`)
  - **Special-Teaser** zwischen den Bannerformaten (`components/SpecialTeaser.tsx`)
  - **Kategorie-Zeile unter `navigation/mobile`** (`layout/MobileHeader.tsx`)
  - **Kartenpins und Kartenfläche** (`components/map/`) und der **Leerzustand** (`components/EmptyState.tsx`)
- Der Dark Mode von `@cb/ui` ist laut Regelwerk ein Platzhalter. Beim Build wird der Selektor von
  `[data-theme="dark"]` auf `[data-cdx-theme="dark"]` umbenannt (`vite.config.ts`). Sonst würde das
  Portal in Umgebungen, die `data-theme` selbst setzen, ungefragt dunkel.
- Die Schriften sind selbst gehostet (`src/fonts.ts`, @fontsource). Damit gibt es beim Seitenaufruf
  keinen Aufruf des Google-CDN, und der Google-Fonts-Import der Bibliothek wird beim Build entfernt.

## Abweichungen in @cb/ui 0.4.1

Beim Nachbau aufgefallen und im Portal überbrückt. Die Vorschläge #19 (FullsizeBanner-Innenabstand) und
#20 (Eck-Tab-Stapel) sind in 0.4.1 umgesetzt, die Überbrückungen dafür sind entfernt.

| Befund | Wirkung | Überbrückung |
|---|---|---|
| `NavigationDesktop`: keine Produktwelten, kein Slot für die angemeldete Person | Produktwelten und Nutzername fehlen im Header | eigene Leiste über der Navigation; Nutzer-Button im `companyLogo`-Slot (`layout/DesktopHeader.tsx`) |
| `NavigationDesktop`: Kategorie-Zeile ist für 1100 px Content gebaut | 13 Kategorien laufen bei 1024 px über | engere Abstände unter 1280 px per Klasse am Header |
| `NavigationMobile`: ohne `companyLogo` erscheint der Platzhalter „your company" | Portale ohne Unternehmens-Logo zeigen einen Platzhalter | leeres Fragment als `companyLogo` (`layout/MobileHeader.tsx`) |
| `BigsizeBanner`/`FullsizeBanner`: Karte füllt die Rasterzeile nicht | CTAs einer Reihe stehen bei unterschiedlich langen Texten nicht auf einer Linie | offen |
| `LoginForm`: E-Mail-Feld `type="email"` mit `autocomplete="username"` | axe: `autocomplete-valid` | offen |
| `Select`: Trigger als `button` mit `role="combobox"` (Radix) | axe: `aria-allowed-role`, `aria-required-children` | offen |
| `ToastVariant` wird nicht über den Index exportiert | Typ muss aus `ToastProps` abgeleitet werden | `src/state/toast.tsx` |
| `NavigationMobile`: Kategorie-Zeile aus dem Figma-Live-Stand (29.09.2026) fehlt | keine Kategorien in der mobilen Navigation | aus `Chip` gebaut (`layout/MobileHeader.tsx`) |
| `HeaderIconButton` zeigt noch den älteren hellgrauen Stand. Figma (Live-Stand 29.09.2026) nutzt `icon-button-glass` mit Theme=Dark | Meta-Buttons weichen von Figma ab | `IconButton variant="glassDark" size="sm"` (`layout/HeaderActions.tsx`) |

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

Eingebundener Stand: `@cb/ui` 0.4.1 aus `ursschary/cdx-library@91abe18` (07.10.2026).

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
