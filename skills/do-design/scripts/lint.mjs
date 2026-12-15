#!/usr/bin/env node
// Static design lint for prototypes, UI code and generated design docs.
// Usage: node lint.mjs <dir|file>... [--tokens tokens.json] [--allow-hex-in "meta[name=theme-color],#sample-,#img-"] [--json]
// Severity: error (must fix) · warn (fix or justify) · info.
// Markdown/JSON files get only the doc rules (em-dash, abs-path).
// Generated from src/skill/scripts/lint.mts in the do-design repo. Do not edit the .mjs.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, basename, relative } from 'node:path';
import { loadTokens, flatten, resolver } from './lib/tokens.mjs';
import { COLOR_RE, parseColor, toOklch } from './lib/color.mjs';
import { parseHtml, attr, hasAttr, classes, walk, countDescendants, ancestors } from './lib/html.mjs';
const args = process.argv.slice(2);
const VALUED = new Set(['--tokens', '--allow-hex-in']);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] ?? null : null; };
const tokenPath = opt('--tokens');
const allowHex = (opt('--allow-hex-in') ?? 'meta[name=theme-color],#sample-,#img-').split(',').map((s) => s.trim()).filter(Boolean);
const targets = args.filter((a, i) => !a.startsWith('--') && !VALUED.has(args[i - 1] ?? ''));
if (!targets.length) {
    console.error('Usage: node lint.mjs <dir|file>... [--tokens tokens.json] [--allow-hex-in list] [--json]');
    process.exit(2);
}
const CODE_EXT = new Set(['.html', '.htm', '.css', '.scss', '.js', '.mjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro', '.mjml']);
const DOC_EXT = new Set(['.md', '.json']);
const SKIP_DIR = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', 'shots', '_archive', 'coverage', 'refs']);
// ---- token context
let spacing = null, tokenFonts = [], tokenWeights = null;
const tokenColorValues = new Map();
const findings = [];
const seen = new Set();
const rel = (f) => relative(process.cwd(), f).replace(/\\/g, '/');
const add = (file, line, sev, id, msg) => { const k = `${file}:${line}:${id}:${msg}`; if (seen.has(k))
    return; seen.add(k); findings.push({ file: rel(file), line, sev, id, msg }); };
const lineOf = (src, idx) => src.slice(0, idx).split('\n').length;
if (tokenPath) {
    const entries = flatten(loadTokens(tokenPath));
    const { literal } = resolver(entries);
    spacing = new Set(entries.filter((e) => e.path[0] === 'space').map((e) => String(literal(e.value, e.theme))).filter((v) => v.endsWith('px')).map((v) => parseFloat(v)));
    spacing.add(0);
    spacing.add(1);
    tokenFonts = entries.filter((e) => e.path[0] === 'font').flatMap((e) => (Array.isArray(e.value) ? e.value : [e.value])).map((f) => String(f).toLowerCase().replace(/["']/g, ''));
    for (const e of entries.filter((x) => x.path[0] === 'color'))
        tokenColorValues.set(String(literal(e.value, e.theme)).toLowerCase(), e.name);
    const weights = entries.filter((e) => e.path[0] === 'weight').map((e) => Number(literal(e.value, e.theme))).filter(Number.isFinite);
    if (weights.length)
        tokenWeights = new Set(weights);
    // hue-count: distinct non-neutral hues among color.light.* (neutral = OKLCH chroma < 0.03).
    const lightRoles = entries.filter((e) => e.path[0] === 'color' && e.theme === 'light');
    const hues = [];
    for (const e of lightRoles) {
        const c = parseColor(literal(e.value, 'light'));
        if (!c || c.a === 0)
            continue;
        const { C, H } = toOklch(c);
        if (C >= 0.03)
            hues.push({ H, role: e.name });
    }
    hues.sort((a, b) => a.H - b.H);
    const clusters = [];
    for (const h of hues) {
        const last = clusters.at(-1);
        const prev = last?.at(-1);
        if (last && prev && h.H - prev.H <= 20)
            last.push(h);
        else
            clusters.push([h]);
    }
    // Hue is circular: merge the last cluster into the first when they meet across 0°.
    const head = clusters[0], tail = clusters.at(-1);
    const lo = head?.[0], hi = tail?.at(-1);
    if (clusters.length > 1 && head && tail && lo && hi && 360 - hi.H + lo.H <= 20) {
        clusters.pop();
        head.push(...tail);
    }
    if (clusters.length > 4)
        add(tokenPath, 1, 'warn', 'hue-count', `${clusters.length} distinct hues in color.light (${clusters.map((c) => c[0]?.role).join(', ')}): max 4. Use neutrals + 1 accent + only the status hues you need`);
}
// ---- regex rules: [id, severity, regex, message, test?(match)]
const CONVERGENT_FONTS = ['inter', 'roboto', 'open sans', 'lato', 'poppins', 'montserrat', 'space grotesk', 'arial', 'helvetica'];
const rules = [
    ['transition-all', 'error', /transition(-property)?\s*:\s*all\b|\btransition-all\b/g, 'transition: all. Animate specific properties (transform, opacity)'],
    ['dead-link', 'error', /<(?!use\b)[a-z][\w-]*\b[^<>]*?\shref\s*=\s*(["'])#?\1(?!\s*\+)/gi, 'dead link href="#": link to a real screen or use <button>'],
    ['lorem', 'error', /lorem ipsum|dolor sit amet/gi, 'placeholder lorem ipsum: write real content'],
    ['fake-names', 'error', /\b(john|jane) (doe|smith)\b|\bacme( corp| inc)?\b/gi, 'generic placeholder name: use realistic, varied names'],
    ['zoom-block', 'error', /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/gi, 'zoom disabled: remove (WCAG 1.4.4)'],
    ['img-alt', 'error', /<img\b(?![^>]*\balt\s*=)[^>]*>/gi, '<img> without alt'],
    ['proposed-left', 'error', /\/\*\s*PROPOSED/g, 'PROPOSED component not merged: merge into app.css or replace with an existing component'],
    ['slop-copy', 'warn', /\b(unlock|elevate|seamless(ly)?|supercharge|revolutioni[sz]e|empower|cutting-edge|next-level|all-in-one|effortless(ly)?|game-?changer)\b/gi, 'cliché copy: say the specific benefit'],
    ['generic-cta', 'warn', />\s*(submit|click here|learn more|ok)\s*</gi, 'vague button/link text: verb + object'],
    ['gradient-text', 'warn', /background-clip\s*:\s*text|\bbg-clip-text\b/g, 'gradient text: justify as signature or remove'],
    ['glass', 'info', /backdrop-filter\s*:\s*blur|\bbackdrop-blur/g, 'backdrop blur: only for overlays where context matters'],
    ['z-chaos', 'warn', /z-index\s*:\s*(\d{4,})/g, 'arbitrary z-index: use z tokens'],
    ['important', 'info', /!important/g, '!important: prefer specificity fixes'],
    ['tiny-text', 'warn', /font-size\s*:\s*(\d+(?:\.\d+)?)px/g, 'font-size below 12px', (m) => parseFloat(m[1] ?? '') < 12],
    ['fixed-text-height', 'info', /(?<![-\w])height\s*:\s*\d+(?:\.\d+)?px\s*;[^}]*\b(?:font|line-height)/g, 'fixed px height on a text box: use min-height so text zoom does not clip'],
    ['emoji-icon', 'warn', /<(button|a|li|h[1-6]|span|div)[^>]*>\s*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, 'emoji used as icon: use the icon set'],
];
// Doc rules: run on every file type.
const ABS_RE = /\b[A-Za-z]:[\\/](?:[^\s"'`<>|*?]+)|(?<![\w.:/])\/(?:Users|home|mnt|private\/var|var\/folders|tmp)\/[^\s"'`<>]+|file:\/\/\/?[^\s"'`<>)]+/g;
function docRules(file, src, { stripComments }) {
    const text = stripComments ? stripCodeComments(file, src) : src;
    for (const m of text.matchAll(/\u2014/g))
        add(file, lineOf(src, m.index), 'error', 'em-dash', 'em dash (U+2014): use a comma, colon or full stop');
    for (const m of src.matchAll(ABS_RE))
        add(file, lineOf(src, m.index), 'error', 'abs-path', `absolute local path "${m[0].slice(0, 40)}": use a path relative to the project root`);
}
// Replace comments with spaces (keeps offsets) so em dashes in code comments are not flagged.
function stripCodeComments(file, src) {
    const blank = (s) => s.replace(/[^\n]/g, ' ');
    let out = src.replace(/<!--[\s\S]*?-->/g, blank).replace(/\/\*[\s\S]*?\*\//g, blank);
    if (/\.(m?js|jsx|ts|tsx|vue|svelte|astro|html?)$/.test(file))
        out = out.replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (s, p) => p + blank(s.slice(p.length)));
    return out;
}
const files = [];
const walkFs = (p) => {
    const s = statSync(p);
    if (s.isDirectory()) {
        if (!SKIP_DIR.has(basename(p)))
            for (const f of readdirSync(p))
                walkFs(join(p, f));
    }
    else if (CODE_EXT.has(extname(p)) || DOC_EXT.has(extname(p)))
        files.push(p);
};
for (const t of targets)
    walkFs(t);
const TAG_CLASS = /^(?:chip|badge|pill|tag|label-pill)s?$|(?:^|[-_])(?:chip|badge|pill|tag)$/i;
const OUTLINE_CLASS = /(?:^|[-_])(?:outline|outlined|secondary|bordered)$/i;
const FILLED_CLASS = /(?:^|[-_])(?:primary|filled|solid|cta)$/i;
const isButton = (el) => el.tag === 'button' || classes(el).some((c) => /^(btn|button)$|^(btn|button)[-_]/.test(c)) || attr(el, 'role') === 'button';
const PILL_OK = /avatar|dot|switch|toggle|count|indicator|spinner|radio|thumb|knob|progress|step|::?(before|after|marker)/i;
for (const file of files) {
    const src = readFileSync(file, 'utf8');
    const ext = extname(file);
    if (DOC_EXT.has(ext)) {
        docRules(file, src, { stripComments: false });
        continue;
    }
    docRules(file, src, { stripComments: true });
    const isTokens = /tokens(\.[\w-]+)?\.css$/.test(file);
    const isHtml = /\.(html?|vue|svelte|astro|jsx|tsx)$/.test(file);
    const isChart = /chart|graph|viz|plot/i.test(basename(file));
    for (const [id, sev, re, msg, test] of rules) {
        for (const m of src.matchAll(re))
            if (!test || test(m))
                add(file, lineOf(src, m.index), sev, id, msg);
    }
    // Noise: pattern fills outside data viz.
    if (!isChart)
        for (const m of src.matchAll(/repeating-(?:linear|radial|conic)-gradient/g))
            add(file, lineOf(src, m.index), 'warn', 'noise', 'pattern fill (hatching/stripes) outside data visualisation: remove');
    // Pills: 999px radius outside avatars, dots, switches.
    for (const m of src.matchAll(/border-radius\s*:\s*(?:9{3,}px|\d{3,}rem|100vmax|var\(--radius-(?:full|pill)\))/g)) {
        const open = src.lastIndexOf('{', m.index);
        const prevClose = src.lastIndexOf('}', open);
        const selector = src.slice(prevClose + 1, open).trim().split('\n').pop() ?? '';
        if (!PILL_OK.test(selector))
            add(file, lineOf(src, m.index), 'warn', 'pill', `pill radius on "${selector.slice(0, 50)}": use 3–6px; pills only for avatars, dots, switches`);
    }
    // Off-token colors (outside token files, inline SVG and allowed regions).
    if (!isTokens) {
        const blank = (s) => s.replace(/[^\n]/g, ' ');
        let styleLike = src.replace(/<svg[\s\S]*?<\/svg>/gi, blank);
        for (const a of allowHex) {
            if (a.startsWith('#')) {
                const p = a.slice(1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                styleLike = styleLike.replace(new RegExp(`<(symbol|defs|g|svg)\\b[^>]*\\bid=["']${p}[\\s\\S]*?<\\/\\1>`, 'gi'), blank);
            }
            else {
                const m = a.match(/^([a-z][\w-]*)\[([\w-]+)=["']?([^"'\]]+)["']?\]$/i);
                if (m)
                    styleLike = styleLike.replace(new RegExp(`<${m[1]}\\b[^>]*\\b${m[2]}=["']?${m[3]}["']?[^>]*>`, 'gi'), blank);
            }
        }
        for (const m of styleLike.matchAll(COLOR_RE)) {
            const v = m[0].toLowerCase();
            const pre = styleLike.slice(Math.max(0, m.index - 40), m.index);
            if (/--[\w-]+\s*:\s*$/.test(pre))
                continue; // defining a custom property
            if (/^#[0-9a-f]{3,8}$/.test(v) && /(&#|\burl\(|href=|id=|#[\w-]*$)/.test(pre.slice(-6)))
                continue;
            if (!/^#|\(/.test(v))
                continue;
            const tok = tokenColorValues.get(v);
            add(file, lineOf(src, m.index), 'warn', 'off-token-color', tok ? `raw ${m[0]}: use var(${tok})` : `raw color ${m[0]}: use a semantic token`);
        }
    }
    // Off-scale spacing.
    if (spacing && !isTokens) {
        for (const m of src.matchAll(/\b(margin|padding|gap|row-gap|column-gap|inset|top|left|right|bottom)(-[a-z-]+)?\s*:\s*([^;}{]+)/g)) {
            const scale = spacing;
            const bad = [...(m[3] ?? '').matchAll(/(-?\d+(?:\.\d+)?)px/g)].map((x) => Math.abs(parseFloat(x[1] ?? ''))).filter((n) => !scale.has(n));
            if (bad.length)
                add(file, lineOf(src, m.index), 'warn', 'off-scale-space', `${m[1]}${m[2] ?? ''}: ${bad.join('px, ')}px not on spacing scale`);
        }
    }
    // Fonts.
    for (const m of src.matchAll(/font-family\s*:\s*([^;}{]+)/g)) {
        const first = (m[1] ?? '').split(',')[0]?.trim().replace(/["']/g, '').toLowerCase() ?? '';
        if (first.startsWith('var('))
            continue;
        if (CONVERGENT_FONTS.includes(first) && !tokenFonts.includes(first))
            add(file, lineOf(src, m.index), 'warn', 'convergent-font', `"${first}" is a default AI-look font: justify in brief or choose by voice`);
        else if (tokenFonts.length && !tokenFonts.includes(first) && !['inherit', 'monospace', 'serif', 'sans-serif', 'system-ui', 'ui-monospace'].includes(first))
            add(file, lineOf(src, m.index), 'warn', 'off-token-font', `font "${first}" not in tokens: use var(--font-*)`);
    }
    // Font weights must be shipped (weight.* in tokens).
    if (tokenWeights && !isTokens) {
        const KW = { normal: 400, bold: 700 };
        for (const m of src.matchAll(/font-weight\s*:\s*(\d{3}|normal|bold)\b|(?<![-\w])font\s*:\s*(?:italic\s+|normal\s+)?(\d{3}|bold)\s/g)) {
            const raw = m[1] ?? m[2] ?? '';
            const w = KW[raw] ?? Number(raw);
            if (!tokenWeights.has(w))
                add(file, lineOf(src, m.index), 'warn', 'font-weight-shipped', `font-weight ${w} is not shipped (weight tokens: ${[...tokenWeights].join(', ')}); the browser will fake it`);
        }
    }
    // Focus removal without replacement.
    if (/outline\s*:\s*(none|0)\b/.test(src) && !/:focus-visible/.test(src)) {
        const idx = src.search(/outline\s*:\s*(none|0)\b/);
        add(file, lineOf(src, idx), 'error', 'focus-removed', 'outline removed without :focus-visible replacement');
    }
    // Document-level HTML checks.
    if (/\.html?$/.test(file) && /<html/i.test(src)) {
        if (!/<html[^>]*\blang=/i.test(src))
            add(file, 1, 'error', 'html-lang', '<html> missing lang');
        if (!/<title>[^<]+<\/title>/i.test(src))
            add(file, 1, 'error', 'title', 'missing <title>');
        if (!/name=["']viewport["']/i.test(src))
            add(file, 1, 'error', 'viewport', 'missing viewport meta');
        const h1 = (src.match(/<h1\b/gi) || []).length;
        if (h1 !== 1)
            add(file, 1, 'warn', 'h1-count', `${h1} <h1> elements: use exactly one`);
        if (!/<main\b/i.test(src))
            add(file, 1, 'warn', 'landmark', 'no <main> landmark');
    }
    if (isHtml) {
        const root = parseHtml(src);
        const ids = new Set();
        for (const el of walk(root)) {
            const id = attr(el, 'id');
            if (id)
                ids.add(id);
        }
        const at = (el) => lineOf(src, el.start);
        for (const el of walk(root)) {
            // Labels: an input is labelled by aria, by for=id, or by an open ancestor <label>.
            if (['input', 'select', 'textarea'].includes(el.tag)) {
                const type = (attr(el, 'type') ?? '').toLowerCase();
                if (!['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) {
                    const id = attr(el, 'id');
                    const labelled = hasAttr(el, 'aria-label') || hasAttr(el, 'aria-labelledby') || hasAttr(el, 'title')
                        || (id && new RegExp(`for=["']${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(src))
                        || [...ancestors(el)].some((a) => a.tag === 'label');
                    if (!labelled)
                        add(file, at(el), 'error', 'input-label', `<${el.tag}> without an associated label`);
                }
            }
            // Icon-only buttons need a name.
            if (el.tag === 'button' && !hasAttr(el, 'aria-label') && !hasAttr(el, 'aria-labelledby')) {
                const close = src.indexOf('</button>', el.end);
                const body = close > 0 ? src.slice(el.end, close) : '';
                const text = body.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, '').trim();
                if (!text && /<(svg|iconify-icon|i|img|use)\b/i.test(body) && !/<img[^>]*alt=["'][^"']+/.test(body) && !/class=["'][^"']*\b(sr-only|visually-hidden)\b/.test(body))
                    add(file, at(el), 'error', 'icon-button-name', 'icon-only button without aria-label');
            }
            // a11y patterns.
            const live = attr(el, 'aria-live');
            if (live && live !== 'off') {
                const n = countDescendants(el);
                if (n > 20)
                    add(file, at(el), 'warn', 'live-region-container', `aria-live on a container with ${n} descendants: use an empty role="status" region and write short text into it`);
            }
            if (attr(el, 'role') === 'tab' && !hasAttr(el, 'aria-controls'))
                add(file, at(el), 'warn', 'tablist-without-panels', 'role="tab" without aria-controls: use aria-pressed filter buttons in a role="group" unless there are real tabpanels');
            for (const a of ['aria-activedescendant', 'aria-describedby', 'aria-labelledby', 'aria-controls']) {
                const v = attr(el, a);
                if (v && !/[{}$]/.test(v))
                    for (const ref of v.split(/\s+/).filter(Boolean))
                        if (!ids.has(ref))
                            add(file, at(el), 'warn', 'aria-ref', `${a}="${ref}" points to no element`);
            }
            if (el.tag === 'button' && hasAttr(el, 'disabled') && !hasAttr(el, 'aria-describedby') && !hasAttr(el, 'title'))
                add(file, at(el), 'info', 'disabled-no-reason', 'disabled button without a reason: use aria-disabled + aria-describedby to visible text');
            // Noise budget: siblings in one container.
            const kids = el.children.filter((c) => !['script', 'style', 'template'].includes(c.tag));
            if (kids.length > 1) {
                const tagsN = kids.filter((c) => classes(c).some((x) => TAG_CLASS.test(x))).length;
                if (tagsN > 2)
                    add(file, at(el), tagsN > 4 ? 'error' : 'warn', 'noise', `${tagsN} tags/chips in one row: max 2, move the rest into a plain-text meta line`);
                const btns = kids.filter(isButton);
                const outlined = btns.filter((c) => classes(c).some((x) => OUTLINE_CLASS.test(x))).length;
                const filled = btns.filter((c) => classes(c).some((x) => FILLED_CLASS.test(x))).length;
                if (outlined > 1)
                    add(file, at(el), outlined > 2 ? 'error' : 'warn', 'noise', `${outlined} outlined buttons in one toolbar: max 1, make the rest ghost, links or an overflow menu`);
                if (filled > 1)
                    add(file, at(el), filled > 2 ? 'error' : 'warn', 'noise', `${filled} filled buttons in one toolbar: one primary action per view`);
            }
        }
    }
}
// ---- output
const order = { error: 0, warn: 1, info: 2 };
findings.sort((a, b) => order[a.sev] - order[b.sev] || a.file.localeCompare(b.file) || a.line - b.line);
const count = (s) => findings.filter((f) => f.sev === s).length;
if (args.includes('--json')) {
    console.log(JSON.stringify({ files: files.length, findings }, null, 2));
}
else {
    const MAX = 80;
    for (const f of findings.slice(0, MAX))
        console.log(`${f.sev.toUpperCase().padEnd(5)} ${f.file}:${f.line} [${f.id}] ${f.msg}`);
    if (findings.length > MAX)
        console.log(`… ${findings.length - MAX} more (use --json)`);
    console.log(`lint: ${files.length} files · ${count('error')} errors · ${count('warn')} warnings · ${count('info')} info`);
}
process.exit(count('error') ? 1 : 0);
