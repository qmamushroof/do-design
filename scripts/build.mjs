#!/usr/bin/env node
// Build the standalone skill (subagent prompts bundled in agents/) and optionally install or zip it.
// Usage: node scripts/build.mjs [--zip] [--install] [--agent <list>] [--project] [--target <dir>]
//   dist/do-design/        standalone skill folder, works in any Agent Skills harness
//   --zip                  dist/do-design.zip (folder do-design/ inside) for claude.ai / Claude Design upload
//   --install              copy the skill into each harness's skills folder (default agent: claude)
//   --agent <list>         comma list or "all": claude, opencode, codex, agents, copilot, cursor, gemini
//   --project              install into the current project (.claude/skills, ...) instead of your home folder
//   --target <dir>         install into <dir> exactly (overrides --agent)
// OpenCode also gets native subagents (agents/do-design-<name>.md, mode: subagent).
// Generated from src/repo/build.mts. Edit the .mts, then npm run build.
import { cpSync, rmSync, mkdirSync, readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = join(root, 'skills', 'do-design');
const dist = join(root, 'dist', 'do-design');
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(skill, dist, { recursive: true });
rmSync(join(dist, 'open-design.json'), { force: true }); // Open Design reads it from the repo, not from installs
console.log(`built ${relative(root, dist)} (${walk(dist).length} files)`);
// ---- zip (no dependencies: deflate entries, write local headers + central directory)
if (args.includes('--zip')) {
    const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++)
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
    const crc32 = (b) => { let c = 0xffffffff; for (const x of b)
        c = (crcTable[(c ^ x) & 0xff] ?? 0) ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const locals = [];
    const central = [];
    let offset = 0;
    for (const f of walk(dist)) {
        const name = Buffer.from(`do-design/${relative(dist, f).replace(/\\/g, '/')}`);
        const data = readFileSync(f);
        const comp = deflateRawSync(data);
        const crc = crc32(data);
        const lh = Buffer.alloc(30);
        lh.writeUInt32LE(0x04034b50, 0);
        lh.writeUInt16LE(20, 4);
        lh.writeUInt16LE(0x0800, 6);
        lh.writeUInt16LE(8, 8);
        lh.writeUInt32LE(0, 10);
        lh.writeUInt32LE(crc, 14);
        lh.writeUInt32LE(comp.length, 18);
        lh.writeUInt32LE(data.length, 22);
        lh.writeUInt16LE(name.length, 26);
        lh.writeUInt16LE(0, 28);
        const ch = Buffer.alloc(46);
        ch.writeUInt32LE(0x02014b50, 0);
        ch.writeUInt16LE(20, 4);
        ch.writeUInt16LE(20, 6);
        ch.writeUInt16LE(0x0800, 8);
        ch.writeUInt16LE(8, 10);
        ch.writeUInt32LE(0, 12);
        ch.writeUInt32LE(crc, 16);
        ch.writeUInt32LE(comp.length, 20);
        ch.writeUInt32LE(data.length, 24);
        ch.writeUInt16LE(name.length, 28);
        ch.writeUInt32LE(offset, 42);
        locals.push(lh, name, comp);
        central.push(ch, name);
        offset += 30 + name.length + comp.length;
    }
    const cd = Buffer.concat(central);
    const end = Buffer.alloc(22);
    const n = central.length / 2;
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(n, 8);
    end.writeUInt16LE(n, 10);
    end.writeUInt32LE(cd.length, 12);
    end.writeUInt32LE(offset, 16);
    const zip = join(root, 'dist', 'do-design.zip');
    writeFileSync(zip, Buffer.concat([...locals, cd, end]));
    console.log(`zipped ${relative(root, zip)} (${n} files): upload in claude.ai > Skills (also used by Claude Design)`);
}
// ---- install
if (args.includes('--install')) {
    const project = args.includes('--project');
    const base = project ? process.cwd() : homedir();
    const dirs = {
        claude: ['.claude/skills'],
        opencode: [project ? '.opencode/skills' : '.config/opencode/skills'],
        codex: ['.agents/skills'],
        agents: ['.agents/skills'],
        copilot: [project ? '.github/skills' : '.copilot/skills'],
        cursor: ['.cursor/skills'],
        gemini: ['.gemini/skills'],
    };
    const list = (opt('--agent') || 'claude').split(',').map((s) => s.trim());
    const agents = list.includes('all') ? Object.keys(dirs) : list;
    const bad = agents.filter((a) => !dirs[a]);
    if (bad.length) {
        console.error(`unknown --agent ${bad} (use ${Object.keys(dirs)}, all)`);
        process.exit(2);
    }
    const target = opt('--target');
    const targets = target ? [target] : [...new Set(agents.flatMap((a) => (dirs[a] ?? []).map((d) => join(base, d, 'do-design'))))];
    for (const t of targets) {
        rmSync(t, { recursive: true, force: true });
        cpSync(dist, t, { recursive: true });
        console.log(`installed → ${t}`);
    }
    if (agents.includes('opencode') && !opt('--target')) {
        const out = join(base, project ? '.opencode/agents' : '.config/opencode/agents');
        mkdirSync(out, { recursive: true });
        for (const f of readdirSync(join(skill, 'agents'))) {
            const src = readFileSync(join(skill, 'agents', f), 'utf8');
            const desc = src.match(/^description:\s*(.+)$/m)?.[1] ?? '';
            const body = src.replace(/^---[\s\S]*?\n---\n/, '');
            const file = join(out, `do-design-${f}`);
            writeFileSync(file, `---\ndescription: ${JSON.stringify(desc)}\nmode: subagent\n---\n${body}`);
            console.log(`opencode subagent → ${file}`);
        }
    }
    console.log('invoke with /do-design (or ask for a UI design; the skill auto-activates)');
}
