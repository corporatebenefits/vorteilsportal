#!/usr/bin/env node
/**
 * Aktualisiert das eingebundene Designsystem @cb/ui aus ursschary/cdx-library.
 *
 *   node scripts/update-cb-ui.mjs [pfad-zur-cdx-library]
 *
 * Quelle, in dieser Reihenfolge:
 *   1. Pfad-Argument oder CDX_LIBRARY_DIR (lokaler Checkout, z. B. ../cdx-library)
 *   2. flacher Klon von GitHub (Ref aus CDX_REF, Standard main). Das Repo ist privat:
 *      CDX_LIBRARY_TOKEN mit Lesezugriff setzen.
 *
 * Ablauf: npm ci + npm run build in der Library, npm pack nach vendor/, package.json auf das neue
 * Tarball umstellen, npm install. Danach `npm run build` und die Seiten prüfen. Der eingebundene
 * Stand (Commit, Ref, Version, Datum) steht in vendor/cb-ui.stand.json.
 *
 *   node scripts/update-cb-ui.mjs --check
 *
 * prüft nur: ohne CDX_REF, ob der Tarball zum eingetragenen Commit passt (Version und Dateiname);
 * mit CDX_REF, ob dieser Stand in cdx-library neuer ist als der eingebundene (Exit 1).
 *
 * Der Workflow CDX-Sync (.github/workflows/cdx-sync.yml) ruft das Skript bei jedem CDX-Release
 * auf und öffnet einen Pull Request.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const vendor = join(root, 'vendor');
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: 'inherit' });

const REPO = 'ursschary/cdx-library';
const STAND = join(vendor, 'cb-ui.stand.json');
const check = process.argv.includes('--check');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const out = (cmd, a, cwd) => execFileSync(cmd, a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const token = process.env.CDX_LIBRARY_TOKEN;
const url = token ? `https://x-access-token:${token}@github.com/${REPO}.git` : `https://github.com/${REPO}.git`;

function eingetragenerStand() {
  try { return JSON.parse(readFileSync(STAND, 'utf8')); } catch { return null; }
}

/* ---- --check: nichts bauen, nur vergleichen ---- */
if (check) {
  const stand = eingetragenerStand();
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const eingebunden = pkg.dependencies['@cb/ui'];
  if (!stand) {
    console.log(`kein vendor/cb-ui.stand.json – einmal \`npm run update:cb-ui\` ausführen (eingebunden: ${eingebunden})`);
    process.exit(1);
  }
  const tarball = `file:vendor/cb-ui-${stand.version}.tgz`;
  if (eingebunden !== tarball || !existsSync(join(vendor, `cb-ui-${stand.version}.tgz`))) {
    console.log(`package.json (${eingebunden}) passt nicht zum eingetragenen Stand (${tarball}, ${stand.sha.slice(0, 7)})`);
    process.exit(1);
  }
  const ref = process.env.CDX_REF;
  if (ref) {
    let lokal = args[0] || process.env.CDX_LIBRARY_DIR || '';
    let sha = '';
    if (lokal && existsSync(join(lokal, 'package.json'))) {
      sha = out('git', ['rev-parse', `${ref}^{commit}`], lokal);
    } else {
      const zeilen = out('git', ['ls-remote', url, ref, `refs/tags/${ref}^{}`, `refs/heads/${ref}`]).split('\n').filter(Boolean);
      const annotiert = zeilen.find((z) => z.endsWith('^{}'));
      sha = (annotiert || zeilen[0] || '').split('\t')[0];
    }
    if (!sha) { console.log(`Ref ${ref} in ${REPO} nicht gefunden`); process.exit(1); }
    if (sha !== stand.sha) {
      console.log(`veraltet: eingebunden ${stand.sha.slice(0, 7)} (${stand.version}), ${ref} ist ${sha.slice(0, 7)}`);
      process.exit(1);
    }
  }
  console.log(`aktuell: @cb/ui ${stand.version} aus ${REPO}@${stand.sha.slice(0, 7)} (${stand.ref}, ${stand.date})`);
  process.exit(0);
}

let source = args[0] || process.env.CDX_LIBRARY_DIR || '';
let temp = '';
if (!source && existsSync(join(root, '..', 'cdx-library', 'package.json'))) source = join(root, '..', 'cdx-library');
if (!source) {
  const ref = process.env.CDX_REF || 'main';
  temp = mkdtempSync(join(tmpdir(), 'cdx-'));
  if (/^[0-9a-f]{40}$/.test(ref)) {
    run('git', ['init', '--quiet', temp]);
    run('git', ['remote', 'add', 'origin', url], temp);
    run('git', ['fetch', '--quiet', '--depth', '1', 'origin', ref], temp);
    run('git', ['checkout', '--quiet', 'FETCH_HEAD'], temp);
  } else {
    run('git', ['clone', '--quiet', '--depth', '1', '--branch', ref, url, temp]);
  }
  source = temp;
} else if (process.env.CDX_REF) {
  // lokaler Checkout, aber ein bestimmter Stand gewünscht: eigener Worktree
  run('git', ['fetch', '--quiet', 'origin', process.env.CDX_REF], source);
  temp = mkdtempSync(join(tmpdir(), 'cdx-'));
  run('git', ['worktree', 'add', '--quiet', '--detach', temp, 'FETCH_HEAD'], source);
  process.on('exit', () => { try { run('git', ['worktree', 'remove', '--force', temp], resolve(source)); } catch { /* best effort */ } });
  source = temp;
}
source = resolve(source);

try {
  const { version } = JSON.parse(readFileSync(join(source, 'package.json'), 'utf8'));
  const sha = out('git', ['rev-parse', 'HEAD'], source);
  const date = out('git', ['log', '-1', '--format=%cI', 'HEAD'], source);
  run('npm', ['ci', '--no-audit', '--no-fund'], source);
  run('npm', ['run', 'build'], source);

  for (const file of readdirSync(vendor)) if (file.startsWith('cb-ui-') && file.endsWith('.tgz')) rmSync(join(vendor, file));
  run('npm', ['pack', '--pack-destination', vendor], source);
  const tarball = `cb-ui-${version}.tgz`;

  const pkgPath = join(root, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  pkg.dependencies['@cb/ui'] = `file:vendor/${tarball}`;
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

  run('npm', ['install', '--no-audit', '--no-fund'], root);
  writeFileSync(STAND, `${JSON.stringify({ repo: REPO, ref: process.env.CDX_REF || 'main', sha, version, date }, null, 2)}\n`);

  // README: Zeile „Eingebundener Stand" nachführen
  const readme = join(root, 'README.md');
  const text = readFileSync(readme, 'utf8');
  const tag = new Date(date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const neu = text.replace(/^Eingebundener Stand: .*$/m, `Eingebundener Stand: \`@cb/ui\` ${version} aus \`${REPO}@${sha.slice(0, 7)}\` (${tag}).`);
  if (neu !== text) writeFileSync(readme, neu);

  console.log(`@cb/ui ${version} eingebunden (vendor/${tarball}, ${REPO}@${sha.slice(0, 7)}).`);
} finally {
  if (temp) rmSync(temp, { recursive: true, force: true });
}
