# cb-Vorteilsportal

Neubau des corporate benefits Vorteilsportals auf Basis des CDX-Designsystems
[`@cb/ui`](https://github.com/ursschary/cdx-library). Vorlage sind die Frames auf der Figma-Seite
**CDX-Token · ↳ 📂 Pages** (Sections „cb-Vorteilsportal" und „cb-App"). Das Portal ist eine responsive
Website: Ab 1024 px gilt `navigation/desktop`, darunter die mobile Website mit `navigation/mobile`
(Suchpille und Kategorie-Zeile). Eine App-Ansicht mit Tab-Bar gibt es nicht. Die App-Frames liefern nur
Inhalte und Zustände, etwa für Karte, Login und Plattformsuche.

> Prototyp mit Demo-Inhalten. Die Anmeldung akzeptiert jede E-Mail-Adresse und jedes Passwort, und es
> wird nichts übertragen. Merkliste, Codes und Bewertungen bleiben im Browser (localStorage).

## Seiten

| Route | Seite | Figma-Vorlage | Aufgabe |
|---|---|---|---|
| `/login` | Login | „Login \| Vorteilsportal", „Login1.00–1.02" (App) | Zugang zum geschlossenen Portal: Anmeldung, Passwort vergessen, Registrierung, Markenwand |
| `/portal` | Plattformsuche | „Platformsuche", „…_Suche1/2", „…_FAQ" (App) | Eigenes Vorteilsportal über Namen oder Adresse finden |
| `/` | Startseite | „Vorteilsportal \| Startseite · Desktop 1440", „APP_Startseite" | Einstieg: Extra Vorteile, Premium Deal, Angebote, Sidebar (Karte, Neu, Specials, Top 5) |
| `/angebote`, `/angebote/:kategorie`, `?q=` | Angebote | „APP_Angebot_Alle", Raster der Startseite | Alle Angebote, Kategorien, Suche, Sortierung, „Angebote in diesem Monat" |
| `/angebot/:id` | Angebotsdetail | Detail-Sheet in „APP_Karte_Angebote", Sidebar-Konfiguration „Angebotsdetail" | Angebot verstehen und nutzen: Vorteilscodes, Hinweise, FAQ, Standort |
| `/karte` | Karte | „APP_Karte_Angebote" (4 Zustände) | Angebote in der Nähe: Pins, Cluster, Vorschau, Filialliste |
| `/merkliste` | Merkliste | Header-Button „Merkliste" | Gemerkte Angebote |
| `/profil` | Profil | Header-Button „Profil" | Konto, Benachrichtigungen, Portal wechseln, Abmelden |
| `/info/:slug` | Service/Recht | Footer-Links | Hilfe & FAQ mit Inhalt, übrige Seiten als Platzhalter |

Hilfe & FAQ und Feedback öffnen sich als Dialog aus dem Header oder dem Footer: am Desktop als
`Modal`, mobil als `DragSheet`.

### Navigation

- **Desktop (ab 1024 px):** `navigation/desktop` mit Unternehmens-Pill, Suche, Kategorien und den
  Meta-Buttons Merkliste, Hilfe & FAQ, Feedback und Profil.
- **Mobil (unter 1024 px):** `navigation/mobile` (Produkt Vorteilsportal, Logo-Fokus CB, Suche Pill):
  cb-Signet, Unternehmens-Pill, Merkliste und Profil, darunter die Suchpille und eine horizontal
  scrollende Kategorie-Zeile („Alle Angebote" und 13 Kategorien) nach dem Figma-Live-Stand vom 29.09.2026.
  Level-1-Seiten sind die Startseite und die Ziele der Kategorie-Zeile. Alle anderen Seiten (Detail,
  Karte, Merkliste, Profil, Info) zeigen den Zurück-Button.
- Die Karte erreicht man über die Kartenvorschau der Sidebar, die mobil am Ende der Startseite steht,
  und über den Footer („Angebote in der Nähe"). Der Footer steht auf allen Größen.

## Stack

Vite 6 · React 18 · TypeScript (strict) · Tailwind CSS 3 mit dem Preset von `@cb/ui` · React Router 6
· Vitest, Testing Library und jest-axe.

```
src/
  pages/        eine Datei pro Seite
  layout/       Portalrahmen: NavigationDesktop, NavigationMobile mit Kategorie-Zeile, Footer, Seitenraster
  components/   Zusammensetzungen aus @cb/ui (Angebotskarten, Sidebar-Konfigurationen, Karte, Dialoge)
  data/         Angebote, Kategorien, Portal-Texte (Demo-Inhalte)
  state/        Anmeldung, Merkliste/Codes/Bewertungen, Toasts, Dialoge
  lib/          Routen, Filter und Sortierung, Karten-Cluster, Formatierung
  assets/       Motive aus dem Figma-File und den @cb/ui-Beispielbildern, Kartenmotiv
```

## Regeln für den Code

- Oberflächen entstehen nur aus `@cb/ui`-Komponenten und Token-Utilities mit Figma-Namen
  (`bg-bg-surface`, `gap-space-24`, `rounded-24`, `cdx-type-heading-h2`). Keine Hex-Werte, keine
  eigenen Schatten oder Schriftgrößen.
- **Fullsize- und Bigsize-Banner werden nie gemischt.** Jede Angebotsliste folgt dem Aufbau der
  Startseite: Fullsize-Raster, dann `premium-banner` als Trenner, dann Bigsize-Raster (`OfferResults` in
  `components/OfferCards.tsx`). Das gilt für Kategorien, Suche, Specials und die Merkliste. Auf der
  Merkliste trennt der Premium Deal die Formate auch dann, wenn er selbst nicht gemerkt ist. „Das könnte
  Ihnen auch gefallen" zeigt nur Angebote im Format des Angebots.
- Die Bilder einer Reihe stehen auf einer Linie. Eine Karte ohne Offer-Special-Reiter reserviert dessen
  sichtbare Höhe (29 px), wenn eine andere Karte derselben Reihe einen Reiter trägt. Die Banner
  beschneiden Bilder nie. Deshalb liegen die Motive im Seitenverhältnis des Slots vor: Fullsize
  318 : 151, Bigsize 196 : 151.
- Für drei Stellen gibt es in `@cb/ui` noch keine Komponente, obwohl Figma sie zeigt. Sie sind aus
  Tokens und `@cb/ui`-Bausteinen gebaut und Kandidaten für die Bibliothek: die **Kategorie-Zeile unter
  `navigation/mobile`** (`layout/MobileHeader.tsx`), die **Kartenpins und die Kartenfläche**
  (`components/map/`) und der **Leerzustand** (`components/EmptyState.tsx`).
- Der Dark Mode von `@cb/ui` ist laut Regelwerk ein Platzhalter. Beim Build wird der Selektor von
  `[data-theme="dark"]` auf `[data-cdx-theme="dark"]` umbenannt (`vite.config.ts`). Sonst würde das
  Portal in Umgebungen, die `data-theme` selbst setzen, ungefragt dunkel.
- Die Schriften sind selbst gehostet (`src/fonts.ts`, @fontsource). Damit gibt es beim Seitenaufruf
  keinen Aufruf des Google-CDN, und der Google-Fonts-Import der Bibliothek wird beim Build entfernt.

## Abweichungen in @cb/ui 0.4.0

Beim Nachbau aufgefallen, im Portal überbrückt und für die Bibliothek zu korrigieren. Überbrückungen, die als
`cdx-vorschlag` markiert sind, gehen automatisch als PR nach `cdx-library` (siehe unten):

| Befund | Wirkung | Überbrückung |
|---|---|---|
| `FullsizeBanner`: Textblock ohne Innenabstand, in Figma (415:5281) sind es 16 px seitlich und unten | Text stößt an den Kartenrand | CSS in `src/styles.css`, als `cdx-vorschlag` markiert |
| `NavigationDesktop`: Content-Container liegt im Stapel über dem Eck-Tab | Merkliste, Hilfe und Feedback im Header teils nicht klickbar | `z-index` in `src/styles.css`, als `cdx-vorschlag` markiert |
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

Eingebundener Stand: `@cb/ui` 0.7.0 aus `ursschary/cdx-library@00970d3` (09.12.2026).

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
