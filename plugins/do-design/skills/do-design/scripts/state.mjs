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
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const [file, cmd, ...rest] = process.argv.slice(2);
const die = (msg, code = 2) => { console.error(`state: ${msg}`); process.exit(code); };
if (!file || !cmd) die('usage: node state.mjs <state.md> set|phase|append|tick|check|show ...');
if (!existsSync(file)) die(`${file} not found (create it from templates/state.md first)`);

let src = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const today = new Date().toISOString().slice(0, 10);
const ABS = /\b[A-Za-z]:[\\/]|(?<![\w.:/])\/(?:Users|home|mnt|private\/var|var\/folders)\/|file:\/\//;
const clean = (v) => {
  if (v.includes('\u2014')) die('value contains an em dash (U+2014); use a comma, colon or full stop');
  if (ABS.test(v)) die('value contains an absolute local path; use a path relative to the project root');
  return v;
};
const setKey = (s, key, value) => {
  const re = new RegExp(`^${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:.*$`, 'm');
  if (re.test(s)) return s.replace(re, `${key}: ${value}`);
  return s.replace(/^(# .*\n)/, `$1${key}: ${value}\n`);
};
const save = (next, check) => {
  next = setKey(next, 'updated', today);
  writeFileSync(file, next);
  const back = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!check(back)) die('write did not apply (verification failed)', 1);
};
const boxes = (phase) => [...src.matchAll(/^- \[( |x)\] (\w+): (.*)$/gm)].filter((m) => phase === undefined || m[2] === String(phase));

switch (cmd) {
  case 'set': {
    const [key, ...v] = rest;
    if (!key || !v.length) die('set <key> <value>');
    const value = clean(v.join(' '));
    save(setKey(src, key, value), (b) => b.includes(`${key}: ${value}`));
    console.log(`state: ${key} = ${value}`);
    break;
  }
  case 'phase': {
    if (!rest[0]) die('phase <n|done>');
    save(setKey(src, 'phase', rest[0]), (b) => new RegExp(`^phase: ${rest[0]}$`, 'm').test(b));
    console.log(`state: phase = ${rest[0]}`);
    break;
  }
  case 'append': {
    const [section, ...l] = rest;
    if (!section || !l.length) die('append <section> <line>');
    const line = clean(l.join(' '));
    const head = new RegExp(`^## ${section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'mi');
    let next;
    const m = head.exec(src);
    if (!m) next = src.replace(/\n*$/, `\n\n## ${section}\n${line}\n`);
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
    if (!phase || !text) die('tick <phase> <text>');
    const hit = boxes(phase).find((m) => m[1] === ' ' && m[3].toLowerCase().includes(text));
    if (!hit) {
      const done = boxes(phase).find((m) => m[3].toLowerCase().includes(text));
      if (done) { console.log('state: already ticked'); break; }
      die(`no box "${phase}: ...${text}..."; boxes: ${boxes(phase).map((m) => m[3]).join(' | ') || 'none'}`, 1);
    }
    const ticked = hit[0].replace('- [ ]', '- [x]');
    save(src.replace(hit[0], ticked), (b) => b.includes(ticked));
    console.log(`state: ticked ${phase}: ${hit[3]}`);
    break;
  }
  case 'check': {
    const phase = rest[0];
    if (phase === undefined) die('check <phase>');
    const open = boxes(phase).filter((m) => m[1] === ' ');
    if (open.length) { for (const m of open) console.log(`✗ ${phase}: ${m[3]}`); console.log(`state: phase ${phase} not done (${open.length} unticked)`); process.exit(1); }
    console.log(`state: phase ${phase} checklist complete`);
    break;
  }
  case 'show': {
    console.log(src.match(/^phase:.*$/m)?.[0] ?? 'phase: ?');
    const all = boxes();
    const phases = [...new Set(all.map((m) => m[2]))];
    for (const p of phases) { const b = all.filter((m) => m[2] === p); console.log(`${p}: ${b.filter((m) => m[1] === 'x').length}/${b.length}`); }
    break;
  }
  default: die(`unknown command ${cmd}`);
}
