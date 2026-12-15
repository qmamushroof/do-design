#!/usr/bin/env node
// Safe editor for <out>/state.md. Use it instead of sed, node -e or heredocs.
// Usage: node state.mjs <state.md> <command> [...]
//   set <key> <value>          set a top-level "key: value" line (adds it if missing)
//   phase <n|done>             set "phase:"
//   append <section> <line>    append a line to "## <section>" (created if missing)
//   tick <phase> <text>        tick the checklist box "- [ ] <phase>: ...<text>..." (case-insensitive)
//   check <phase>              exit 1 and list unticked boxes for that phase
//   show                       print phase and checklist status
// Values are rejected if they contain an em dash or an absolute local path. Every write is read back and verified.
// Generated from src/skill/scripts/state.mts in the do-design repo. Do not edit the .mjs.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const [file, cmd, ...rest] = process.argv.slice(2);
function die(msg, code = 2) { console.error(`state: ${msg}`); process.exit(code); }
if (!file || !cmd)
    die('usage: node state.mjs <state.md> set|phase|append|tick|check|show ...');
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
        const head = new RegExp(`^## ${escapeRe(section)}\\s*$`, 'mi');
        let next;
        const m = head.exec(src);
        if (!m)
            next = src.replace(/\n*$/, `\n\n## ${section}\n${line}\n`);
        else {
            const after = m.index + m[0].length;
            const nextHead = src.slice(after).search(/^## /m);
            const end = nextHead < 0 ? src.length : after + nextHead;
            const body = src.slice(after, end).replace(/\n+$/, '');
            next = src.slice(0, after) + body + '\n' + line + '\n' + (nextHead < 0 ? '' : '\n') + src.slice(end);
        }
        save(next, (b) => b.includes(line));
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
    case 'check': {
        const phase = rest[0];
        if (phase === undefined)
            die('check <phase>');
        const open = boxes(phase).filter((b) => b.ticked === ' ');
        if (open.length) {
            for (const b of open)
                console.log(`✗ ${phase}: ${b.text}`);
            console.log(`state: phase ${phase} not done (${open.length} unticked)`);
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
