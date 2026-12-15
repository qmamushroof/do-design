#!/usr/bin/env node
// Keep every harness manifest in step with the single source: .claude-plugin/plugin.json (name, version, description).
// Also owns the native subagent list (skills/<name>/agents/*.md) in the Claude and Cursor manifests.
// Usage: node scripts/sync.mjs [--check]
//   (no flag)  rewrite drifted fields in place
//   --check    report drift and exit 1, change nothing (used by check.mjs and CI)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const src = read('.claude-plugin/plugin.json');
const { name, version, description } = src;
const agents = readdirSync(join(root, 'skills', name, 'agents')).filter((f) => f.endsWith('.md')).sort().map((f) => `./skills/${name}/agents/${f}`);

// path -> fields that must equal the source (dot paths allowed)
const targets = {
  '.claude-plugin/plugin.json': { agents },
  '.claude-plugin/marketplace.json': { 'plugins.0.name': name, 'plugins.0.description': description },
  '.codex-plugin/plugin.json': { name, version, description, 'interface.longDescription': description },
  '.agents/plugins/marketplace.json': { 'plugins.0.name': name },
  '.cursor-plugin/plugin.json': { name, version, description, agents },
  'gemini-extension.json': { name, version, description },
  'skills/do-design/open-design.json': { name, version },
};

const get = (o, k) => k.split('.').reduce((a, s) => a?.[s], o);
const set = (o, k, v) => { const p = k.split('.'); const last = p.pop(); p.reduce((a, s) => a[s], o)[last] = v; };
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
