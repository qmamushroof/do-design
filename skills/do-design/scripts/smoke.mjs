#!/usr/bin/env node
// Behaviour smoke test for a static prototype built from templates/prototype.
// Usage: node smoke.mjs <prototype dir>
// For every page: no JS errors; every ?state= shows its [data-state] blocks and hides the others, with visible
// content in main; live region exists at load; dialogs restore focus; menus close on Escape; listbox
// aria-activedescendant stays valid; focus never drops to body after a re-render. Layout sweep in light
// and dark: text keeps its distance from the edge of filled boxes, no accent edge on one side of a box, blocks in
// the page frame share a left edge. Exit 1 on any failure.
// Generated from src/skill/scripts/smoke.mts in the do-design repo. Do not edit the .mjs.
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, resolve, extname, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadPlaywright } from './lib/playwright.mjs';
const dir = process.argv[2];
if (!dir) {
    console.error('Usage: node smoke.mjs <prototype dir>');
    process.exit(2);
}
const root = resolve(dir);
const pages = statSync(root).isDirectory() ? readdirSync(root).filter((f) => extname(f) === '.html' && /<html/i.test(readFileSync(join(root, f), 'utf8'))).map((f) => join(root, f)) : [root];
const found = await loadPlaywright();
if (!found) {
    console.log('smoke: Playwright not found. Run: node doctor.mjs --install');
    process.exit(3);
}
const browser = await found.pw.chromium.launch();
const fails = [];
const rel = (p) => relative(process.cwd(), p).replace(/\\/g, '/');
/** Runs in the page. Returns one line per layout defect. */
function layoutSweep() {
    const out = [];
    const vw = document.documentElement.clientWidth;
    const clear = (c) => c === 'transparent' || /,\s*0\)$|\/\s*0\)$/.test(c);
    const shown = (el) => !el.closest('[hidden], [data-proto-chrome], .sr-only, .skip-link, dialog:not([open])') && el.getClientRects().length > 0;
    const label = (el) => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : '');
    const backdrop = (el) => { for (let p = el.parentElement; p; p = p.parentElement) {
        const c = getComputedStyle(p).backgroundColor;
        if (!clear(c))
            return c;
    } return 'rgb(255, 255, 255)'; };
    for (const el of document.querySelectorAll('body *')) {
        if (!shown(el))
            continue;
        const s = getComputedStyle(el), b = el.getBoundingClientRect();
        if (b.width >= 24 && b.height >= 24) {
            const l = parseFloat(s.borderLeftWidth), r = parseFloat(s.borderRightWidth);
            const one = (l >= 2 && r === 0 && !clear(s.borderLeftColor)) || (r >= 2 && l === 0 && !clear(s.borderRightColor));
            const inset = /(?:^|\) )(-?\d+(?:\.\d+)?)px 0px 0px (?:-?\d+(?:\.\d+)?px )?inset/.exec(s.boxShadow);
            if (one || (inset && Math.abs(parseFloat(inset[1] ?? '0')) >= 2))
                out.push(`accent edge on one side of ${label(el)}`);
        }
        if (b.width < 160 || b.height < 48 || b.width >= vw * 0.98 || clear(s.backgroundColor) || s.backgroundColor === backdrop(el))
            continue;
        if (el.matches('button, a.btn, input, select, textarea, code, tr, td, th, thead, tbody, table, img, video, canvas, svg'))
            continue;
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n; (n = walker.nextNode());) {
            const p = n.parentElement;
            if (!(n.textContent ?? '').trim() || !p || !shown(p) || p.closest('table, pre, [data-media]'))
                continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            const tight = [...range.getClientRects()].some((c) => c.width > 1 && (c.left - b.left < 7 || b.right - c.right < 0 || c.top - b.top < 3 || b.bottom - c.bottom < 3));
            if (tight) {
                out.push(`text touches the edge of filled box ${label(el)}: "${(n.textContent ?? '').trim().slice(0, 30)}"`);
                break;
            }
        }
    }
    const frame = document.querySelector('.page, .page-wide');
    if (frame) {
        const kids = [...frame.children].filter((el) => shown(el) && !/absolute|fixed/.test(getComputedStyle(el).position)).map((el) => ({ el, b: el.getBoundingClientRect() })).filter((k) => k.b.width > 0 && k.b.width < vw * 0.98);
        const count = new Map();
        for (const k of kids)
            count.set(Math.round(k.b.left), (count.get(Math.round(k.b.left)) ?? 0) + 1);
        const left = [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
        for (const k of kids)
            if (Math.abs(k.b.left - left) > 2 && Math.abs(k.b.left - (vw - k.b.right)) > 2)
                out.push(`${label(k.el)} starts at ${Math.round(k.b.left)}px, the rest of the page at ${left}px`);
    }
    return [...new Set(out)].slice(0, 8);
}
async function smokePage(file) {
    const name = rel(file);
    const fail = (msg) => { fails.push(`${name}: ${msg}`); };
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource'))
        errors.push(m.text()); });
    const url = pathToFileURL(file).href;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(150);
    const info = await page.evaluate(() => ({
        hasDD: !!window.DD,
        live: !!document.querySelector('#dd-status[role="status"]'),
        states: window.DD ? window.DD.states() : [],
    }));
    if (!info.hasDD) {
        fail('app.js not loaded (window.DD missing)');
        await ctx.close();
        return;
    }
    if (!info.live)
        fail('no role="status" live region at load');
    for (const state of info.states) {
        await page.goto(state === 'default' ? url : `${url}?state=${state}`, { waitUntil: 'networkidle' });
        const r = await page.evaluate((s) => {
            const vis = (el) => !el.closest('[hidden]') && el.getClientRects().length > 0;
            const blocks = [...document.querySelectorAll('[data-state]')];
            const wrongShown = blocks.filter((b) => !(b.dataset['state'] ?? '').split(/\s+/).includes(s) && vis(b)).length;
            const wrongHidden = blocks.filter((b) => (b.dataset['state'] ?? '').split(/\s+/).includes(s) && !vis(b)).length;
            const main = document.querySelector('main') || document.body;
            const chars = [...main.querySelectorAll('*')].filter((e) => vis(e) && !e.children.length).reduce((n, e) => n + (e.textContent ?? '').trim().length, 0);
            return { wrongShown, wrongHidden, chars };
        }, state);
        if (r.wrongShown)
            fail(`state ${state}: ${r.wrongShown} block(s) of other states visible`);
        if (r.wrongHidden)
            fail(`state ${state}: ${r.wrongHidden} block(s) of this state hidden`);
        if (r.chars < 20)
            fail(`state ${state}: main content not visible (${r.chars} chars)`);
        for (const scheme of ['light', 'dark']) {
            await page.emulateMedia({ colorScheme: scheme });
            for (const d of await page.evaluate(layoutSweep))
                fail(`state ${state}, ${scheme}: ${d}`);
        }
        await page.emulateMedia({ colorScheme: 'light' });
    }
    await page.goto(url, { waitUntil: 'networkidle' });
    // Dialogs: open via opener, Escape closes, focus returns to the opener.
    const openers = await page.$$('[data-open-dialog]:visible');
    for (const opener of openers.slice(0, 2)) {
        await opener.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(50);
        const open = await page.evaluate(() => !!document.querySelector('dialog[open]'));
        if (!open) {
            fail('dialog did not open from its opener');
            continue;
        }
        await page.keyboard.press('Escape');
        await page.waitForTimeout(50);
        const back = await opener.evaluate((el) => el === document.activeElement);
        if (!back)
            fail('focus not restored to the dialog opener');
    }
    // Menus: ArrowDown opens and focuses the first item, Escape closes and returns focus.
    for (const btn of (await page.$$('[aria-haspopup="menu"]:visible')).slice(0, 2)) {
        await btn.focus();
        await page.keyboard.press('ArrowDown');
        const inMenu = await page.evaluate(() => document.activeElement?.getAttribute('role') === 'menuitem');
        if (!inMenu)
            fail('menu: ArrowDown did not focus the first item');
        await page.keyboard.press('Escape');
        const ok = await btn.evaluate((el) => el === document.activeElement && el.getAttribute('aria-expanded') === 'false');
        if (!ok)
            fail('menu: Escape did not close and return focus');
    }
    // Listbox: arrows keep aria-activedescendant valid; selecting never drops focus to body.
    for (const box of (await page.$$('[role="listbox"]:visible')).slice(0, 1)) {
        await box.focus();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(80);
        const r = await box.evaluate((el) => ({ valid: !!document.getElementById(el.getAttribute('aria-activedescendant') || '#none'), body: document.activeElement === document.body }));
        if (!r.valid)
            fail('listbox: aria-activedescendant points to no element');
        if (r.body)
            fail('listbox: focus dropped to body after selection');
    }
    // Filters: a quick filter adds a removable chip; removing it clears the filter and keeps focus on the page.
    const quick = await page.$('[data-filter-panel] [data-filter] button[aria-pressed="false"]:visible');
    if (quick) {
        await quick.focus();
        await page.keyboard.press('Enter');
        const chip = await page.$('[data-filter-chips] button:visible');
        if (!chip)
            fail('filters: choosing a filter shows no removable chip');
        else {
            await chip.focus();
            await page.keyboard.press('Enter');
            const r = await quick.evaluate((el) => ({ off: el.getAttribute('aria-pressed') === 'false', body: document.activeElement === document.body }));
            if (!r.off)
                fail('filters: removing a chip does not clear its filter');
            if (r.body)
                fail('filters: focus dropped to body after removing a chip');
        }
    }
    // Re-render buttons: after an action that re-renders, focus must not be on body.
    const accept = await page.$('[data-accept]:visible');
    if (accept) {
        await accept.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(80);
        if (await page.evaluate(() => document.activeElement === document.body))
            fail('focus dropped to body after re-render');
    }
    // Disabled with reason: aria-disabled controls reference visible reason text.
    const bad = await page.evaluate(() => [...document.querySelectorAll('[aria-disabled="true"]')].filter((el) => {
        const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
        return !ids.some((id) => document.getElementById(id)?.textContent?.trim());
    }).length);
    if (bad)
        fail(`${bad} aria-disabled control(s) without a visible reason`);
    for (const e of errors)
        fail(`JS error: ${e.slice(0, 160)}`);
    await ctx.close();
}
// Up to 4 pages at a time.
let nextPage = 0;
await Promise.all(Array.from({ length: Math.min(4, pages.length) }, async () => {
    for (let i = nextPage++; i < pages.length; i = nextPage++) {
        const f = pages[i];
        if (f)
            await smokePage(f);
    }
}));
await browser.close();
fails.sort();
for (const f of fails)
    console.log(`✗ ${f}`);
console.log(`smoke: ${pages.length} pages, ${fails.length} failure(s)`);
process.exit(fails.length ? 1 : 0);
