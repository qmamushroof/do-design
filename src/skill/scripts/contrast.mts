#!/usr/bin/env node
// WCAG contrast check for semantic color tokens, per theme.
// Usage: node contrast.mjs <tokens.json> [--aaa] [--all] [--md] [--json]
//   default: failures + count · --all: every pair with its ratio · --md: Markdown table of every pair.
// Pairs: conventional roles + any extra "$pairs": [["fg","bg",min?], ...] in tokens.json.
// Generated from src/skill/scripts/contrast.mts in the do-design repo. Do not edit the .mjs.
import { loadTokens, flatten, resolver, type Theme } from './lib/tokens.mjs';
import { parseColor, contrast, type Rgba } from './lib/color.mjs';

type Rule = readonly [fg: string, bg: string, min: number, use: string];
interface Result {
  theme: Theme | 'default';
  fg: string;
  bg: string;
  ratio: number;
  min: number;
  use: string;
  pass: boolean;
}

const [src, ...flags] = process.argv.slice(2);
if (!src) { console.error('Usage: node contrast.mjs <tokens.json> [--aaa] [--all] [--md] [--json]'); process.exit(2); }
const aaa = flags.includes('--aaa');
const TEXT = aaa ? 7 : 4.5, UI = 3, VISIBLE = 1.3;

const tokens = loadTokens(src);
const entries = flatten(tokens);
const { literal } = resolver(entries);

const SURFACES = ['bg', 'surface', 'surface-raised', 'surface-sunken'];
const rules: Rule[] = [
  ...['text', 'text-muted', 'text-subtle'].flatMap((fg) => SURFACES.map((bg): Rule => [fg, bg, TEXT, 'text'])),
  ['accent', 'bg', TEXT, 'accent as text/link (≥3 ok only for large text or icons)'],
  ['accent', 'surface', TEXT, 'accent as text/link (≥3 ok only for large text or icons)'],
  ['accent-fg', 'accent', TEXT, 'text on accent'],
  ['accent-fg', 'accent-hover', TEXT, 'text on accent hover'],
  ['border-strong', 'bg', UI, 'input borders (UI component)'],
  ['border-strong', 'surface', UI, 'input borders (UI component)'],
  ['focus', 'bg', UI, 'focus ring'],
  ['focus', 'surface', UI, 'focus ring'],
  ['skeleton', 'bg', VISIBLE, 'skeleton placeholder must be visible'],
  ['skeleton', 'surface', VISIBLE, 'skeleton placeholder must be visible'],
  ...['danger', 'warning', 'success', 'info'].flatMap((s): Rule[] => [
    [`${s}-fg`, s, TEXT, `text on ${s}`],
    [s, 'bg', UI, `${s} icon/indicator`],
  ]),
  ...(tokens.$pairs ?? []).map(([fg, bg, min]): Rule => [fg, bg, min ?? TEXT, 'custom pair']),
];

const themes: (Theme | null)[] = [...new Set(entries.map((e) => e.theme).filter((t): t is Theme => t !== null))];
if (!themes.length) themes.push(null);
const results: Result[] = [];
for (const theme of themes) {
  const roles = new Map(entries.filter((e) => e.path[0] === 'color' && e.theme === theme).map((e) => [e.name.slice(2), e]));
  const color = (role: string): Rgba | null => {
    const e = roles.get(role);
    return e ? parseColor(literal(e.value, theme)) : null;
  };
  for (const [fg, bg, min, use] of rules) {
    const f = color(fg), b = color(bg);
    if (!f || !b) continue;
    const ratio = contrast(f, b);
    results.push({ theme: theme ?? 'default', fg, bg, ratio: +ratio.toFixed(2), min, use, pass: ratio >= min });
  }
}

const failures = results.filter((r) => !r.pass);
const hint = (r: Result): string => (r.use.startsWith('accent as text') && !r.pass && r.ratio >= 3 ? ' (passes 3:1, fine for large text/icons only)' : '');
if (flags.includes('--json')) {
  console.log(JSON.stringify({ checked: results.length, failures, ...(flags.includes('--all') ? { results } : {}) }, null, 2));
} else if (flags.includes('--md')) {
  console.log('| Theme | Foreground | Background | Ratio | Min | Result | Use |');
  console.log('|---|---|---|---|---|---|---|');
  for (const r of results) console.log(`| ${r.theme} | ${r.fg} | ${r.bg} | ${r.ratio}:1 | ${r.min}:1 | ${r.pass ? 'pass' : 'FAIL'} | ${r.use} |`);
  console.log(`\n${results.length} pairs, ${failures.length} failing${aaa ? ' (AAA)' : ' (AA)'}.`);
} else {
  for (const r of flags.includes('--all') ? results : failures) {
    console.log(`${r.pass ? 'ok  ' : 'FAIL'} [${r.theme}] ${r.fg} on ${r.bg}: ${r.ratio}:1 (min ${r.min}:1), ${r.use}${hint(r)}`);
  }
  console.log(`contrast: ${results.length} pairs checked, ${failures.length} failing${aaa ? ' (AAA)' : ' (AA)'}`);
}
process.exit(failures.length ? 1 : 0);
