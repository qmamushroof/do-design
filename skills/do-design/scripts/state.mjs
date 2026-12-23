#!/usr/bin/env node
// Safe editor for <out>/state.md. Use it instead of sed, node -e or heredocs.
// Usage: node state.mjs <state.md> <command> [...]
//   set <key> <value>          set a top-level "key: value" line (adds it if missing)
//   phase <n|done>             set "phase:"
//   append <section> <line>    append a line to "## <section>" (created if missing)
//   tick <phase> <text>        tick the checklist box "- [ ] <phase>: ...<text>..." (case-insensitive)
//   gate <A|B|C> <approved|adjust|change|skipped> --shots <a.png,b.png> --note "<the user's words>"
//                              record what the user said when shown pictures (section "## Gates"; the latest line per gate counts)
//   check <phase>              exit 1 and list unticked boxes, missing gate approvals and missing evidence files
//                              phases: 0-8, 6a (reference screens, gate B), 6b (the rest, gate C); 6 = 6a + 6b
//   show                       print phase and checklist status
// Values are rejected if they contain an em dash or an absolute local path. Every write is read back and verified.
// Generated from src/skill/scripts/state.mts in the do-design repo. Do not edit the .mjs.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
const [file, cmd, ...rest] = process.argv.slice(2);
function die(msg, code = 2) { console.error(`state: ${msg}`); process.exit(code); }
if (!file || !cmd)
    die('usage: node state.mjs <state.md> set|phase|append|tick|gate|check|show ...');
if (!existsSync(file))
    die(`${file} not found (create it from templates/state.md first)`);
const src = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const today = new Date().toISOString().slice(0, 10);
const ABS = /\b[A-Za-z]:[\\/]|(?<![\w.:/])\/(?:Users|home|mnt|private\/var|var\/folders)\/|file:\/\//;
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const clean = (v) => {
    if (v.includes('\u2014'))
        die('value contains an em dash (U+2014); use a comma, colon or full stop');
    if (ABS.test(v))
        die('value contains an absolute local path; use a path relative to the project root');
    return v;
};
const setKey = (s, key, value) => {
    const re = new RegExp(`^${escapeRe(key)}:.*$`, 'm');
    if (re.test(s))
        return s.replace(re, `${key}: ${value}`);
    return s.replace(/^(# .*\n)/, `$1${key}: ${value}\n`);
};
const save = (next, check) => {
    const out = setKey(next, 'updated', today);
    writeFileSync(file, out);
    const back = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    if (!check(back))
        die('write did not apply (verification failed)', 1);
};
const boxes = (phase) => [...src.matchAll(/^- \[( |x)\] (\w+): (.*)$/gm)]
    .map((m) => ({ line: m[0], ticked: m[1] === 'x' ? 'x' : ' ', phase: m[2] ?? '', text: m[3] ?? '' }))
    .filter((b) => phase === undefined || b.phase === phase);
const appendTo = (section, line) => {
    const m = new RegExp(`^## ${escapeRe(section)}\\s*$`, 'mi').exec(src);
    if (!m)
        return src.replace(/\n*$/, `\n\n## ${section}\n${line}\n`);
    const after = m.index + m[0].length;
    const nextHead = src.slice(after).search(/^## /m);
    const end = nextHead < 0 ? src.length : after + nextHead;
    const body = src.slice(after, end).replace(/\n+$/, '');
    return src.slice(0, after) + body + '\n' + line + '\n' + (nextHead < 0 ? '' : '\n') + src.slice(end);
};
// ---- gates: the user looked at pictures and answered. A ticked box is not evidence; a gate line with existing files is.
const GATES = ['A', 'B', 'C'];
const VERDICTS = ['approved', 'adjust', 'change', 'skipped'];
const keyOf = (key) => src.match(new RegExp(`^${escapeRe(key)}:[ \\t]*(.*)$`, 'm'))?.[1]?.trim() ?? '';
/** Paths are relative to the project root: the working directory or any folder above state.md. */
const findFile = (path) => {
    const roots = [process.cwd()];
    for (let d = dirname(resolve(file));; d = dirname(d)) {
        roots.push(d);
        if (dirname(d) === d)
            break;
    }
    return roots.map((d) => join(d, path)).find((f) => existsSync(f) && statSync(f).isFile()) ?? null;
};
const lastGate = (id) => {
    const m = [...src.matchAll(new RegExp(`^- gate ${id}: (\\w+)(?:.*? shots: ([^\u00b7\\n]*))?`, 'gm'))].at(-1);
    return m ? { verdict: m[1] ?? '', shots: (m[2] ?? '').split(',').map((x) => x.trim()).filter((x) => x && x !== 'none') } : null;
};
const isWeb = () => /\bweb\b/i.test(keyOf('platforms'));
const canShoot = () => !/^none/i.test(keyOf('shots'));
const screenCount = () => { const n = parseInt(keyOf('screens'), 10); return Number.isFinite(n) ? n : 0; };
/** From the `directions` answer; without one, the defaults in workflow/4-direction.md. */
const directionCount = () => {
    const n = /^(?:- )?directions:\D*([1-5])/m.exec(src)?.[1];
    return n ? Number(n) : /^(?:skip|quick)/.test(keyOf('depth')) ? 1 : 3;
};
/** Why these files are not enough to show the user for this gate. */
const shotProblems = (id, shots) => {
    const out = shots.filter((f) => !findFile(f)).map((f) => `gate ${id}: file not found: ${f}`);
    if (id === 'A') {
        // Three home pages, one per direction, are not enough: count distinct screens, ignoring width and theme suffixes.
        const screens = Math.min(3, screenCount() || 3), dirs = directionCount();
        const distinct = new Set(shots.map((f) => f.replace(/\\/g, '/').replace(/\.\w+$/, '').replace(/(?:-\d{3,4}|-dark|-light)+$/, ''))).size;
        if (distinct < screens * dirs)
            out.push(`gate A: list ${screens} different screens for each of ${dirs} direction(s), ${screens * dirs} in all, named <direction>-<screen>-<width> (got ${distinct}; set "screens" if the scope is smaller)`);
    }
    else if (!shots.length)
        out.push(`gate ${id}: no files listed`);
    if (id === 'B' && isWeb() && canShoot())
        for (const w of ['375', '1920'])
            if (!shots.some((f) => new RegExp(`-${w}\\b`).test(f)))
                out.push(`gate B: no ${w}px capture listed`);
    return out;
};
const gateProblems = (id) => {
    const g = lastGate(id);
    if (!g)
        return [`gate ${id}: no user answer recorded. Show the pictures, ask, then run: state.mjs <state.md> gate ${id} <verdict> --shots <files> --note "<their words>"`];
    if (g.verdict === 'skipped')
        return keyOf('depth') === 'skip' ? [] : [`gate ${id}: only a run with "depth: skip" may skip it`];
    if (g.verdict !== 'approved')
        return [`gate ${id}: the last answer was "${g.verdict}". Change it, show new pictures and ask again`];
    return shotProblems(id, g.shots);
};
/** report.json files written by shoot.mjs under <out>/shots. */
const reports = (dir, depth = 0) => (existsSync(dir) && depth < 3
    ? readdirSync(dir).flatMap((f) => { const q = join(dir, f); return statSync(q).isDirectory() ? reports(q, depth + 1) : f === 'report.json' ? [q] : []; })
    : []);
const auditProblems = () => {
    const dir = dirname(resolve(file));
    const audit = join(dir, 'audit.md');
    if (!existsSync(audit))
        return ['audit.md not found next to state.md'];
    const last = readFileSync(audit, 'utf8').replace(/\r\n/g, '\n').split(/^## Pass /m).at(-1) ?? '';
    const out = [];
    const rows = last.split('\n').filter((l) => l.startsWith('|')).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
    const head = rows.findIndex((r) => r.some((c) => /^completeness/i.test(c)));
    const col = rows[head]?.findIndex((c) => /^completeness/i.test(c)) ?? -1;
    if (head < 0 || !/^[1-5]\b/.test(rows[head + 2]?.[col] ?? ''))
        out.push('audit.md: the last pass has no Completeness score');
    if (!/^worst screen:[ \t]*[^\s<]/im.test(last))
        out.push('audit.md: the last pass does not name the worst screen');
    if (isWeb() && /^playwright/i.test(keyOf('shots'))) {
        const wide = reports(join(dir, 'shots')).some((f) => /"variant": "1920/.test(readFileSync(f, 'utf8')));
        if (!wide)
            out.push('shots: no report.json with a 1920px capture (run shoot.mjs with its default sizes)');
    }
    return out;
};
/** Files and answers a phase needs besides its boxes. State files from before v0.4 have no gates and are left alone. */
const evidence = (phase) => {
    if (!/^## Gates\s*$/m.test(src) && !boxes('6a').length)
        return [];
    if (phase === '4')
        return gateProblems('A');
    if (phase === '6a')
        return gateProblems('B');
    if (phase === '6b')
        return [...gateProblems('B'), ...(screenCount() > 12 ? gateProblems('C') : [])];
    if (phase === '7')
        return auditProblems();
    return [];
};
switch (cmd) {
    case 'set': {
        const [key, ...v] = rest;
        if (!key || !v.length)
            die('set <key> <value>');
        const value = clean(v.join(' '));
        save(setKey(src, key, value), (b) => b.includes(`${key}: ${value}`));
        console.log(`state: ${key} = ${value}`);
        break;
    }
    case 'phase': {
        const phase = rest[0];
        if (!phase)
            die('phase <n|done>');
        save(setKey(src, 'phase', phase), (b) => new RegExp(`^phase: ${phase}$`, 'm').test(b));
        console.log(`state: phase = ${phase}`);
        break;
    }
    case 'append': {
        const [section, ...l] = rest;
        if (!section || !l.length)
            die('append <section> <line>');
        const line = clean(l.join(' '));
        save(appendTo(section, line), (b) => b.includes(line));
        console.log(`state: appended to ## ${section}`);
        break;
    }
    case 'tick': {
        const [phase, ...t] = rest;
        const text = t.join(' ').toLowerCase();
        if (!phase || !text)
            die('tick <phase> <text>');
        const hit = boxes(phase).find((b) => b.ticked === ' ' && b.text.toLowerCase().includes(text));
        if (!hit) {
            const done = boxes(phase).find((b) => b.text.toLowerCase().includes(text));
            if (done) {
                console.log('state: already ticked');
                break;
            }
            die(`no box "${phase}: ...${text}..."; boxes: ${boxes(phase).map((b) => b.text).join(' | ') || 'none'}`, 1);
        }
        const ticked = hit.line.replace('- [ ]', '- [x]');
        save(src.replace(hit.line, ticked), (b) => b.includes(ticked));
        console.log(`state: ticked ${phase}: ${hit.text}`);
        break;
    }
    case 'gate': {
        const flagAt = (name) => rest.indexOf(name);
        const value = (name) => { const i = flagAt(name); return i >= 0 ? rest[i + 1] ?? '' : ''; };
        const id = (rest[0] ?? '').toUpperCase(), verdict = rest[1] ?? '';
        if (!GATES.includes(id) || !VERDICTS.includes(verdict))
            die('gate <A|B|C> <approved|adjust|change|skipped> --shots <a.png,b.png> --note "<their words>"');
        const shots = value('--shots').split(',').map((x) => x.trim()).filter(Boolean);
        const note = clean(value('--note')).replace(/\s+/g, ' ').trim();
        if (verdict === 'skipped') {
            if (keyOf('depth') !== 'skip')
                die('only a run with "depth: skip" may skip a gate', 1);
        }
        else {
            if (!note)
                die('--note is required: quote what the user answered', 1);
            const bad = shotProblems(id, shots);
            if (bad.length)
                die(bad.join('; '), 1);
        }
        const line = clean(`- gate ${id}: ${verdict} · ${today} · shots: ${shots.join(', ') || 'none'} · ${verdict === 'skipped' ? 'not reviewed by the user' : `"${note}"`}`);
        save(appendTo('Gates', line), (b) => b.includes(line));
        console.log(`state: gate ${id} = ${verdict}`);
        break;
    }
    case 'check': {
        const phase = rest[0];
        if (phase === undefined)
            die('check <phase>');
        const parts = phase === '6' && boxes('6a').length ? ['6a', '6b'] : [phase];
        const open = parts.flatMap((p) => boxes(p).filter((b) => b.ticked === ' ').map((b) => `${p}: ${b.text}`));
        const missing = [...new Set(parts.flatMap(evidence))];
        if (!parts.some((p) => boxes(p).length))
            die(`no checklist boxes for phase ${phase}`, 1);
        if (open.length || missing.length) {
            for (const x of [...open, ...missing])
                console.log(`✗ ${x}`);
            console.log(`state: phase ${phase} not done (${open.length} unticked, ${missing.length} without evidence)`);
            process.exit(1);
        }
        console.log(`state: phase ${phase} checklist complete`);
        break;
    }
    case 'show': {
        console.log(src.match(/^phase:.*$/m)?.[0] ?? 'phase: ?');
        const all = boxes();
        const phases = [...new Set(all.map((b) => b.phase))];
        for (const p of phases) {
            const b = all.filter((x) => x.phase === p);
            console.log(`${p}: ${b.filter((x) => x.ticked === 'x').length}/${b.length}`);
        }
        break;
    }
    default: die(`unknown command ${cmd}`);
}
