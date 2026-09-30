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
 * Tarball umstellen, npm install. Danach `npm run build` und die Seiten prüfen.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const vendor = join(root, 'vendor');
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: 'inherit' });

let source = process.argv[2] || process.env.CDX_LIBRARY_DIR || '';
let temp = '';
if (!source && existsSync(join(root, '..', 'cdx-library', 'package.json'))) source = join(root, '..', 'cdx-library');
if (!source) {
  const ref = process.env.CDX_REF || 'main';
  const token = process.env.CDX_LIBRARY_TOKEN;
  const url = token
    ? `https://x-access-token:${token}@github.com/ursschary/cdx-library.git`
    : 'https://github.com/ursschary/cdx-library.git';
  temp = mkdtempSync(join(tmpdir(), 'cdx-'));
  run('git', ['clone', '--quiet', '--depth', '1', '--branch', ref, url, temp]);
  source = temp;
}
source = resolve(source);

try {
  const { version } = JSON.parse(readFileSync(join(source, 'package.json'), 'utf8'));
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
  console.log(`@cb/ui ${version} eingebunden (vendor/${tarball}).`);
} finally {
  if (temp) rmSync(temp, { recursive: true, force: true });
}
