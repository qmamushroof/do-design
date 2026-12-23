#!/usr/bin/env node
// Repo regression suite. Guards every failure from the 2026-11-25 run report so it cannot recur.
// Usage: node scripts/check.mjs [--no-browser]
//   1. Source hygiene: no em dashes and no absolute local paths in shipped plugin files or README.
//   1a. Portability: manifests in sync (sync.mjs --check), Agent Skills frontmatter valid, no Claude-only paths.
//   1b. Knowledge structure: domains/, platforms/, patterns/ match their _index.md; size and shape limits.
//   1c. TypeScript sources in src/: no explicit any type, no error-suppression comments.
//   2. lint.mjs on fixtures: every rule fires on the bad patterns and stays quiet on the valid ones.
//   3. contrast.mjs / tokens.mjs / state.mjs behaviour.
//   4. Browser (skipped if Playwright is missing or --no-browser): the prototype template passes
//      lint, smoke and shoot; the blank, zoom, thin and scripted fixtures are caught.
// Generated from src/repo/check.mts. Edit the .mts, then npm run build.
import { readFileSync, readdirSync, statSync, mkdirSync, rmSync, cpSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = join(root, 'skills', 'do-design');
const S = join(skill, 'scripts');
const tmp = join(root, '.tmp-check');
const fx = join(root, 'tests', 'fixtures');
let failed = 0;
const ok = (cond: unknown, msg: string): void => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) failed++; };
const run = (script: string, args: string[]): { code: number | null; out: string } => {
  const r = spawnSync(process.execPath, [join(S, script), ...args], { cwd: root, encoding: 'utf8' });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
};
/** Same as run(), without blocking: browser checks do not depend on each other and run side by side. */
const runAsync = (script: string, args: string[]): Promise<{ code: number | null; out: string }> => new Promise((done) => {
  const c = spawn(process.execPath, [join(S, script), ...args], { cwd: root });
  let out = '';
  c.stdout.on('data', (d: Buffer) => { out += d.toString(); });
  c.stderr.on('data', (d: Buffer) => { out += d.toString(); });
  c.on('close', (code) => done({ code, out }));
});
const rel = (p: string): string => relative(root, p).replace(/\\/g, '/');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

// ---- 1. source hygiene
const files: string[] = [];
const walk = (p: string): void => { for (const f of readdirSync(p)) { const q = join(p, f); statSync(q).isDirectory() ? walk(q) : files.push(q); } };
walk(join(root, 'skills'));
for (const f of ['README.md', 'GEMINI.md', 'gemini-extension.json', '.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', '.codex-plugin/plugin.json', '.cursor-plugin/plugin.json', '.agents/plugins/marketplace.json']) files.push(join(root, f));
const ABS = /\b[A-Za-z]:[\\/](?:Users|Documents|home)\b|(?<![\w.:/])\/(?:Users|home)\/[a-z]/;
let dirty = 0;
for (const f of files) {
  const lines = readFileSync(f, 'utf8').split('\n');
  const dash = lines.findIndex((l) => l.includes('—'));
  if (dash >= 0) { dirty++; ok(false, `em dash in ${rel(f)} (line ${dash + 1})`); }
  const abs = lines.findIndex((l) => ABS.test(l));
  if (abs >= 0) { dirty++; ok(false, `absolute local path in ${rel(f)} (line ${abs + 1})`); }
}
if (!dirty) ok(true, `${files.length} shipped files: no em dashes, no absolute local paths`);

// ---- 1a. portability across harnesses
{
  const s = spawnSync(process.execPath, [join(root, 'scripts', 'sync.mjs'), '--check'], { encoding: 'utf8' });
  ok(s.status === 0, `manifests in sync with .claude-plugin/plugin.json${s.status ? `: ${s.stdout.trim()}` : ''}`);
  const md = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  const fm = md.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
  const name = fm.match(/^name: (.+)$/m)?.[1];
  const desc = fm.match(/^description: (.+)$/m)?.[1] ?? '';
  ok(name === 'do-design' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) && desc.length > 0 && desc.length <= 1024,
    `SKILL.md frontmatter: name matches folder, description ${desc.length}/1024 chars`);
  ok(md.split('\n').length <= 500, `SKILL.md ${md.split('\n').length} lines (<= 500 for portable harnesses)`);
  const coupled = files.filter((f) => f.startsWith(skill) && f.endsWith('.md')).flatMap((f) => {
    const txt = readFileSync(f, 'utf8');
    const hits = [];
    if (txt.includes('CLAUDE_PLUGIN_ROOT')) hits.push('CLAUDE_PLUGIN_ROOT');
    if (/~\/\.claude\/do-design/.test(txt) && !/legacy/.test(txt)) hits.push('~/.claude prefs without legacy note');
    if (f !== join(skill, 'SKILL.md') && txt.includes('AskUserQuestion')) hits.push('AskUserQuestion (use "Ask", defined in SKILL.md)');
    return hits.map((h) => `${rel(f)}: ${h}`);
  });
  ok(!coupled.length, `skill text is harness-neutral${coupled.length ? `: ${coupled.join('; ')}` : ''}`);
  const agents = readdirSync(join(skill, 'agents')).filter((f) => f.endsWith('.md'));
  const used = [...md.matchAll(/^- `([a-z0-9-]+)`:/gm)].map((m) => m[1]);
  ok(agents.length && used.every((a) => agents.includes(`${a}.md`)), `subagent prompts bundled in skills/do-design/agents (${agents.length})`);
  ok(!existsSync(join(root, 'agents')), 'no root agents/ (Gemini would load it as its own subagent format)');
}

// ---- 1c. TypeScript sources stay strict.
{
  const ts: string[] = [];
  const walkTs = (p: string): void => { for (const f of readdirSync(p)) { const q = join(p, f); if (statSync(q).isDirectory()) walkTs(q); else if (/\.m?ts$/.test(f)) ts.push(q); } };
  walkTs(join(root, 'src'));
  const LOOSE = /:\s*any\b|\bas\s+any\b|<\s*any\s*>|\bany\[\]|@ts-(?:ignore|nocheck|expect-error)/;
  const loose = ts.flatMap((f) => readFileSync(f, 'utf8').split('\n').flatMap((l, i) => (LOOSE.test(l) ? [`${rel(f)}:${i + 1}`] : [])));
  ok(ts.length > 0 && !loose.length, `${ts.length} TypeScript sources: no explicit any, no suppressed errors${loose.length ? `: ${loose.join(', ')}` : ''}`);
}

// ---- 1b. knowledge structure: every domain/platform/pattern file is indexed, and the index lists only real files
for (const dir of ['domains', 'platforms', 'patterns']) {
  const d = join(skill, dir);
  const mds = readdirSync(d).filter((f) => f.endsWith('.md') && f !== '_index.md').map((f) => f.slice(0, -3));
  const idx = existsSync(join(d, '_index.md')) ? readFileSync(join(d, '_index.md'), 'utf8') : '';
  const listed = [...idx.matchAll(/^\| *([a-z0-9][a-z0-9-]*) *\|/gm)].map((m) => m[1] ?? '').filter((s) => s !== 'slug');
  const missing = mds.filter((s) => !listed.includes(s));
  const ghost = listed.filter((s) => !mds.includes(s));
  ok(idx && !missing.length && !ghost.length, `${dir}/_index.md matches ${mds.length} files${missing.length ? ` (unlisted: ${missing})` : ''}${ghost.length ? ` (no file: ${ghost})` : ''}`);
  const bad = [];
  for (const s of mds) {
    const text = readFileSync(join(d, `${s}.md`), 'utf8');
    const n = text.trimEnd().split('\n').length;
    if (dir === 'domains') {
      const heads = ['## Users & trust drivers', '## Must-have patterns', '## Domain rules', '## Research seeds'].filter((h) => !text.includes(h));
      if (n > 32 || heads.length) bad.push(`${s} (${n} lines${heads.length ? `, missing ${heads}` : ''})`);
    }
    if (dir === 'platforms' && (n > 27 || !/\bPrototype\b/.test(text))) bad.push(`${s} (${n} lines${/\bPrototype\b/.test(text) ? '' : ', no Prototype line'})`);
    if (dir === 'patterns' && n > 30) bad.push(`${s} (${n} lines)`);
  }
  const limit = { domains: '<= 32 lines, required headings', platforms: '<= 27 lines, Prototype line', patterns: '<= 30 lines' }[dir];
  ok(!bad.length, `${dir}: ${limit}${bad.length ? `: ${bad.join('; ')}` : ''}`);
}

// ---- 2. lint fixtures
const lint = run('lint.mjs', [join(fx, 'noisy'), '--tokens', join(fx, 'noisy', 'tokens.json'), '--json']);
interface LintReport {
  files: number;
  findings: { file: string; line: number; sev: string; id: string; msg: string }[];
}
const L = JSON.parse(lint.out.slice(lint.out.indexOf('{'))) as LintReport;
const at = (id: string): LintReport['findings'] => L.findings.filter((f) => f.id === id);
const lineHas = (id: string, needle: string): boolean => {
  const src = readFileSync(join(fx, 'noisy', 'run.html'), 'utf8').split('\n');
  return at(id).some((f) => src[f.line - 1]?.includes(needle));
};
ok(lint.code === 1, 'lint exits 1 on errors');
ok(lineHas('em-dash', 'Run 1 — 7'), 'em-dash: flags "Run 1 — 7 findings" (report 02)');
ok(lineHas('em-dash', "'Not checked —"), 'em-dash: flags em dash in a JS string');
ok(!lineHas('em-dash', '// a comment'), 'em-dash: ignores code comments');
ok(at('noise').length >= 3, `noise: ≥3 findings on the cluttered screen (got ${at('noise').length}) (report 01)`);
ok(at('hue-count').length === 1, 'hue-count: 7-hue tokens flagged');
ok(lineHas('pill', '.chip'), 'pill: 999px chip flagged');
ok(!lineHas('pill', '.avatar'), 'pill: avatar allowed');
ok(at('font-weight-shipped').length >= 1, 'font-weight-shipped: 600 not in 400/500 (report 15)');
ok(at('live-region-container').length === 1, 'live-region-container: aria-live on #detail (report 11)');
ok(at('tablist-without-panels').length >= 1, 'tablist-without-panels: fake tablist flagged');
ok(at('aria-ref').some((f) => f.msg.includes('o--1')), 'aria-ref: stale aria-activedescendant flagged');
ok(at('input-label').length === 1 && lineHas('input-label', 'unlabeled'), 'input-label: only the truly unlabeled input errors (report 12)');
ok(at('dead-link').length === 1 && lineHas('dead-link', 'Broken'), 'dead-link: only href="#" errors, not JS-built hrefs or <use> (report 12)');
ok(!at('off-token-color').some((f) => f.line === 6), 'off-token-color: theme-color meta exempt');
ok(at('abs-path').length === 1, 'abs-path: absolute local path flagged');

// PROPOSED marker and doc rules
writeFileSync(join(tmp, 'p.css'), '/* PROPOSED: loop */ .loop { color: var(--text); }\n');
writeFileSync(join(tmp, 'handoff.md'), '# Handoff\nShots in C:/Users/someone/repo/design/shots\nSee /home/someone/repo/design\n');
const lint2 = JSON.parse(run('lint.mjs', [tmp, '--json']).out) as LintReport;
ok(lint2.findings.some((f) => f.id === 'proposed-left'), 'proposed-left: PROPOSED marker errors (report 07)');
ok(lint2.findings.filter((f) => f.id === 'abs-path' && f.file.endsWith('handoff.md')).length === 2, 'abs-path: absolute paths in generated .md flagged');

const icon = (JSON.parse(run('lint.mjs', [join(fx, 'static-twin'), '--json']).out) as LintReport).findings.filter((f) => f.id === 'icon-button-name');
ok(icon.length === 1 && /<svg/.test(readFileSync(join(fx, 'static-twin', 'orders.html'), 'utf8').split('\n')[(icon[0]?.line ?? 1) - 1] ?? ''), 'icon-button-name: flags the icon-only button, not the labelled one before it');

// One-sided edges, shells and document size
const lintJson = (args: string[]): LintReport => { const o = run('lint.mjs', [...args, '--json']).out; return JSON.parse(o.slice(o.indexOf('{'))) as LintReport; };
const edges = lintJson([join(fx, 'thin', 'edges.css')]).findings.filter((f) => f.id === 'side-edge');
ok(edges.length === 2, `side-edge: flags the old notice and selected option, not hairlines, resets or triangles (got ${edges.length})`);
ok(!lintJson([join(skill, 'templates')]).findings.some((f) => f.id === 'side-edge'), 'side-edge: shipped templates have none');
ok(lintJson([join(fx, 'scripted')]).findings.some((f) => f.id === 'markup-unchecked'), 'markup-unchecked: a page written by a script is reported, not passed');
ok(!lintJson([join(fx, 'static-twin'), join(skill, 'templates', 'prototype')]).findings.some((f) => f.id === 'markup-unchecked'), 'markup-unchecked: quiet on static pages');
mkdirSync(join(tmp, 'ds'));
writeFileSync(join(tmp, 'ds', 'DESIGN.md'), `# Big\n| Rule | Detail |\n|---|---|\n| Images | ${'history '.repeat(80)}|\n${'Old story. '.repeat(1600)}\n`);
ok(lintJson([join(tmp, 'ds')]).findings.filter((f) => f.id === 'design-size').length === 2, 'design-size: oversized DESIGN.md and table cell flagged');

// ---- 3. contrast, tokens, state
const tok = join(skill, 'templates', 'tokens.json');
const md = run('contrast.mjs', [tok, '--md']);
ok(md.code === 0 && md.out.split('\n').filter((l) => /^\| (light|dark) /.test(l)).length >= 50, 'contrast --md prints every pair; template passes');
ok(/skeleton \| bg/.test(md.out), 'contrast: skeleton vs bg checked (report 10)');
const tk = run('tokens.mjs', [tok, join(tmp, 'tk'), '--no-theme-attr']);
const css = readFileSync(join(tmp, 'tk', 'tokens.css'), 'utf8');
ok(tk.code === 0 && !css.includes('data-theme'), 'tokens --no-theme-attr emits no [data-theme] (report 15)');
ok(!/[A-Za-z]:[\\/]|\/Users\//.test(css), 'tokens.css header has no absolute path');
ok(/theme-color" media="\(prefers-color-scheme: dark\)" content="#[0-9a-f]{6}"/.test(readFileSync(join(tmp, 'tk', 'tokens.meta.html'), 'utf8')), 'tokens.meta.html has theme-color metas from bg');

const st = join(tmp, 'state.md');
cpSync(join(skill, 'templates', 'state.md'), st);
const state = (...args: string[]): { code: number | null; out: string } => run('state.mjs', [st, ...args]);
const tickAll = (phase: string): void => writeFileSync(st, readFileSync(st, 'utf8').replace(new RegExp(`^- \\[ \\] ${phase}: `, 'gm'), `- [x] ${phase}: `));
ok(state('check', '6').code === 1, 'state check 6 fails while reads are unticked (report 14)');
state('set', 'platforms', 'web'); state('set', 'shots', 'playwright'); state('set', 'depth', 'standard');
const shot = (name: string): string => { mkdirSync(join(tmp, 'shots'), { recursive: true }); writeFileSync(join(tmp, 'shots', name), ''); return `shots/${name}`; };
for (const p of ['4', '6a', '6b', '7']) tickAll(p);
ok(state('check', '4').code === 1 && /gate A/.test(state('check', '4').out), 'gate A: all boxes ticked but no user answer fails');
const dirShots = (screens: string[]): string => ['one', 'two', 'three'].flatMap((d) => screens.map((x) => shot(`${d}-${x}-1280.png`))).join(',');
ok(state('gate', 'A', 'approved', '--shots', dirShots(['home']), '--note', 'go').code !== 0, 'gate A: only the home page of each direction is refused');
ok(state('gate', 'A', 'approved', '--shots', `${dirShots(['home'])},${['one', 'two', 'three'].flatMap((d) => [375, 1920].map((w) => shot(`${d}-home-${w}.png`))).join(',')}`, '--note', 'go').code !== 0, 'gate A: the same page at more widths does not count as more screens');
ok(state('gate', 'A', 'approved', '--shots', dirShots(['home', 'list', 'content']), '--note', 'the first one').code === 0 && state('check', '4').code === 0, 'gate A: three screens per direction and an answer pass');
ok(state('check', '6a').code === 1, 'gate B: all boxes ticked but no user answer fails');
ok(state('gate', 'B', 'approved', '--shots', 'shots/missing-375.png,shots/missing-1920.png', '--note', 'ok').code !== 0, 'gate B: files that do not exist are refused');
ok(state('gate', 'B', 'approved', '--shots', shot('list-1280.png'), '--note', 'ok').code !== 0, 'gate B: 375 and 1920 captures are required');
ok(state('gate', 'B', 'approved', '--shots', `${shot('list-375.png')},${shot('list-1920.png')}`).code !== 0, 'gate B: the answer in the user\'s words is required');
ok(state('gate', 'B', 'skipped').code !== 0, 'gate B: cannot be skipped outside skip depth');
state('gate', 'B', 'approved', '--shots', 'shots/list-375.png,shots/list-1920.png', '--note', 'yes, build the rest');
ok(state('check', '6a').code === 0 && state('check', '6').code === 0, 'gate B: answer plus captures pass');
state('gate', 'B', 'adjust', '--shots', 'shots/list-375.png,shots/list-1920.png', '--note', 'too empty');
ok(state('check', '6a').code === 1, 'gate B: the latest answer counts, "adjust" reopens the gate');
state('gate', 'B', 'approved', '--shots', 'shots/list-375.png,shots/list-1920.png', '--note', 'better');
rmSync(join(tmp, 'shots', 'list-1920.png'));
ok(state('check', '6a').code === 1, 'gate B: captures deleted later fail the check');
shot('list-1920.png');
state('set', 'screens', '30');
ok(state('check', '6a').code === 0 && state('check', '6b').code === 1, 'gate C: required above 12 screens');
state('gate', 'C', 'approved', '--shots', shot('sheet-1.png'), '--note', 'continue');
ok(state('check', '6b').code === 0, 'gate C: contact sheet and answer pass');
writeFileSync(join(tmp, 'audit.md'), '# A\n\n## Pass 1\n| Balance | Completeness |\n|---|---|\n| 4 | <1-5> |\n\nWorst screen: <name>\n');
ok(state('check', '7').code === 1, 'check 7: needs a Completeness score, a worst screen and a 1920px capture');
writeFileSync(join(tmp, 'audit.md'), '# A\n\n## Pass 1\n| Balance | Completeness |\n|---|---|\n| 4 | 4 |\n\nWorst screen: policies: 3, needs a summary\n');
writeFileSync(join(tmp, 'shots', 'report.json'), JSON.stringify({ report: [{ variant: '1920' }] }, null, 2));
ok(state('check', '7').code === 0, 'check 7: passes with all three');
const legacy = join(tmp, 'legacy.md');
writeFileSync(legacy, '# do-design state\nphase: 6\nupdated: 2026-01-01\n\n## Checklist\n- [x] 6: read content.md\n');
ok(run('state.mjs', [legacy, 'check', '6']).code === 0, 'state files from before v0.4 still check');
state('set', 'depth', 'skip');
ok(state('gate', 'B', 'skipped').code === 0 && /not reviewed/.test(readFileSync(st, 'utf8')) && state('check', '6a').code === 0, 'skip depth: gate recorded as not reviewed');
ok(run('state.mjs', [st, 'append', 'Decisions', 'frame: centred — per user']).code !== 0, 'state rejects em dashes');
ok(run('state.mjs', [st, 'append', 'Decisions', 'shots in C:\\Users\\x\\design']).code !== 0, 'state rejects absolute paths');
ok(run('state.mjs', [st, 'append', 'Doc deltas', '| docs/SPEC.md:12 | 10px | 4px | change |']).code === 0 && readFileSync(st, 'utf8').includes('| docs/SPEC.md:12 |'), 'state append writes and verifies');

// ---- 4. browser checks
const probe = spawnSync(process.execPath, [join(S, 'doctor.mjs')], { encoding: 'utf8' });
if (process.argv.includes('--no-browser') || !/shots=playwright/.test(probe.stdout)) {
  console.log('- browser checks skipped (no Playwright)');
} else {
  const proto = join(tmp, 'prototype');
  cpSync(join(skill, 'templates', 'prototype'), proto, { recursive: true });
  run('tokens.mjs', [tok, proto]);
  const pl = run('lint.mjs', [proto, '--tokens', tok]);
  ok(pl.code === 0 && / 0 errors · 0 warnings/.test(pl.out), 'template prototype: lint clean');
  const dom = join(tmp, 'dom'), fxOut = join(tmp, 'fx');
  const [sm, light, dark, zoomed, taste, blank, zoom, thin, scripted, broken] = await Promise.all([
    runAsync('smoke.mjs', [proto]),
    runAsync('shoot.mjs', [proto, '--out', join(tmp, 'shots', 'light'), '--sizes', '375,1280,1920', '--states', 'empty,loading,error,edge', '--consistency', '--sheet', '--dom', dom]),
    runAsync('shoot.mjs', [proto, '--out', join(tmp, 'shots', 'dark'), '--sizes', '375,1280', '--states', 'empty,error', '--dark']),
    runAsync('shoot.mjs', [proto, '--out', join(tmp, 'shots', 'zoom'), '--sizes', '1280', '--zoom']),
    runAsync('shoot.mjs', [join(skill, 'templates', 'taste.html'), '--out', join(fxOut, 'taste'), '--zoom']),
    runAsync('shoot.mjs', [join(fx, 'blank'), '--out', join(fxOut, 'blank'), '--sizes', '1280']),
    runAsync('shoot.mjs', [join(fx, 'zoom'), '--out', join(fxOut, 'zoom'), '--sizes', '1280', '--zoom']),
    runAsync('shoot.mjs', [join(fx, 'thin'), '--out', join(fxOut, 'thin'), '--sizes', '1280,1920', '--consistency']),
    runAsync('shoot.mjs', [join(fx, 'scripted'), '--out', join(fxOut, 'scripted'), '--sizes', '1280', '--dom', join(fxOut, 'dom')]),
    runAsync('shoot.mjs', [join(fx, 'broken'), '--out', join(fxOut, 'broken'), '--sizes', '1280']),
  ]);
  ok(sm.code === 0, `template prototype: smoke passes${sm.code ? '\n' + sm.out : ''}`);
  for (const [name, r] of [['375, 1280, 1920, every state, consistency', light], ['dark', dark], ['zoom 25–400%, text 200%', zoomed], ['taste.html', taste]] as const) {
    const bad = r.code || /\[major\]/.test(r.out);
    ok(!bad, `template: shoot clean (${name})${bad ? '\n' + r.out : ''}`);
  }
  ok(existsSync(join(tmp, 'shots', 'light', 'sheet-1.png')), 'shoot --sheet writes a contact sheet');
  const pr = run('lint.mjs', [proto, '--rendered', dom, '--tokens', tok]);
  ok(pr.code === 0 && / 0 errors · 0 warnings/.test(pr.out), `template prototype: rendered markup lint clean${pr.code ? '\n' + pr.out : ''}`);
  const report = readFileSync(join(tmp, 'shots', 'light', 'report.json'), 'utf8');
  ok(!/[A-Za-z]:[\\/]|file:\/\/|\/Users\//.test(report), 'shoot report.json has only relative paths');
  ok(blank.code === 1 && /\[blocker\] blank/.test(blank.out), 'shoot: blank page is a blocker (report 10)');
  for (const kind of ['zoom-overflow', 'zoom-overlap', 'zoom-clipped', 'text-zoom', 'frame']) ok(zoom.out.includes(kind), `shoot --zoom: catches ${kind}`);

  // Markup findings on a script-built page equal those on its static twin.
  const markup = (r: LintReport): string => r.findings.filter((f) => f.file.endsWith('.html')).map((f) => `${f.id}: ${f.msg}`).sort().join('\n');
  const twin = markup(lintJson([join(fx, 'static-twin')])), seen = markup(lintJson([join(fx, 'scripted'), '--rendered', join(fxOut, 'dom')]));
  ok(/rendered pages/.test(scripted.out) && twin.split('\n').length >= 4 && seen === twin, `lint --rendered: same findings as the static twin${seen === twin ? '' : `\nstatic:\n${twin}\nrendered:\n${seen}`}`);

  ok(/covered: something sits on top of: button "Search walks" under div \(/.test(broken.out), 'shoot: a control hidden under an illustration is reported, and only that one');
  ok(/collapsed: p "Opening hours"/.test(broken.out), 'shoot: text squeezed to a sliver is a blocker');
  ok(!/collapsed:.*Where the path starts/.test(broken.out), 'shoot: a visually hidden table header is not reported as squeezed text');
  ok(/last rows with a gap.*5 items in rows of 3, 2 in the last/.test(broken.out), 'shoot: a card grid with a gap in its last row is named');

  // Thin pages
  const T = JSON.parse(readFileSync(join(fxOut, 'thin', 'report.json'), 'utf8')) as { blanks: { name: string; width: number; blank: number }[] };
  const share = (n: string): number => T.blanks.find((b) => b.name === n && b.width === 1280)?.blank ?? -1;
  ok(share('browse-a') > share('browse-b') + 15 && share('browse-b') >= 0, `shoot: blank share separates the thin page (${share('browse-a')}%) from the full one (${share('browse-b')}%)`);
  ok(/detached: div 300px/.test(thin.out), 'shoot: image outside the content frame at 1920px is reported');
  ok(/browse frame differs/.test(thin.out) && !/read frame differs/.test(thin.out), 'shoot --consistency: compares within a declared page type, not across types');
  const sweep = await runAsync('smoke.mjs', [join(fx, 'thin')]);
  ok(sweep.code === 1, 'smoke: pages without app.js fail');
  // A deferred screens.js after app.js must still hear dd:ready: it writes an error here if it does not.
  const late = join(tmp, 'late');
  mkdirSync(late);
  cpSync(join(proto, 'app.js'), join(late, 'app.js'));
  writeFileSync(join(late, 'page.html'), '<!doctype html><html lang="en"><head><title>Late</title><script src="app.js" defer></script><script src="screens.js" defer></script></head><body><main><h1>Late listener</h1><p>This page checks when the ready event fires.</p></main></body></html>');
  writeFileSync(join(late, 'screens.js'), "let heard = 0; document.addEventListener('dd:ready', () => { heard++; }); addEventListener('load', () => setTimeout(() => { if (heard !== 1) console.error('dd:ready heard ' + heard + ' times'); }, 0));");
  const lt = await runAsync('smoke.mjs', [late]);
  ok(lt.code === 0, `app.js: a deferred screens.js hears dd:ready exactly once${lt.code ? '\n' + lt.out : ''}`);
  const swept = join(tmp, 'sweep');
  cpSync(proto, swept, { recursive: true });
  for (const f of readdirSync(swept)) if (f.endsWith('.html')) rmSync(join(swept, f));
  writeFileSync(join(swept, 'read.html'), readFileSync(join(fx, 'thin', 'read.html'), 'utf8').replace('</head>', '<script src="app.js" defer></script></head>'));
  const sw = await runAsync('smoke.mjs', [swept]);
  ok(/accent edge on one side of p\.notice/.test(sw.out) && /text touches the edge of filled box p\.notice/.test(sw.out) && /div\.loose starts at/.test(sw.out), `smoke: layout sweep catches the edge, the missing padding and the misaligned block${sw.code ? '' : '\n' + sw.out}`);
}

rmSync(tmp, { recursive: true, force: true });
console.log(failed ? `\ncheck: ${failed} failure(s)` : '\ncheck: all passed');
process.exit(failed ? 1 : 0);
