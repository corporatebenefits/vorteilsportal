#!/usr/bin/env node
/**
 * Baut aus `dist-preview/` (vite build --mode artifact) eine einzelne HTML-Datei für die Live-Preview:
 * `<title>`, das gesamte CSS inline (inkl. Schriften als data:-URIs), `<div id="root">` und das
 * Bundle als klassisches Script. Bilder stecken ebenfalls als data:-URIs im Bundle. Die Datei
 * enthält bewusst kein <html>/<head>/<body> — der Viewer ergänzt das Gerüst selbst. Die
 * Zeichensatz-Angabe steht trotzdem ganz vorn: Direkt geöffnet (file://) würde der Browser sonst
 * windows-1252 annehmen und die UTF-8-Zeichen im Bundle falsch lesen.
 *
 * Ausgabe: dist-preview/vorteilsportal.html
 */
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist-preview');
const assets = join(dist, 'assets');

const files = readdirSync(assets);
const cssFile = files.find((name) => name.endsWith('.css'));
const jsFile = files.find((name) => name.endsWith('.js'));
if (!cssFile || !jsFile) throw new Error(`dist-preview/assets unvollständig: ${files.join(', ')}`);

const css = readFileSync(join(assets, cssFile), 'utf8')
  // Sicherheitsnetz: kein externer Schrift-Import (die Schriften sind selbst gehostet).
  .replace(/@import\s*(?:url\(\s*)?(["'])https:\/\/fonts\.googleapis\.com[^"']*\1\s*\)?\s*;/g, '')
  .replace(/<\/style/gi, '<\\/style');
const js = readFileSync(join(assets, jsFile), 'utf8').replace(/<\/script/gi, '<\\/script');

const html = `<meta charset="utf-8">
<title>cb-Vorteilsportal</title>
<meta name="description" content="Prototyp des corporate benefits Vorteilsportals auf Basis des CDX-Designsystems (@cb/ui)">
<style>
${css}
</style>
<div id="root"></div>
<script>
${js}
</script>
`;

const out = join(dist, 'vorteilsportal.html');
writeFileSync(out, html);
const mb = (statSync(out).size / 1024 / 1024).toFixed(2);
console.log(`Live-Preview: ${out} (${mb} MB)`);
