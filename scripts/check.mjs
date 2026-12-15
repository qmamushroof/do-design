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
//      lint, smoke and shoot (--zoom --consistency); the blank and zoom fixtures are caught.
// Generated from src/repo/check.mts. Edit the .mts, then npm run build.
import { readFileSync, readdirSync, statSync, mkdirSync, rmSync, cpSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = join(root, 'skills', 'do-design');
const S = join(skill, 'scripts');
const tmp = join(root, '.tmp-check');
const fx = join(root, 'tests', 'fixtures');
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond)
    failed++; };
const run = (script, args) => {
    const r = spawnSync(process.execPath, [join(S, script), ...args], { cwd: root, encoding: 'utf8' });
    return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
};
const rel = (p) => relative(root, p).replace(/\\/g, '/');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
// ---- 1. source hygiene
const files = [];
const walk = (p) => { for (const f of readdirSync(p)) {
    const q = join(p, f);
    statSync(q).isDirectory() ? walk(q) : files.push(q);
} };
walk(join(root, 'skills'));
for (const f of ['README.md', 'GEMINI.md', 'gemini-extension.json', '.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', '.codex-plugin/plugin.json', '.cursor-plugin/plugin.json', '.agents/plugins/marketplace.json'])
    files.push(join(root, f));
const ABS = /\b[A-Za-z]:[\\/](?:Users|Documents|home)\b|(?<![\w.:/])\/(?:Users|home)\/[a-z]/;
let dirty = 0;
for (const f of files) {
    const lines = readFileSync(f, 'utf8').split('\n');
    const dash = lines.findIndex((l) => l.includes('—'));
    if (dash >= 0) {
        dirty++;
        ok(false, `em dash in ${rel(f)} (line ${dash + 1})`);
    }
    const abs = lines.findIndex((l) => ABS.test(l));
    if (abs >= 0) {
        dirty++;
        ok(false, `absolute local path in ${rel(f)} (line ${abs + 1})`);
    }
}
if (!dirty)
    ok(true, `${files.length} shipped files: no em dashes, no absolute local paths`);
// ---- 1a. portability across harnesses
{
    const s = spawnSync(process.execPath, [join(root, 'scripts', 'sync.mjs'), '--check'], { encoding: 'utf8' });
    ok(s.status === 0, `manifests in sync with .claude-plugin/plugin.json${s.status ? `: ${s.stdout.trim()}` : ''}`);
    const md = readFileSync(join(skill, 'SKILL.md'), 'utf8');
    const fm = md.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
    const name = fm.match(/^name: (.+)$/m)?.[1];
    const desc = fm.match(/^description: (.+)$/m)?.[1] ?? '';
    ok(name === 'do-design' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) && desc.length > 0 && desc.length <= 1024, `SKILL.md frontmatter: name matches folder, description ${desc.length}/1024 chars`);
    ok(md.split('\n').length <= 500, `SKILL.md ${md.split('\n').length} lines (<= 500 for portable harnesses)`);
    const coupled = files.filter((f) => f.startsWith(skill) && f.endsWith('.md')).flatMap((f) => {
        const txt = readFileSync(f, 'utf8');
        const hits = [];
        if (txt.includes('CLAUDE_PLUGIN_ROOT'))
            hits.push('CLAUDE_PLUGIN_ROOT');
        if (/~\/\.claude\/do-design/.test(txt) && !/legacy/.test(txt))
            hits.push('~/.claude prefs without legacy note');
        if (f !== join(skill, 'SKILL.md') && txt.includes('AskUserQuestion'))
            hits.push('AskUserQuestion (use "Ask", defined in SKILL.md)');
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
    const ts = [];
    const walkTs = (p) => { for (const f of readdirSync(p)) {
        const q = join(p, f);
        if (statSync(q).isDirectory())
            walkTs(q);
        else if (/\.m?ts$/.test(f))
            ts.push(q);
    } };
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
            if (n > 32 || heads.length)
                bad.push(`${s} (${n} lines${heads.length ? `, missing ${heads}` : ''})`);
        }
        if (dir === 'platforms' && (n > 27 || !/\bPrototype\b/.test(text)))
            bad.push(`${s} (${n} lines${/\bPrototype\b/.test(text) ? '' : ', no Prototype line'})`);
        if (dir === 'patterns' && n > 30)
            bad.push(`${s} (${n} lines)`);
    }
    const limit = { domains: '<= 32 lines, required headings', platforms: '<= 27 lines, Prototype line', patterns: '<= 30 lines' }[dir];
    ok(!bad.length, `${dir}: ${limit}${bad.length ? `: ${bad.join('; ')}` : ''}`);
}
// ---- 2. lint fixtures
const lint = run('lint.mjs', [join(fx, 'noisy'), '--tokens', join(fx, 'noisy', 'tokens.json'), '--json']);
const L = JSON.parse(lint.out.slice(lint.out.indexOf('{')));
const at = (id) => L.findings.filter((f) => f.id === id);
const lineHas = (id, needle) => {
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
const lint2 = JSON.parse(run('lint.mjs', [tmp, '--json']).out);
ok(lint2.findings.some((f) => f.id === 'proposed-left'), 'proposed-left: PROPOSED marker errors (report 07)');
ok(lint2.findings.filter((f) => f.id === 'abs-path' && f.file.endsWith('handoff.md')).length === 2, 'abs-path: absolute paths in generated .md flagged');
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
ok(run('state.mjs', [st, 'check', '6']).code === 1, 'state check 6 fails while reads are unticked (report 14)');
for (const item of ['content.md', 'motion.md', 'accessibility.md', 'templates/prototype', 'archetype', 'PROPOSED'])
    run('state.mjs', [st, 'tick', '6', item]);
ok(run('state.mjs', [st, 'check', '6']).code === 0, 'state check 6 passes after ticking');
ok(run('state.mjs', [st, 'append', 'Decisions', 'frame: centred — per user']).code !== 0, 'state rejects em dashes');
ok(run('state.mjs', [st, 'append', 'Decisions', 'shots in C:\\Users\\x\\design']).code !== 0, 'state rejects absolute paths');
ok(run('state.mjs', [st, 'append', 'Doc deltas', '| docs/SPEC.md:12 | 10px | 4px | change |']).code === 0 && readFileSync(st, 'utf8').includes('| docs/SPEC.md:12 |'), 'state append writes and verifies');
// ---- 4. browser checks
const probe = spawnSync(process.execPath, [join(S, 'doctor.mjs')], { encoding: 'utf8' });
if (process.argv.includes('--no-browser') || !/shots=playwright/.test(probe.stdout)) {
    console.log('- browser checks skipped (no Playwright)');
}
else {
    const proto = join(tmp, 'prototype');
    cpSync(join(skill, 'templates', 'prototype'), proto, { recursive: true });
    run('tokens.mjs', [tok, proto]);
    const pl = run('lint.mjs', [proto, '--tokens', tok]);
    ok(pl.code === 0 && / 0 errors · 0 warnings/.test(pl.out), 'template prototype: lint clean');
    const sm = run('smoke.mjs', [proto]);
    ok(sm.code === 0, `template prototype: smoke passes${sm.code ? '\n' + sm.out : ''}`);
    const sh = run('shoot.mjs', [proto, '--out', join(tmp, 'shots'), '--sizes', '375,1280', '--states', 'empty,loading,error,edge', '--zoom', '--consistency', '--dark']);
    ok(sh.code === 0 && !/\[major\]/.test(sh.out), `template prototype: shoot (zoom 50–400%, text 200%, consistency) clean${sh.code || /\[major\]/.test(sh.out) ? '\n' + sh.out : ''}`);
    const report = readFileSync(join(tmp, 'shots', 'report.json'), 'utf8');
    ok(!/[A-Za-z]:[\\/]|file:\/\/|\/Users\//.test(report), 'shoot report.json has only relative paths');
    const blank = run('shoot.mjs', [join(fx, 'blank'), '--out', join(tmp, 'fx'), '--sizes', '1280']);
    ok(blank.code === 1 && /\[blocker\] blank/.test(blank.out), 'shoot: blank page is a blocker (report 10)');
    const zoom = run('shoot.mjs', [join(fx, 'zoom'), '--out', join(tmp, 'fx'), '--sizes', '1280', '--zoom']);
    for (const kind of ['zoom-overflow', 'zoom-overlap', 'zoom-clipped', 'text-zoom', 'frame'])
        ok(zoom.out.includes(kind), `shoot --zoom: catches ${kind}`);
}
rmSync(tmp, { recursive: true, force: true });
console.log(failed ? `\ncheck: ${failed} failure(s)` : '\ncheck: all passed');
process.exit(failed ? 1 : 0);
