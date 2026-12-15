#!/usr/bin/env node
// Screenshots + render checks.
// Usage: node shoot.mjs <file|dir|url>... [--out dir] [--sizes 375,768,1280] [--dark] [--states empty,loading,error] [--full] [--zoom] [--consistency]
// Reports: console/page errors, failed requests, blank main content, states that show nothing new, broken images,
//          horizontal overflow, missing visible focus, small targets (label-aware).
//   --zoom         also renders each page at browser zoom 50/200/400% and text zoom 200% (at 1280) and checks
//                  overflow, overlapping text, clipped text, sticky bars covering the viewport, frame alignment.
//   --consistency  compares h1 x-offset, content width and primary-action position across screens per layout archetype.
// Prototype chrome ([data-proto-chrome]) is hidden in screenshots and ignored by checks.
// Writes <out>/report.json with project-relative paths only. Exit 1 on blockers.
// Generated from src/skill/scripts/shoot.mts in the do-design repo. Do not edit the .mjs.
import { mkdirSync, statSync, readdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, resolve, basename, extname, relative } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { loadPlaywright } from './lib/playwright.mjs';
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] ?? def : def; };
const flag = (name) => args.includes(name);
const valued = new Set(['--out', '--sizes', '--states']);
const targets = args.filter((a, i) => !a.startsWith('--') && !valued.has(args[i - 1] ?? ''));
if (!targets.length) {
    console.error('Usage: node shoot.mjs <file|dir|url>... [--out dir] [--sizes 375,768,1280] [--dark] [--states a,b] [--full] [--zoom] [--consistency]');
    process.exit(2);
}
const rel = (p) => relative(process.cwd(), p).replace(/\\/g, '/') || '.';
// Display form of a URL: project-relative path for local files, the URL otherwise. Never an absolute local path.
const show = (u) => {
    if (!u.startsWith('file:'))
        return u;
    const [path = '', query = ''] = u.split('?');
    return rel(fileURLToPath(path)) + (query ? '?' + query : '');
};
const out = opt('--out', 'shots');
const sizes = opt('--sizes', '375,768,1280').split(',').map(Number);
const states = opt('--states', '') ? ['', ...opt('--states', '').split(',')] : [''];
const schemes = flag('--dark') ? ['light', 'dark'] : ['light'];
mkdirSync(out, { recursive: true });
const found = await loadPlaywright();
if (!found) {
    console.log('shots=none: Playwright not found. Run: node doctor.mjs --install');
    process.exit(3);
}
const { chromium } = found.pw;
const urls = [];
for (const t of targets) {
    if (/^https?:\/\//.test(t)) {
        urls.push({ url: t, name: t.replace(/^https?:\/\//, '').replace(/[^\w.-]+/g, '_').slice(0, 60) });
        continue;
    }
    const p = resolve(t);
    const files = statSync(p).isDirectory()
        ? readdirSync(p).filter((f) => extname(f) === '.html' && /<html/i.test(readFileSync(join(p, f), 'utf8'))).map((f) => join(p, f))
        : [p];
    for (const f of files)
        urls.push({ url: pathToFileURL(f).href, name: basename(f, '.html') });
}
/** First-line-safe message of a thrown value. */
const errorText = (e) => (e instanceof Error ? e.message : String(e));
const HIDE_CHROME = '[data-proto-chrome]{display:none!important}';
// ---- in-page checks (serialised into the page)
function pageChecks() {
    const chrome = (el) => el.closest('[data-proto-chrome]');
    const visible = (el) => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0; };
    const vw = document.documentElement.clientWidth;
    const r = { overflow: [], brokenImages: [], smallTargets: [], blank: null, fingerprint: [], focusables: 0, declared: [] };
    if (document.documentElement.scrollWidth > vw + 1) {
        for (const el of document.querySelectorAll('body *')) {
            if (chrome(el))
                continue;
            const b = el.getBoundingClientRect();
            if (b.right > vw + 1 && b.width > 0 && getComputedStyle(el).position !== 'fixed') {
                const scroller = el.closest('[style*="overflow"], .scroll-x, table, pre, [data-scroll-x]');
                if (!scroller)
                    r.overflow.push(el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''));
            }
            if (r.overflow.length >= 5)
                break;
        }
    }
    for (const img of document.images)
        if (img.complete && img.naturalWidth === 0)
            r.brokenImages.push((img.src.split('/').pop() ?? '').slice(0, 80));
    const interactive = [...document.querySelectorAll('a[href], button, input, select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])')]
        .filter((el) => !chrome(el) && visible(el));
    for (const el of interactive) {
        const b = el.getBoundingClientRect();
        if (el.tagName === 'A' && getComputedStyle(el).display === 'inline')
            continue;
        if (b.width >= 24 && b.height >= 24)
            continue;
        // A radio/checkbox inside a big enough label is fine: the label is the target.
        if (el.matches('input[type=radio], input[type=checkbox]')) {
            const lab = el.closest('label') || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`));
            if (lab) {
                const lb = lab.getBoundingClientRect();
                if (lb.width >= 24 && lb.height >= 24)
                    continue;
            }
        }
        r.smallTargets.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(b.width)}×${Math.round(b.height)}`);
    }
    r.smallTargets = r.smallTargets.slice(0, 8);
    r.focusables = interactive.length;
    r.declared = [...new Set([...document.querySelectorAll('[data-state]')].flatMap((el) => (el.dataset['state'] ?? '').split(/\s+/)))];
    // Blank: visible content in main (or body minus header/nav/chrome).
    const main = document.querySelector('main') || document.body;
    let chars = 0, height = 0;
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
        const p = n.parentElement;
        if (!p || chrome(p) || p.closest('header, nav, script, style, template, [hidden]') || !visible(p))
            continue;
        chars += (n.textContent ?? '').trim().length;
    }
    for (const el of main.querySelectorAll('*')) {
        if (chrome(el) || !visible(el))
            continue;
        const b = el.getBoundingClientRect();
        height = Math.max(height, b.bottom - main.getBoundingClientRect().top);
    }
    if (chars < 20 || height < 200)
        r.blank = `main content not visible (${chars} chars, ${Math.round(height)}px tall)`;
    // Fingerprint of visible leaf content in main, for state comparison.
    for (const el of main.querySelectorAll('*')) {
        if (chrome(el) || el.children.length || !visible(el))
            continue;
        const t = (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40);
        r.fingerprint.push(el.tagName + ':' + t);
    }
    return r;
}
function zoomChecks() {
    const chrome = (el) => el.closest('[data-proto-chrome]');
    const visible = (el) => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0; };
    const vw = document.documentElement.clientWidth, vh = innerHeight;
    const r = { overlap: [], clipped: [], covers: [], frame: null };
    // Text leaves: elements with their own non-empty text.
    const leaves = [...document.querySelectorAll('body *')].filter((el) => !chrome(el) && visible(el)
        && [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim())
        && !el.closest('[aria-hidden="true"], [role="tooltip"], [popover], dialog:not([open]), .sr-only, .visually-hidden')
        && (() => { for (let p = el; p && p !== document.body; p = p.parentElement) {
            const s = getComputedStyle(p);
            if ((s.clip && s.clip !== 'auto') || s.clipPath !== 'none')
                return false;
            const b = p.getBoundingClientRect();
            if (b.width <= 2 || b.height <= 2)
                return false;
        } return true; })())
        .slice(0, 400);
    // Per-line rects of the element's own text (inline text wrapping across lines is not an overlap).
    const textRects = (el) => {
        const out = [];
        for (const n of el.childNodes) {
            if (n.nodeType !== 3 || !(n.textContent ?? '').trim())
                continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            for (const rc of range.getClientRects())
                if (rc.width > 1 && rc.height > 1)
                    out.push(rc);
        }
        return out;
    };
    const boxes = leaves.map((el) => ({ el, rects: textRects(el) }));
    const hit = (A, B) => A.rects.some((a) => B.rects.some((b) => {
        const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        return x > 2 && y > 4 && x * y > 0.25 * Math.min(a.width * a.height, b.width * b.height);
    }));
    for (let i = 0; i < boxes.length && r.overlap.length < 5; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
            const A = boxes[i], B = boxes[j];
            if (!A || !B)
                continue;
            if (A.el.contains(B.el) || B.el.contains(A.el))
                continue;
            if (hit(A, B)) {
                const fixed = (el) => { for (let p = el; p; p = p.parentElement) {
                    const pos = getComputedStyle(p).position;
                    if (pos === 'fixed' || pos === 'sticky')
                        return true;
                } return false; };
                if (fixed(A.el) !== fixed(B.el))
                    continue; // scrolling content under a sticky bar is expected
                r.overlap.push(`"${A.el.textContent.trim().slice(0, 20)}" × "${B.el.textContent.trim().slice(0, 20)}"`);
                break;
            }
        }
    }
    for (const { el } of boxes) {
        const s = getComputedStyle(el);
        const hides = /hidden|clip/.test(s.overflow + s.overflowY + s.overflowX);
        const intentional = s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none' && s.webkitLineClamp !== '' || el.matches('.sr-only, .visually-hidden');
        if (hides && !intentional && (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2))
            r.clipped.push(`${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}"`);
        if (r.clipped.length >= 5)
            break;
    }
    let covered = 0;
    for (const el of document.querySelectorAll('body *')) {
        if (chrome(el) || !visible(el))
            continue;
        const pos = getComputedStyle(el).position;
        if (pos !== 'fixed' && pos !== 'sticky')
            continue;
        let nested = false;
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement)
            if (/fixed|sticky/.test(getComputedStyle(p).position)) {
                nested = true;
                break;
            }
        if (nested)
            continue;
        const b = el.getBoundingClientRect();
        if (b.width > vw * 0.5)
            covered += Math.max(0, Math.min(b.bottom, vh) - Math.max(b.top, 0));
    }
    if (covered > vh * 0.4)
        r.covers.push(`fixed/sticky bars cover ${Math.round((covered / vh) * 100)}% of the viewport`);
    // Frame: a narrow content column hugging the left edge on a wide screen.
    const h1 = document.querySelector('main h1, h1');
    const frame = document.querySelector('.page, .page-wide') || h1?.closest('main > *');
    if (frame && vw >= 1600) {
        const b = frame.getBoundingClientRect();
        const left = b.left, right = vw - b.right;
        if (b.width < vw * 0.7 && right > left * 3 + 200)
            r.frame = `content column ${Math.round(b.width)}px hugs the left edge (left ${Math.round(left)}px, right ${Math.round(right)}px): centre single-column pages`;
    }
    return r;
}
function frameMetrics() {
    const h1 = document.querySelector('main h1') || document.querySelector('h1');
    const main = document.querySelector('main') || document.body;
    const frame = document.querySelector('.page, .page-wide') || main;
    const archetype = document.querySelector('.page-wide') ? 'tool' : document.querySelector('.page') ? 'single' : 'unknown';
    const fb = frame.getBoundingClientRect();
    const hb = h1?.getBoundingClientRect();
    const primary = document.querySelector('main .btn-primary, main [class*="primary"]:is(button, a), main button[type=submit]');
    const pb = primary?.getBoundingClientRect();
    return {
        archetype,
        h1x: hb ? Math.round(hb.left) : null,
        width: Math.round(fb.width),
        primary: pb && hb ? (pb.top < hb.bottom && pb.left > hb.left ? 'right of title' : pb.top >= hb.bottom - 2 ? 'below title' : 'other') : 'none',
    };
}
const browser = await chromium.launch();
const report = [];
let blockers = 0;
const push = (entry) => { blockers += entry.issues.filter((x) => x.sev === 'blocker').length; report.push(entry); };
async function open(ctx, target) {
    const page = await ctx.newPage();
    const issues = [];
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource'))
        issues.push({ sev: 'blocker', kind: 'console', msg: m.text().slice(0, 200) }); });
    page.on('pageerror', (e) => issues.push({ sev: 'blocker', kind: 'pageerror', msg: String(e.message).slice(0, 200) }));
    page.on('requestfailed', (r) => issues.push({ sev: 'major', kind: 'request', msg: `${r.failure()?.errorText} ${show(r.url()).slice(0, 120)}` }));
    try {
        await page.goto(target, { waitUntil: 'networkidle', timeout: 30000 });
    }
    catch (e) {
        issues.push({ sev: 'blocker', kind: 'load', msg: (errorText(e).split('\n')[0] ?? '').slice(0, 200) });
    }
    await page.addStyleTag({ content: HIDE_CHROME }).catch(() => { });
    await page.waitForTimeout(300);
    return { page, issues };
}
const metrics = [];
for (const { url, name } of urls) {
    for (const scheme of schemes) {
        for (const width of sizes) {
            let baseline = null, declared = null;
            for (const state of states) {
                if (state && declared && !declared.includes(state))
                    continue; // page does not declare this state
                const height = width < 600 ? 812 : width < 1100 ? 1024 : 900;
                const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, deviceScaleFactor: width < 600 ? 2 : 1 });
                const target = state ? url + (url.includes('?') ? '&' : '?') + 'state=' + state : url;
                const { page, issues } = await open(ctx, target);
                const checks = await page.evaluate(pageChecks);
                // Focus visibility: tab through first 12 elements, compare style before/after.
                const noFocus = [];
                for (let i = 0; i < Math.min(12, checks.focusables); i++) {
                    await page.keyboard.press('Tab');
                    const res = await page.evaluate(() => {
                        const el = document.activeElement;
                        if (!el || el === document.body || el.closest('[data-proto-chrome]'))
                            return null;
                        const s = getComputedStyle(el);
                        const visible = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
                        return visible ? null : `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}"`;
                    });
                    if (res && !noFocus.includes(res))
                        noFocus.push(res);
                }
                if (checks.blank)
                    issues.push({ sev: 'blocker', kind: 'blank', msg: checks.blank });
                if (!state) {
                    baseline = new Set(checks.fingerprint);
                    declared = checks.declared;
                }
                else if (baseline && checks.declared.includes(state)) {
                    const seen = baseline;
                    const added = checks.fingerprint.filter((f) => !seen.has(f));
                    if (!added.length)
                        issues.push({ sev: 'blocker', kind: 'state-hidden', msg: `?state=${state} shows nothing the default state lacks (state blocks hidden or missing)` });
                }
                if (checks.overflow.length)
                    issues.push({ sev: 'blocker', kind: 'overflow', msg: checks.overflow.join(', ') });
                if (checks.brokenImages.length)
                    issues.push({ sev: 'blocker', kind: 'image', msg: checks.brokenImages.join(', ') });
                if (noFocus.length)
                    issues.push({ sev: 'major', kind: 'focus', msg: 'no outline/box-shadow on focus (verify another visible indicator exists): ' + noFocus.join(', ') });
                if (checks.smallTargets.length)
                    issues.push({ sev: 'major', kind: 'target', msg: '<24px: ' + checks.smallTargets.join('; ') });
                if (flag('--consistency') && !state && scheme === 'light' && width === Math.max(...sizes))
                    metrics.push({ name, ...(await page.evaluate(frameMetrics)) });
                const file = join(out, `${name}${state ? '.' + state : ''}-${width}${scheme === 'dark' ? '-dark' : ''}.png`);
                await page.evaluate(() => { const a = document.activeElement; if (a instanceof HTMLElement || a instanceof SVGElement)
                    a.blur(); scrollTo(0, 0); });
                await page.screenshot({ path: file, fullPage: flag('--full') || width >= 600 });
                await ctx.close();
                push({ file: rel(file), url: show(target), variant: `${width}${scheme === 'dark' ? 'd' : ''}${state ? ':' + state : ''}`, issues });
            }
        }
    }
    // ---- zoom: emulate browser zoom Z at a 1280×900 window: CSS viewport = 1280·100/Z, device scale = Z/100.
    if (flag('--zoom')) {
        const variants = [
            { label: 'zoom50', z: 50 }, { label: 'zoom200', z: 200 }, { label: 'zoom400', z: 400 }, { label: 'text200', z: 100, text: true },
        ];
        for (const v of variants) {
            const vw = Math.round((1280 * 100) / v.z), vh = Math.round((900 * 100) / v.z);
            const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: v.z / 100 });
            const target = url;
            let page, issues;
            if (v.text) {
                // Text-only zoom: double the browser default font size (what users change in settings), then load.
                page = await ctx.newPage();
                issues = [];
                let ok = false;
                try {
                    const cdp = await ctx.newCDPSession(page);
                    await cdp.send('Page.enable');
                    await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } });
                    ok = true;
                }
                catch { }
                await page.goto(target, { waitUntil: 'networkidle', timeout: 30000 }).catch((e) => issues.push({ sev: 'blocker', kind: 'load', msg: errorText(e).split('\n')[0] ?? '' }));
                if (!ok)
                    await page.addStyleTag({ content: 'html{font-size:200%}' });
                await page.addStyleTag({ content: HIDE_CHROME });
                await page.waitForTimeout(300);
                const px = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
                if (ok && px < 20)
                    issues.push({ sev: 'major', kind: 'text-zoom', msg: `body text stays ${px}px when the browser font size doubles: size type in rem, not px` });
            }
            else {
                ({ page, issues } = await open(ctx, target));
            }
            const base = await page.evaluate(pageChecks);
            const z = await page.evaluate(zoomChecks);
            const sevBig = v.z >= 200 || v.text ? 'blocker' : 'major';
            if (base.overflow.length)
                issues.push({ sev: sevBig, kind: 'zoom-overflow', msg: `horizontal scroll at ${v.label}: ${base.overflow.join(', ')}` });
            if (base.blank)
                issues.push({ sev: 'blocker', kind: 'blank', msg: `${v.label}: ${base.blank}` });
            if (z.overlap.length)
                issues.push({ sev: sevBig, kind: 'zoom-overlap', msg: `overlapping text at ${v.label}: ${z.overlap.join('; ')}` });
            if (z.clipped.length)
                issues.push({ sev: 'major', kind: 'zoom-clipped', msg: `clipped text at ${v.label}: ${z.clipped.join('; ')}` });
            if (z.covers.length && v.z >= 200)
                issues.push({ sev: 'major', kind: 'zoom-sticky', msg: `${v.label}: ${z.covers[0]}; un-stick bars under @media (max-height: 480px)` });
            if (z.frame)
                issues.push({ sev: 'major', kind: 'frame', msg: `${v.label}: ${z.frame}` });
            const file = join(out, `${name}-${v.label}.png`);
            await page.evaluate(() => scrollTo(0, 0));
            await page.screenshot({ path: file });
            await ctx.close();
            push({ file: rel(file), url: show(target), variant: v.label, issues });
        }
    }
}
await browser.close();
// ---- consistency across screens, per archetype
if (flag('--consistency') && metrics.length) {
    const mode = (xs) => { const c = new Map(); for (const x of xs)
        c.set(x, (c.get(x) ?? 0) + 1); return [...c].sort((a, b) => b[1] - a[1])[0]?.[0]; };
    console.log('consistency (per archetype, at ' + Math.max(...sizes) + 'px):');
    for (const arch of [...new Set(metrics.map((m) => m.archetype))]) {
        const group = metrics.filter((m) => m.archetype === arch);
        const h1x = mode(group.map((m) => m.h1x)), width = mode(group.map((m) => m.width)), primary = mode(group.map((m) => m.primary).filter((p) => p !== 'none'));
        console.log(`  ${arch}: h1 x=${h1x} · width=${width} · primary ${primary ?? 'none'} (${group.length} screens)`);
        if (arch === 'unknown')
            console.log('    use .page or .page-wide on every screen so the frame is shared');
        for (const m of group) {
            const diffs = [];
            if (m.h1x !== null && Math.abs(m.h1x - (h1x ?? 0)) > 4)
                diffs.push(`h1 x=${m.h1x}`);
            if (Math.abs(m.width - (width ?? 0)) > 4)
                diffs.push(`width=${m.width}`);
            if (primary && m.primary !== 'none' && m.primary !== primary)
                diffs.push(`primary ${m.primary}`);
            if (diffs.length) {
                console.log(`    ✗ ${m.name}: ${diffs.join(', ')}`);
                report.push({ file: null, url: m.name, variant: 'consistency', issues: [{ sev: 'major', kind: 'consistency', msg: `${arch} frame differs: ${diffs.join(', ')}` }] });
            }
        }
    }
}
// Compact output: one line per unique issue per page, listing the variants it appeared in.
const byPage = new Map();
for (const r of report) {
    const key = r.url.replace(/[?&]state=.*/, '');
    let pg = byPage.get(key);
    if (!pg) {
        pg = { shots: 0, issues: new Map() };
        byPage.set(key, pg);
    }
    if (r.file)
        pg.shots++;
    for (const x of r.issues) {
        const k = `[${x.sev}] ${x.kind}: ${x.msg}`;
        let variants = pg.issues.get(k);
        if (!variants) {
            variants = [];
            pg.issues.set(k, variants);
        }
        variants.push(r.variant);
    }
}
for (const [url, pg] of byPage) {
    console.log(`${pg.issues.size ? '✗' : '✓'} ${url.split('/').pop()}: ${pg.shots} shots`);
    for (const [k, v] of pg.issues)
        console.log(`   ${k} (${v.length === pg.shots ? 'all' : v.join(',')})`);
}
writeFileSync(join(out, 'report.json'), JSON.stringify({ metrics, report }, null, 2));
console.log(`shots: ${report.filter((r) => r.file).length} captured, ${blockers} blocker(s) → ${rel(join(out, 'report.json'))}`);
process.exit(blockers ? 1 : 0);
