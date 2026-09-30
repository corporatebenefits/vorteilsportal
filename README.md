# cb-Vorteilsportal

Neubau des corporate benefits Vorteilsportals auf Basis des CDX-Designsystems
[`@cb/ui`](https://github.com/ursschary/cdx-library). Vorlage sind die Frames auf der Figma-Seite
**CDX-Token · ↳ 📂 Pages** (Sections „cb-Vorteilsportal" und „cb-App"). Ein Layout reicht für alles:
Ab 1024 px gelten die Desktop-Frames, darunter die Frames der App.

> Prototyp mit Demo-Inhalten. Die Anmeldung akzeptiert jede E-Mail-Adresse und jedes Passwort, und es
> wird nichts übertragen. Merkliste, Codes und Bewertungen bleiben im Browser (localStorage).

## Seiten

| Route | Seite | Figma-Vorlage | Aufgabe |
|---|---|---|---|
| `/login` | Login | „Login \| Vorteilsportal", „Login1.00–1.02" (App) | Zugang zum geschlossenen Portal: Anmeldung, Passwort vergessen, Registrierung, Markenwand |
| `/portal` | Plattformsuche | „Platformsuche", „…_Suche1/2", „…_FAQ" (App) | Eigenes Vorteilsportal über Namen oder Adresse finden |
| `/` | Startseite | „Vorteilsportal \| Startseite · Desktop 1440", „APP_Startseite" | Einstieg: Extra Vorteile, Premium Deal, Angebote, Sidebar (Karte, Neu, Specials, Top 5) |
| `/angebote`, `/angebote/:kategorie`, `?q=` | Angebote | „APP_Angebot_Alle" | Alle Angebote, Kategorien, Suche, Sortierung, „Angebote in diesem Monat" |
| `/angebot/:id` | Angebotsdetail | Detail-Sheet in „APP_Karte_Angebote", Sidebar-Konfiguration „Angebotsdetail" | Angebot verstehen und nutzen: Vorteilscodes, Hinweise, FAQ, Standort |
| `/karte` | Karte | „APP_Karte_Angebote" (4 Zustände) | Angebote in der Nähe: Pins, Cluster, Vorschau, Liste |
| `/merkliste` | Merkliste | Tab „Merkliste" (App) | Gemerkte Angebote |
| `/profil` | Profil | Header-Button „Profil" | Konto, Benachrichtigungen, Portal wechseln, Abmelden |
| `/info/:slug` | Service/Recht | Footer-Links | Hilfe & FAQ mit Inhalt, übrige Seiten als Platzhalter |

Hilfe & FAQ und Feedback öffnen sich als Dialog aus dem Header: am Desktop als `Modal`, mobil als
`DragSheet`.

## Stack

Vite 6 · React 18 · TypeScript (strict) · Tailwind CSS 3 mit dem Preset von `@cb/ui` · React Router 6
· Vitest, Testing Library und jest-axe.

```
src/
  pages/        eine Datei pro Seite
  layout/       Portalrahmen: NavigationDesktop/-Mobile, Tab-Bar, Footer, Seitenraster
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
- Für drei Stellen gibt es in `@cb/ui` noch keine Komponente, obwohl Figma sie zeigt. Sie sind aus
  Tokens gebaut und Kandidaten für die Bibliothek: die **Tab-Bar der App** (`layout/TabBar.tsx`), die
  **Kartenpins und die Kartenfläche** (`components/map/`) und der **Leerzustand**
  (`components/EmptyState.tsx`).
- Der Dark Mode von `@cb/ui` ist laut Regelwerk ein Platzhalter. Beim Build wird der Selektor von
  `[data-theme="dark"]` auf `[data-cdx-theme="dark"]` umbenannt (`vite.config.ts`). Sonst würde das
  Portal in Umgebungen, die `data-theme` selbst setzen, ungefragt dunkel.
- Die Schriften sind selbst gehostet (`src/fonts.ts`, @fontsource). Damit gibt es beim Seitenaufruf
  keinen Aufruf des Google-CDN, und der Google-Fonts-Import der Bibliothek wird beim Build entfernt.

## Abweichungen in @cb/ui 0.4.0

Beim Nachbau aufgefallen, im Portal überbrückt und für die Bibliothek zu korrigieren:

| Befund | Wirkung | Überbrückung |
|---|---|---|
| `FullsizeBanner`: Textblock ohne Innenabstand, in Figma (415:5281) sind es 16 px seitlich und unten | Text stößt an den Kartenrand | CSS in `src/styles.css` |
| `NavigationDesktop`: Content-Container liegt im Stapel über dem Eck-Tab | Merkliste, Hilfe und Feedback im Header teils nicht klickbar | `z-index` in `src/styles.css` |
| `LoginForm`: E-Mail-Feld `type="email"` mit `autocomplete="username"` | axe: `autocomplete-valid` | offen |
| `Select`: Trigger als `button` mit `role="combobox"` (Radix) | axe: `aria-allowed-role`, `aria-required-children` | offen |
| `ToastVariant` wird nicht über den Index exportiert | Typ muss aus `ToastProps` abgeleitet werden | `src/state/toast.tsx` |
| Tab-Bar-Regel §4.11: aktives Label in Beau Blue 300, laut Token „nicht für Text", 4,4:1 auf `bg/header` | Kontrast unter 4,5:1 | aktiv `brand/beau-blue/200` (7,7:1) |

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

Eingebundener Stand: `@cb/ui` 0.4.0 aus `ursschary/cdx-library@0f9d72c` (17.09.2026).

### Live-Preview

`npm run build:preview` baut mit `--mode artifact` (`.env.artifact`): Der Router läuft im Speicher,
alles liegt in einer Datei (klassisches Script, Bilder und Schriften als data:-URIs) und es gibt keine
externen Aufrufe. Die Datei lässt sich als Claude-Artifact veröffentlichen oder direkt öffnen.
