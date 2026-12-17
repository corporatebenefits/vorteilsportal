# Vorteilsportal – Test Environment

Eigenständige Version des Vorteilsportals als eine einzige HTML-Datei (`index.html`), ohne Server und ohne Build.

## Aufrufen

1. Auf GitHub im Branch `test-environment` die Datei `index.html` öffnen und über **Download raw file** herunterladen.
2. Die Datei per Doppelklick im Browser öffnen (Chrome, Edge, Safari oder Firefox).
3. Anmelden mit einer beliebigen E-Mail-Adresse und einem beliebigen Passwort (Demo-Login).

Optional kann der Branch über GitHub Pages veröffentlicht werden: Repository → Settings → Pages → Branch `test-environment`, Ordner `/ (root)`.
Achtung: Die Marken-, Banner- und Kampagnenbilder sind nur für die Vorschau freigegeben (Nutzungsrechte nicht geklärt).
Eine öffentliche Seite sollte daher nur nach Klärung der Rechte bzw. mit eingeschränktem Zugriff entstehen.

## Maze

`index.html` enthält das Maze-Snippet (Universal Snippet des Maze-Teams) ganz oben im `<head>`, inline, wie es die
Maze-Anleitung verlangt. Es lädt `https://snippet.maze.co/maze-universal-loader.js` asynchron, setzt keine Cookies
(nur den Session-Storage-Eintrag `maze-us`) und greift nur, wenn die Seite über eine echte Adresse aufgerufen wird.

Damit Maze die Seite erkennt:
1. Branch über GitHub Pages veröffentlichen (siehe oben) – oder auf einem anderen Webserver bereitstellen.
2. In Maze unter Team settings → Connected websites → Connect a website die Basis-URL (nur die Domain bzw. Root,
   keine Unterseite) eintragen und auf **Verify** klicken. Ohne Verifizierung laden keine Prompts.
3. Tests in einem einzigen Tab durchführen; die App nutzt Hash-Routing (`#/…`), alle Seiten liegen damit in derselben Datei.

Das Snippet steckt nur im Build `npm run build:testumgebung` (im Entwicklungsstand: `MAZE_API_KEY` in `package.json`),
nicht in `main` und nicht in der Live-Vorschau.

## Stand

Gebaut aus dem Entwicklungsstand `claude/determined-bell-t263jp` (Commit e205900).
Die Quellen liegen in diesem Entwicklungs-Branch; dieser Branch enthält nur das gebaute Ergebnis.
