#!/usr/bin/env node
// Keep every harness manifest in step with the single source: .claude-plugin/plugin.json (name, version, description).
// Also owns the native subagent list (skills/<name>/agents/*.md) in the Claude and Cursor manifests.
// Usage: node scripts/sync.mjs [--check]
//   (no flag)  rewrite drifted fields in place
//   --check    report drift and exit 1, change nothing (used by check.mjs and CI)
// Generated from src/repo/sync.mts. Edit the .mts, then npm run build.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };
const isObject = (v: Json | undefined): v is JsonObject => typeof v === 'object' && v !== null && !Array.isArray(v);
const read = (p: string): Json => JSON.parse(readFileSync(join(root, p), 'utf8')) as Json;
// One step down a dot path: object key or array index.
const step = (a: Json | undefined, s: string): Json | undefined => (isObject(a) ? a[s] : Array.isArray(a) ? a[Number(s)] : undefined);
const src = read('.claude-plugin/plugin.json');
const field = (k: string): string => { const v = step(src, k); if (typeof v !== 'string') throw new Error(`.claude-plugin/plugin.json: "${k}" must be a string`); return v; };
const name = field('name'), version = field('version'), description = field('description');
const agents = readdirSync(join(root, 'skills', name, 'agents')).filter((f) => f.endsWith('.md')).sort().map((f) => `./skills/${name}/agents/${f}`);

// path -> fields that must equal the source (dot paths allowed)
const targets: Readonly<Record<string, Readonly<Record<string, Json>>>> = {
  '.claude-plugin/plugin.json': { agents },
  '.claude-plugin/marketplace.json': { 'plugins.0.name': name, 'plugins.0.description': description },
  '.codex-plugin/plugin.json': { name, version, description, 'interface.longDescription': description },
  '.agents/plugins/marketplace.json': { 'plugins.0.name': name },
  '.cursor-plugin/plugin.json': { name, version, description, agents },
  'gemini-extension.json': { name, version, description },
  'skills/do-design/open-design.json': { name, version },
};

const get = (o: Json, k: string): Json | undefined => k.split('.').reduce<Json | undefined>(step, o);
const set = (o: Json, k: string, v: Json): void => {
  const p = k.split('.');
  const last = p.pop() ?? '';
  const parent = p.reduce<Json | undefined>(step, o);
  if (isObject(parent)) parent[last] = v;
  else if (Array.isArray(parent)) parent[Number(last)] = v;
  else throw new Error(`cannot set ${k}: no parent object`);
};
let drift = 0;

for (const [file, fields] of Object.entries(targets)) {
  const j = read(file);
  let changed = false;
  for (const [k, v] of Object.entries(fields)) {
    if (JSON.stringify(get(j, k)) === JSON.stringify(v)) continue;
    drift++; changed = true;
    console.log(`${check ? '✗' : '~'} ${file}: ${k} = ${JSON.stringify(get(j, k))?.slice(0, 40)} (want ${JSON.stringify(v).slice(0, 40)})`);
    if (!check) set(j, k, v);
  }
  if (changed && !check) writeFileSync(join(root, file), JSON.stringify(j, null, 2) + '\n');
}

// SKILL.md frontmatter: name and metadata.version
const skillPath = join(root, 'skills', name, 'SKILL.md');
let skill = readFileSync(skillPath, 'utf8');
const fm = skill.slice(0, skill.indexOf('\n---', 3));
const sv = fm.match(/^\s+version:\s*"?([^"\n]+)"?$/m)?.[1];
if (!new RegExp(`^name: ${name}$`, 'm').test(fm)) { drift++; console.log(`✗ SKILL.md name is not ${name} (fix by hand)`); }
if (sv !== version) {
  drift++;
  console.log(`${check ? '✗' : '~'} SKILL.md: metadata.version = ${sv} (want ${version})`);
  if (!check && sv) writeFileSync(skillPath, skill.replace(/^(\s+version:\s*)"?[^"\n]+"?$/m, `$1"${version}"`));
}

if (!drift) console.log(`✓ manifests in sync: ${name}@${version}`);
process.exit(check && drift ? 1 : 0);
