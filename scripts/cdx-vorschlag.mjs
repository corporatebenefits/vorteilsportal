#!/usr/bin/env node
/**
 * CDX-Vorschläge: Änderungen am Designsystem, die in diesem Repo überbrückt
 * wurden, als Vorschlag nach ursschary/cdx-library einreichen und die
 * Entscheidung von dort zurückspielen.
 *
 * Ein Vorschlag ist ein markierter Block in einer der Dateien aus
 * scripts/cdx-vorschlag.json:
 *
 *   /* cdx-vorschlag: fullsize-banner-innenabstand
 *      Titel: FullsizeBanner – Textblock braucht 16 px Innenabstand
 *      Figma: fullsize-banner 415:5281
 *      Grund: Text stößt an den Kartenrand, Figma zeigt 16 px (Regel G-1). *\/
 *   .cb-fullsize-fix .rounded-32 > .pt-space-20 { padding-inline: var(--cdx-space-16); }
 *   /* /cdx-vorschlag *\/
 *
 * Die erste Kommentarzeile trägt den Slug, die folgenden Zeilen desselben
 * Kommentars die Felder Titel, Figma, Grund und Komponente (optional).
 * Der Block endet mit einer Zeile, die `/cdx-vorschlag` enthält. Kommentare
 * mit `//` (TS/JS/Apex) funktionieren genauso.
 *
 * Aufrufe:
 *   node scripts/cdx-vorschlag.mjs                 Blöcke und Status auflisten
 *   node scripts/cdx-vorschlag.mjs --einreichen    neue Blöcke als PR nach cdx-library
 *                                                  bringen und die PR-Nummer in den
 *                                                  Marker schreiben
 *   node scripts/cdx-vorschlag.mjs --check         Status prüfen; Exit 1, wenn ein
 *                                                  Vorschlag abgelehnt wurde und der
 *                                                  Block noch da ist
 *   node scripts/cdx-vorschlag.mjs --aufloesen 123 Block(e) zu cdx-library#123 entfernen
 *   node scripts/cdx-vorschlag.mjs --aufloesen --angenommen
 *                                                  alle Blöcke entfernen, deren PR gemergt ist
 *                                                  (mit CDX_REF nur, wenn der Stand sie enthält)
 *   --dry-run      nichts schreiben, nur zeigen       --json   maschinenlesbare Ausgabe
 *
 * Für GitHub-Zugriffe braucht es CDX_SYNC_TOKEN (Fallback CDX_LIBRARY_TOKEN)
 * mit Schreibrecht auf Inhalte und Pull Requests in ursschary/cdx-library.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(root, 'scripts/cdx-vorschlag.json'), 'utf8'));
const CDX = cfg.cdx || 'ursschary/cdx-library';
const API = 'https://api.github.com';
const token = process.env.CDX_SYNC_TOKEN || process.env.CDX_LIBRARY_TOKEN || '';

const argv = process.argv.slice(2);
const flag = (f) => argv.includes(f);
const dry = flag('--dry-run');
const json = flag('--json');

/* ------------------------------------------------------------------ Parsen */
const START = /^(\s*)(\/\*|\/\/|#|<!--)\s*cdx-vorschlag:\s*([a-z0-9][a-z0-9-]*)(?:\s*\(cdx-library#(\d+)\))?/;

function parseDatei(datei) {
  const abs = join(root, datei);
  if (!existsSync(abs)) return [];
  const zeilen = readFileSync(abs, 'utf8').split('\n');
  const bloecke = [];
  for (let i = 0; i < zeilen.length; i++) {
    const m = zeilen[i].match(START);
    if (!m) continue;
    const art = m[2];
    const block = { datei, slug: m[3], pr: m[4] ? Number(m[4]) : null, start: i, felder: {}, kommentarEnde: i, ende: -1 };
    // Kommentar bis zum Ende lesen
    let j = i;
    const schliesser = art === '/*' ? '*/' : art === '<!--' ? '-->' : null;
    if (schliesser) {
      while (j < zeilen.length && !zeilen[j].includes(schliesser)) j++;
    } else {
      while (j + 1 < zeilen.length && new RegExp(`^\\s*${art === '#' ? '#' : '//'}`).test(zeilen[j + 1])) j++;
    }
    block.kommentarEnde = j;
    for (let k = i; k <= j; k++) {
      const z = zeilen[k].replace(/^\s*(\/\*|\/\/|#|<!--|\*)?\s?/, '').replace(/\s*(\*\/|-->)\s*$/, '');
      const f = z.match(/^(Titel|Figma|Grund|Komponente):\s*(.*)$/);
      if (f) block.felder[f[1]] = f[2].trim();
      else if (k > i && block.felder.Grund !== undefined && z.trim() && !/^cdx-vorschlag/.test(z)) block.felder.Grund += ' ' + z.trim();
    }
    let e = j + 1;
    while (e < zeilen.length && !/\/cdx-vorschlag/.test(zeilen[e])) e++;
    if (e >= zeilen.length) throw new Error(`${datei}:${i + 1}: Block „${block.slug}" ohne Endmarker „/cdx-vorschlag"`);
    block.ende = e;
    block.code = zeilen.slice(j + 1, e).join('\n');
    if (!block.felder.Titel) block.felder.Titel = block.slug;
    bloecke.push(block);
    i = e;
  }
  return bloecke;
}

const alle = () => cfg.dateien.flatMap(parseDatei);

/* ------------------------------------------------------------------ GitHub */
async function gh(method, pfad, body) {
  if (!token) throw new Error('Kein Token: CDX_SYNC_TOKEN setzen.');
  const res = await fetch(`${API}${pfad}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'user-agent': `cdx-vorschlag (${cfg.repo})`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 404 || res.status === 422) return { status: res.status, data: await res.json().catch(() => ({})) };
  if (!res.ok) throw new Error(`${method} ${pfad}: HTTP ${res.status} ${await res.text()}`);
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}

async function labelSicherstellen(name, farbe, beschreibung) {
  const { status } = await gh('GET', `/repos/${CDX}/labels/${encodeURIComponent(name)}`);
  if (status === 404) await gh('POST', `/repos/${CDX}/labels`, { name, color: farbe, description: beschreibung });
}

const git = (args) => { try { return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };

function sprache(datei) {
  const ext = datei.split('.').pop();
  return { css: 'css', scss: 'scss', ts: 'ts', tsx: 'tsx', js: 'js', mjs: 'js', cls: 'java', apex: 'java', html: 'html', page: 'html', component: 'html' }[ext] || '';
}

function vorschlagMarkdown(b, sha) {
  const zeilen = `Z. ${b.start + 1}–${b.ende + 1}`;
  const link = `https://github.com/${cfg.repo}/blob/${sha || 'HEAD'}/${b.datei}#L${b.start + 1}-L${b.ende + 1}`;
  return `# Vorschlag: ${b.felder.Titel}

| | |
|---|---|
| Herkunft | \`${cfg.repo}\` · [\`${b.datei}\` ${zeilen}](${link}) |
| Slug | \`${b.slug}\` |
${b.felder.Komponente ? `| Komponente | ${b.felder.Komponente} |\n` : ''}${b.felder.Figma ? `| Figma | ${b.felder.Figma} |\n` : ''}| Status | offen |

## Grund

${b.felder.Grund || '_(kein Grund angegeben)_'}

## Überbrückung im Konsumenten

So ist es in \`${cfg.repo}\` heute gelöst. Das ist der Ausgangspunkt, nicht die fertige Änderung
für die Bibliothek: Figma ist die Quelle, die Umsetzung erfolgt in \`src/\` mit Story und Test.

\`\`\`${sprache(b.datei)}
${b.code.trim()}
\`\`\`

## Entscheidung

_(wird im Review ausgefüllt: angenommen mit Umsetzung in \`src/\`, oder abgelehnt mit Begründung)_
`;
}

function prBody(b, sha, kurz) {
  const meta = { repo: cfg.repo, slug: b.slug, datei: b.datei };
  const kopf = [
    `**Herkunft:** \`${cfg.repo}\` · \`${b.datei}\` Z. ${b.start + 1}–${b.ende + 1}${sha ? ` · ${sha.slice(0, 7)}` : ''}`,
    b.felder.Komponente && `**Komponente:** ${b.felder.Komponente}`,
    b.felder.Figma && `**Figma:** ${b.felder.Figma}`,
    `**Grund:** ${b.felder.Grund || '_(nicht angegeben)_'}`,
  ].filter(Boolean).join('  \n');
  return `<!-- cdx-vorschlag ${JSON.stringify(meta)} -->
${kopf}

Details und die Überbrückung aus dem Konsumenten stehen in \`vorschlaege/${kurz}/${b.slug}.md\`.

### Review

Im Checkout von \`cdx-library\` mit Claude: \`/vorschlag <PR-Nummer>\`. Der Skill prüft den Vorschlag gegen
Regelwerk und Figma und setzt ihn bei Annahme in \`src/\` um.

- **Annehmen:** Umsetzung auf diesen Branch pushen und mergen.
- **Ablehnen:** Begründung als Kommentar, dann ohne Merge schließen.

Beides wird automatisch nach \`${cfg.repo}\` zurückgemeldet (Workflow \`cdx-entscheidung\`).
`;
}

async function einreichen() {
  const neue = alle().filter((b) => !b.pr);
  if (!neue.length) { ausgabe({ eingereicht: [] }, 'Keine neuen Vorschläge.'); return; }
  const sha = git(['rev-parse', 'HEAD']);
  const kurz = cfg.kurz || cfg.repo.split('/')[1];
  const ergebnis = [];

  if (dry) {
    for (const b of neue) {
      console.log(`--- ${b.datei}:${b.start + 1} ${b.slug}\n${prBody(b, sha, kurz)}\n${vorschlagMarkdown(b, sha)}`);
    }
    return;
  }

  const repoInfo = (await gh('GET', `/repos/${CDX}`)).data;
  const base = repoInfo.default_branch;
  const baseSha = (await gh('GET', `/repos/${CDX}/git/ref/heads/${base}`)).data.object.sha;
  await labelSicherstellen('vorschlag', '0E8A16', 'Vorschlag aus einem Konsumenten-Repo (Inner Source)');
  await labelSicherstellen(`von:${kurz}`, '5319E7', `Vorschlag aus ${cfg.repo}`);
  await labelSicherstellen('angenommen', '1D76DB', 'Vorschlag angenommen und umgesetzt');
  await labelSicherstellen('abgelehnt', 'B60205', 'Vorschlag abgelehnt (Begründung im PR)');

  for (const b of neue) {
    const branch = `vorschlag/${kurz}/${b.slug}`;
    const ref = await gh('POST', `/repos/${CDX}/git/refs`, { ref: `refs/heads/${branch}`, sha: baseSha });
    if (ref.status === 422 && !/already exists/i.test(JSON.stringify(ref.data))) throw new Error(`Branch ${branch}: ${JSON.stringify(ref.data)}`);

    const pfad = `vorschlaege/${kurz}/${b.slug}.md`;
    const vorhanden = await gh('GET', `/repos/${CDX}/contents/${pfad}?ref=${encodeURIComponent(branch)}`);
    const inhalt = Buffer.from(vorschlagMarkdown(b, sha)).toString('base64');
    const put = await gh('PUT', `/repos/${CDX}/contents/${pfad}`, {
      message: `vorschlag(${kurz}): ${b.felder.Titel}`,
      content: inhalt,
      branch,
      ...(vorhanden.status === 200 ? { sha: vorhanden.data.sha } : {}),
    });
    if (put.status === 422) throw new Error(`Datei ${pfad}: ${JSON.stringify(put.data)}`);

    let pr = await gh('POST', `/repos/${CDX}/pulls`, {
      title: `Vorschlag (${kurz}): ${b.felder.Titel}`,
      head: branch,
      base,
      body: prBody(b, sha, kurz),
      draft: false,
    });
    if (pr.status === 422) {
      const offen = (await gh('GET', `/repos/${CDX}/pulls?state=open&head=${encodeURIComponent(`${CDX.split('/')[0]}:${branch}`)}`)).data;
      if (!offen?.length) throw new Error(`PR für ${branch}: ${JSON.stringify(pr.data)}`);
      pr = { data: offen[0] };
    }
    const nr = pr.data.number;
    await gh('POST', `/repos/${CDX}/issues/${nr}/labels`, { labels: ['vorschlag', `von:${kurz}`] });

    markerSchreiben(b, nr);
    ergebnis.push({ slug: b.slug, datei: b.datei, pr: nr, url: pr.data.html_url });
    console.error(`eingereicht: ${b.slug} → ${pr.data.html_url}`);
  }
  ausgabe({ eingereicht: ergebnis }, `${ergebnis.length} Vorschlag/Vorschläge eingereicht.`);
}

function markerSchreiben(b, nr) {
  const abs = join(root, b.datei);
  const zeilen = readFileSync(abs, 'utf8').split('\n');
  zeilen[b.start] = zeilen[b.start].replace(/(cdx-vorschlag:\s*[a-z0-9-]+)/, `$1 (cdx-library#${nr})`);
  writeFileSync(abs, zeilen.join('\n'));
}

/* ------------------------------------------------------------------ Status */
async function status(bloecke) {
  const out = [];
  const cache = new Map();
  for (const b of bloecke) {
    let zustand = 'nicht eingereicht', url = '';
    if (b.pr) {
      if (!token) zustand = 'unbekannt (kein Token)';
      else {
        if (!cache.has(b.pr)) cache.set(b.pr, (await gh('GET', `/repos/${CDX}/pulls/${b.pr}`)).data);
        const pr = cache.get(b.pr);
        url = pr.html_url || '';
        zustand = !pr.number ? 'PR nicht gefunden' : pr.merged_at ? 'angenommen' : pr.state === 'open' ? 'offen' : 'abgelehnt';
      }
    }
    out.push({ ...b, zustand, url });
  }
  return out;
}

async function check() {
  const st = await status(alle());
  for (const b of st) console.error(`${b.zustand.padEnd(22)} ${b.datei}:${b.start + 1}  ${b.slug}${b.pr ? `  cdx-library#${b.pr}` : ''}`);
  const abgelehnt = st.filter((b) => b.zustand === 'abgelehnt');
  const angenommen = st.filter((b) => b.zustand === 'angenommen');
  if (angenommen.length) console.error(`\nHinweis: ${angenommen.length} Vorschlag/Vorschläge angenommen – Block nach dem nächsten CDX-Sync entfernen (--aufloesen --angenommen).`);
  if (abgelehnt.length) {
    console.error(`\nFehler: ${abgelehnt.length} Vorschlag/Vorschläge abgelehnt – Überbrückung entfernen (--aufloesen <nr>):`);
    for (const b of abgelehnt) console.error(`  ${b.datei}:${b.start + 1} ${b.slug} → ${b.url}`);
    process.exitCode = 1;
  }
  ausgabe({ vorschlaege: st.map(ohneCode) }, abgelehnt.length ? '' : `\n${st.length} Block/Blöcke, nichts Abgelehntes offen.`);
}

/* ------------------------------------------------------------------ Auflösen */
async function aufloesen() {
  const idx = argv.indexOf('--aufloesen');
  let nummern = argv.slice(idx + 1).filter((a) => /^\d+$/.test(a)).map(Number);
  let bloecke = alle();
  if (flag('--angenommen')) {
    const st = await status(bloecke);
    nummern = [...new Set(st.filter((b) => b.zustand === 'angenommen').map((b) => b.pr))];
    // Nur auflösen, was der synchronisierte CDX-Stand (CDX_REF) auch enthält.
    const ref = process.env.CDX_REF;
    if (ref && nummern.length) {
      const enthalten = [];
      for (const n of nummern) {
        const merge = (await gh('GET', `/repos/${CDX}/pulls/${n}`)).data.merge_commit_sha;
        const cmp = await gh('GET', `/repos/${CDX}/compare/${merge}...${encodeURIComponent(ref)}`);
        if (cmp.status === 200 && ['ahead', 'identical'].includes(cmp.data.status)) enthalten.push(n);
        else console.error(`cdx-library#${n} ist angenommen, aber noch nicht in ${ref} enthalten – Block bleibt.`);
      }
      nummern = enthalten;
    }
  }
  if (!nummern.length) { ausgabe({ entfernt: [] }, 'Nichts aufzulösen.'); return; }
  const entfernt = [];
  for (const datei of cfg.dateien) {
    const treffer = bloecke.filter((b) => b.datei === datei && nummern.includes(b.pr)).sort((a, b) => b.start - a.start);
    if (!treffer.length) continue;
    const abs = join(root, datei);
    const zeilen = readFileSync(abs, 'utf8').split('\n');
    for (const b of treffer) {
      // Block samt Marker entfernen, eine umgebende Leerzeile mitnehmen
      let von = b.start, bis = b.ende;
      if (bis + 1 < zeilen.length && zeilen[bis + 1].trim() === '' && von > 0 && zeilen[von - 1].trim() === '') bis++;
      zeilen.splice(von, bis - von + 1);
      entfernt.push({ slug: b.slug, datei, pr: b.pr, titel: b.felder.Titel });
    }
    if (!dry) writeFileSync(abs, zeilen.join('\n'));
  }
  for (const e of entfernt) console.error(`${dry ? 'würde entfernen' : 'entfernt'}: ${e.datei} ${e.slug} (cdx-library#${e.pr})`);
  const fehlend = nummern.filter((n) => !entfernt.some((e) => e.pr === n));
  if (fehlend.length) console.error(`kein Block zu: ${fehlend.map((n) => `cdx-library#${n}`).join(', ')}`);
  ausgabe({ entfernt, fehlend }, '');
}

/* ------------------------------------------------------------------ Ausgabe */
const ohneCode = (b) => { const r = { ...b }; delete r.code; return r; };
function ausgabe(obj, text) {
  if (json) console.log(JSON.stringify(obj, null, 2));
  else if (text) console.error(text);
}

async function main() {
  if (flag('--einreichen')) return einreichen();
  if (flag('--check')) return check();
  if (flag('--aufloesen')) return aufloesen();
  const bl = alle();
  const st = token ? await status(bl) : bl.map((b) => ({ ...b, zustand: b.pr ? 'eingereicht' : 'nicht eingereicht' }));
  if (!st.length) return ausgabe({ vorschlaege: [] }, `Keine Vorschlagsblöcke in: ${cfg.dateien.join(', ')}`);
  for (const b of st) console.error(`${b.zustand.padEnd(22)} ${b.datei}:${b.start + 1}  ${b.slug}${b.pr ? `  cdx-library#${b.pr}` : ''}  – ${b.felder.Titel}`);
  ausgabe({ vorschlaege: st.map(ohneCode) }, '');
}

main().catch((e) => { console.error(`cdx-vorschlag: ${e.message}`); process.exit(2); });
