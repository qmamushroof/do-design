"use strict";
/* do-design prototype shell. Copy, then extend in screens.js; do not rewrite.
   Tested by scripts/smoke.mjs. Every pattern here follows rules/accessibility.md "Patterns".
   Public API: window.DD = { state, announce, toast, render, disable, enable, scrollTo, openDialog }
   Generated from src/skill/prototype/app.ts in the do-design repo (types: src/skill/dd.d.ts). */
(() => {
    'use strict';
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    /** The element an event happened on (null for document/window targets). */
    const target = (e) => (e.target instanceof Element ? e.target : null);
    const byId = (id) => (id ? document.getElementById(id) : null);
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const store = {
        get: (k) => { try {
            return localStorage.getItem(k);
        }
        catch {
            return null;
        } },
        set: (k, v) => { try {
            localStorage.setItem(k, v);
        }
        catch { /* private mode */ } },
    };
    let uid = 0;
    const ensureId = (el, prefix = 'dd') => el.id || (el.id = `${prefix}-${++uid}`);
    const stateList = (el) => (el.dataset['state'] ?? '').split(/\s+/);
    // ---- State switcher: ?state=<name> shows [data-state~="<name>"], hides the others. Uses the hidden attribute only.
    const params = new URLSearchParams(location.search);
    const state = params.get('state') || 'default';
    function applyState() {
        for (const el of $$('[data-state]'))
            el.hidden = !stateList(el).includes(state);
        document.documentElement.dataset['protoState'] = state;
    }
    const knownStates = () => ['default', ...new Set($$('[data-state]').flatMap(stateList).filter((s) => s !== 'default'))];
    // ---- Live region: exists from load; text written later so the first message is announced.
    let live;
    function ensureLive() {
        if (live)
            return live;
        live = document.createElement('div');
        live.id = 'dd-status';
        live.setAttribute('role', 'status');
        live.className = 'sr-only';
        document.body.append(live);
        return live;
    }
    function announce(text) {
        const region = ensureLive();
        region.textContent = '';
        setTimeout(() => { region.textContent = text; }, 60);
    }
    // ---- Toasts: visual only; the message is announced through the live region.
    function toast(text, { timeout = 6000 } = {}) {
        let stack = $('#dd-toasts');
        if (!stack) {
            stack = document.createElement('div');
            stack.id = 'dd-toasts';
            stack.className = 'toasts';
            document.body.append(stack);
        }
        const t = document.createElement('div');
        t.className = 'toast';
        t.setAttribute('aria-hidden', 'true');
        t.textContent = text;
        stack.append(t);
        announce(text);
        setTimeout(() => t.remove(), timeout);
    }
    // ---- Re-render with focus kept: focus never drops to body.
    function render(container, html, { focus } = {}) {
        const hadFocus = container.contains(document.activeElement) || document.activeElement === document.body;
        container.innerHTML = html;
        if (!hadFocus && !focus)
            return;
        let next = focus ? (typeof focus === 'string' ? $(focus, container) || $(focus) : focus) : null;
        next ||= $('h1, h2, h3, [data-focus-after-render]', container) || container;
        if (!next.matches('a[href], button, input, select, textarea, [tabindex]'))
            next.tabIndex = -1;
        next.focus({ preventScroll: reduced() });
    }
    // ---- Disabled with reason: aria-disabled + visible reason text.
    function disable(el, reason) {
        el.setAttribute('aria-disabled', 'true');
        if (reason) {
            let note = byId(el.dataset['reasonId']);
            if (!note) {
                note = document.createElement('p');
                note.className = 'meta reason';
                el.dataset['reasonId'] = ensureId(note, 'reason');
                el.insertAdjacentElement('afterend', note);
            }
            note.textContent = reason;
            const ids = new Set((el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
            ids.add(note.id);
            el.setAttribute('aria-describedby', [...ids].join(' '));
        }
    }
    function enable(el) {
        el.removeAttribute('aria-disabled');
        const note = byId(el.dataset['reasonId']);
        if (note) {
            const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((i) => i && i !== note.id);
            if (ids.length)
                el.setAttribute('aria-describedby', ids.join(' '));
            else
                el.removeAttribute('aria-describedby');
            note.remove();
            delete el.dataset['reasonId'];
        }
    }
    document.addEventListener('click', (e) => {
        const off = target(e)?.closest('[aria-disabled="true"]');
        if (off) {
            e.preventDefault();
            e.stopImmediatePropagation();
        }
    }, true);
    function scrollToEl(el) { el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' }); }
    // ---- Dialogs: native <dialog> (focus trapped by the browser); focus restored to the opener.
    function openDialog(dialog, opener = document.activeElement) {
        if (!dialog || dialog.open)
            return;
        dialog.showModal();
        dialog.addEventListener('close', () => { if ((opener instanceof HTMLElement || opener instanceof SVGElement) && opener.isConnected)
            opener.focus(); }, { once: true });
    }
    document.addEventListener('click', (e) => {
        const el = target(e);
        const open = el?.closest('[data-open-dialog]');
        if (open) {
            const dialog = byId(open.dataset['openDialog']);
            openDialog(dialog instanceof HTMLDialogElement ? dialog : null, open);
        }
        const close = el?.closest('[data-close-dialog]');
        if (close)
            close.closest('dialog')?.close(close.value || '');
        if (el instanceof HTMLDialogElement && el.dataset['lightDismiss'] !== undefined)
            el.close();
    });
    // ---- Menus: button[aria-haspopup=menu][aria-controls] + [role=menu] > [role=menuitem].
    const menuOf = (btn) => byId(btn.getAttribute('aria-controls'));
    function closeMenu(btn, focusBtn = false) {
        const menu = menuOf(btn);
        btn.setAttribute('aria-expanded', 'false');
        if (menu)
            menu.hidden = true;
        if (focusBtn)
            btn.focus();
    }
    function openMenu(btn, last = false) {
        const menu = menuOf(btn);
        if (!menu)
            return;
        $$('[aria-haspopup="menu"][aria-expanded="true"]').forEach((b) => b !== btn && closeMenu(b));
        btn.setAttribute('aria-expanded', 'true');
        menu.hidden = false;
        const items = $$('[role="menuitem"]:not([aria-disabled="true"])', menu);
        (last ? items.at(-1) : items[0])?.focus();
    }
    /** Index to move to for an arrow/Home/End key, or undefined for any other key. */
    const keyStep = (key, i, count, prev, next) => {
        const steps = { [next]: i + 1, [prev]: i - 1, Home: 0, End: count - 1 };
        return steps[key];
    };
    function initMenus() {
        for (const btn of $$('[aria-haspopup="menu"][aria-controls]')) {
            const menu = menuOf(btn);
            if (!menu)
                continue;
            menu.hidden = true;
            btn.setAttribute('aria-expanded', 'false');
            $$('[role="menuitem"]', menu).forEach((i) => { i.tabIndex = -1; });
            btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? closeMenu(btn) : openMenu(btn)));
            btn.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    openMenu(btn);
                }
                if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    openMenu(btn, true);
                }
            });
            menu.addEventListener('keydown', (e) => {
                const items = $$('[role="menuitem"]:not([aria-disabled="true"])', menu);
                const i = items.findIndex((x) => x === document.activeElement);
                const go = keyStep(e.key, i, items.length, 'ArrowUp', 'ArrowDown');
                if (go !== undefined) {
                    e.preventDefault();
                    items[(go + items.length) % items.length]?.focus();
                }
                if (e.key === 'Escape' || e.key === 'Tab')
                    closeMenu(btn, e.key === 'Escape');
            });
            menu.addEventListener('click', (e) => { if (target(e)?.closest('[role="menuitem"]'))
                closeMenu(btn, true); });
        }
        document.addEventListener('click', (e) => {
            const el = e.target instanceof Node ? e.target : null;
            for (const b of $$('[aria-haspopup="menu"][aria-expanded="true"]')) {
                if (!b.contains(el) && !menuOf(b)?.contains(el))
                    closeMenu(b);
            }
        });
    }
    // ---- Tabs: only with real tabpanels (role=tab + aria-controls).
    function initTabs() {
        for (const list of $$('[role="tablist"]')) {
            const tabs = $$('[role="tab"][aria-controls]', list);
            const firstTab = tabs[0];
            if (!firstTab)
                continue;
            const select = (tab, focus = false) => {
                for (const t of tabs) {
                    const on = t === tab;
                    t.setAttribute('aria-selected', String(on));
                    t.tabIndex = on ? 0 : -1;
                    const panel = byId(t.getAttribute('aria-controls'));
                    if (panel)
                        panel.hidden = !on;
                }
                if (focus)
                    tab.focus();
            };
            select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || firstTab);
            list.addEventListener('click', (e) => { const t = target(e)?.closest('[role="tab"]'); if (t)
                select(t); });
            list.addEventListener('keydown', (e) => {
                const i = tabs.findIndex((x) => x === document.activeElement);
                if (i < 0)
                    return;
                const go = keyStep(e.key, i, tabs.length, 'ArrowLeft', 'ArrowRight');
                const tab = go === undefined ? undefined : tabs[(go + tabs.length) % tabs.length];
                if (tab) {
                    e.preventDefault();
                    select(tab, true);
                }
            });
        }
    }
    // ---- Filters: aria-pressed buttons in role=group[data-filter]. Single choice unless data-multi.
    function initFilters() {
        for (const group of $$('[role="group"][data-filter]')) {
            const multi = group.hasAttribute('data-multi');
            group.addEventListener('click', (e) => {
                const b = target(e)?.closest('button[aria-pressed]');
                if (!b)
                    return;
                if (multi)
                    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
                else
                    for (const x of $$('button[aria-pressed]', group))
                        x.setAttribute('aria-pressed', String(x === b));
                const values = $$('button[aria-pressed="true"]', group).map((x) => x.value || (x.textContent ?? '').trim());
                group.dispatchEvent(new CustomEvent('dd:filter', { bubbles: true, detail: { name: group.dataset['filter'], values } }));
            });
        }
    }
    // ---- Filter panel: quick filters + removable chips + a grouped dialog with counts, all driving one list.
    // [data-filter-panel][data-filter-target="#list"][data-page-size] holds:
    //   role=group[data-filter="status"][data-multi] quick filters · [data-filter-chips] · dialog[data-filter-dialog] with
    //   checkboxes (name = facet, value) and an optional [data-filter-count] in each label · [data-filter-total] · [data-filter-clear]
    // Items: [data-filter-item] with one data-<facet> each (space-separated values). Any value within a facet, every facet at once.
    // Optional anywhere: [data-filter-empty="#list"], [data-show-more="#list"].
    function initFilterPanels() {
        for (const panel of $$('[data-filter-panel]')) {
            const targetSel = panel.dataset['filterTarget'] ?? '';
            const list = targetSel ? $(targetSel) : null;
            if (!list)
                continue;
            const items = $$('[data-filter-item]', list);
            const pageSize = Number(panel.dataset['pageSize']) || Infinity;
            let limit = pageSize;
            const chosen = new Map();
            const chips = $('[data-filter-chips]', panel);
            const boxes = $$('[data-filter-dialog] input[type="checkbox"]', panel);
            const quick = $$('[data-filter] button[aria-pressed]', panel);
            const facetOf = (b) => b.closest('[data-filter]')?.dataset['filter'] ?? '';
            const more = $$(`[data-show-more="${targetSel}"]`);
            const empties = $$(`[data-filter-empty="${targetSel}"]`);
            const has = (facet, value) => chosen.get(facet)?.has(value) ?? false;
            const toggle = (facet, value, on) => {
                const set = chosen.get(facet) ?? new Set();
                if (on)
                    set.add(value);
                else
                    set.delete(value);
                if (set.size)
                    chosen.set(facet, set);
                else
                    chosen.delete(facet);
            };
            const matches = (item, skip = '') => [...chosen].every(([facet, values]) => facet === skip || (item.dataset[facet] ?? '').split(/\s+/).some((v) => values.has(v)));
            const labelOf = (facet, value) => {
                const box = boxes.find((b) => b.name === facet && b.value === value);
                const button = quick.find((b) => facetOf(b) === facet && b.value === value);
                return box?.closest('label')?.querySelector('[data-filter-label]')?.textContent?.trim() || button?.textContent?.trim() || value;
            };
            const update = (say) => {
                const hits = items.filter((i) => matches(i));
                const shown = new Set(hits.slice(0, limit));
                for (const i of items)
                    i.hidden = !shown.has(i);
                for (const b of quick)
                    b.setAttribute('aria-pressed', String(has(facetOf(b), b.value)));
                for (const b of boxes) {
                    b.checked = has(b.name, b.value);
                    const count = b.closest('label')?.querySelector('[data-filter-count]');
                    if (count)
                        count.textContent = String(items.filter((i) => matches(i, b.name) && (i.dataset[b.name] ?? '').split(/\s+/).includes(b.value)).length);
                }
                if (chips) {
                    chips.replaceChildren(...[...chosen].flatMap(([facet, values]) => [...values].map((value) => {
                        const chip = document.createElement('button');
                        const text = labelOf(facet, value);
                        chip.type = 'button';
                        chip.className = 'filter-chip';
                        chip.dataset['facet'] = facet;
                        chip.value = value;
                        chip.textContent = text;
                        chip.setAttribute('aria-label', `Remove filter: ${text}`);
                        return chip;
                    })));
                    chips.hidden = !chosen.size;
                }
                for (const el of $$('[data-filter-clear]', panel))
                    el.hidden = !chosen.size;
                for (const el of $$('[data-filter-total]', panel))
                    el.textContent = String(hits.length);
                for (const el of empties)
                    el.hidden = hits.length > 0;
                for (const el of more)
                    el.hidden = hits.length <= limit;
                if (say)
                    announce(`${hits.length} of ${items.length} shown`);
                panel.dispatchEvent(new CustomEvent('dd:results', { bubbles: true, detail: { count: hits.length, total: items.length } }));
            };
            const opener = () => $('[data-open-dialog]', panel) ?? quick[0];
            const clear = () => { chosen.clear(); limit = pageSize; update(true); opener()?.focus(); };
            panel.addEventListener('dd:filter', () => { for (const b of quick)
                toggle(facetOf(b), b.value, b.getAttribute('aria-pressed') === 'true'); limit = pageSize; update(true); });
            panel.addEventListener('change', (e) => { const b = boxes.find((x) => x === e.target); if (b) {
                toggle(b.name, b.value, b.checked);
                limit = pageSize;
                update(true);
            } });
            chips?.addEventListener('click', (e) => {
                const chip = target(e)?.closest('button[data-facet]');
                if (!chip)
                    return;
                const index = $$('button', chips).findIndex((x) => x === chip);
                toggle(chip.dataset['facet'] ?? '', chip.value, false);
                update(true);
                const rest = $$('button', chips);
                (rest[Math.min(index, rest.length - 1)] ?? opener())?.focus();
            });
            for (const el of [...$$('[data-filter-clear]', panel), ...empties.flatMap((x) => $$('[data-filter-clear]', x))])
                el.addEventListener('click', clear);
            for (const el of more)
                el.addEventListener('click', () => {
                    const before = limit;
                    limit += pageSize;
                    update(true);
                    const first = items.filter((i) => !i.hidden)[before];
                    (first?.querySelector('a[href], button') ?? first)?.focus();
                });
            update(false);
        }
    }
    // ---- Listbox: role=listbox with role=option children; aria-activedescendant always valid.
    function initListboxes() {
        for (const box of $$('[role="listbox"]')) {
            if (box.tabIndex < 0)
                box.tabIndex = 0;
            const options = () => $$('[role="option"]:not([hidden])', box);
            options().forEach((o) => ensureId(o, 'opt'));
            const setActive = (o) => {
                options().forEach((x) => x.classList.toggle('is-active', x === o));
                if (o) {
                    box.setAttribute('aria-activedescendant', ensureId(o, 'opt'));
                    o.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
                }
                else
                    box.removeAttribute('aria-activedescendant');
            };
            const choose = (o) => {
                options().forEach((x) => x.setAttribute('aria-selected', String(x === o)));
                setActive(o);
                box.dispatchEvent(new CustomEvent('dd:select', { bubbles: true, detail: { id: o.id, value: o.dataset['value'] ?? (o.textContent ?? '').trim() } }));
            };
            box.addEventListener('keydown', (e) => {
                const list = options();
                const active = byId(box.getAttribute('aria-activedescendant'));
                const cur = active ? list.indexOf(active) : -1;
                const go = keyStep(e.key, cur, list.length, 'ArrowUp', 'ArrowDown');
                if (go !== undefined) {
                    e.preventDefault();
                    setActive(list[Math.max(0, Math.min(list.length - 1, go))]);
                }
                const chosen = list[cur];
                if ((e.key === 'Enter' || e.key === ' ') && chosen) {
                    e.preventDefault();
                    choose(chosen);
                }
            });
            box.addEventListener('click', (e) => { const o = target(e)?.closest('[role="option"]'); if (o) {
                box.focus();
                choose(o);
            } });
            box.addEventListener('focus', () => {
                if (!byId(box.getAttribute('aria-activedescendant')))
                    setActive(options().find((o) => o.getAttribute('aria-selected') === 'true') || options()[0]);
            });
            const sel = options().find((o) => o.getAttribute('aria-selected') === 'true');
            if (sel)
                box.setAttribute('aria-activedescendant', sel.id);
            else
                box.removeAttribute('aria-activedescendant');
        }
    }
    // ---- Copy: [data-copy="text"] or [data-copy-target="#id"].
    document.addEventListener('click', async (e) => {
        const b = target(e)?.closest('[data-copy], [data-copy-target]');
        if (!b)
            return;
        const sel = b.dataset['copyTarget'];
        const text = b.dataset['copy'] ?? (sel ? document.querySelector(sel)?.textContent : undefined) ?? '';
        try {
            await navigator.clipboard.writeText(text.trim());
        }
        catch {
            const ta = Object.assign(document.createElement('textarea'), { value: text.trim() });
            ta.setAttribute('aria-hidden', 'true');
            ta.className = 'sr-only';
            document.body.append(ta);
            ta.select();
            try {
                document.execCommand('copy');
            }
            catch { /* ignore */ }
            ta.remove();
        }
        announce(b.dataset['copied'] || 'Copied');
    });
    function initForms() {
        for (const form of $$('form[data-validate]')) {
            form.noValidate = true;
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                let first = null;
                for (const field of $$('input, select, textarea', form)) {
                    if (field.type === 'hidden' || field.type === 'submit')
                        continue;
                    const errId = `${ensureId(field, 'field')}-error`;
                    let err = document.getElementById(errId);
                    const ok = field.checkValidity();
                    if (ok)
                        field.removeAttribute('aria-invalid');
                    else
                        field.setAttribute('aria-invalid', 'true');
                    if (!ok) {
                        if (!err) {
                            err = Object.assign(document.createElement('p'), { id: errId, className: 'field-error' });
                            (field.closest('.field') || field.parentElement)?.append(err);
                        }
                        err.textContent = field.dataset['error'] || field.validationMessage;
                        const ids = new Set((field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
                        ids.add(errId);
                        field.setAttribute('aria-describedby', [...ids].join(' '));
                        first ||= field;
                    }
                    else if (err) {
                        err.remove();
                        const ids = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter((i) => i && i !== errId);
                        if (ids.length)
                            field.setAttribute('aria-describedby', ids.join(' '));
                        else
                            field.removeAttribute('aria-describedby');
                    }
                }
                if (first) {
                    first.focus();
                    announce('Check the highlighted fields');
                    return;
                }
                form.dispatchEvent(new CustomEvent('dd:submit', { bubbles: true }));
                const success = form.dataset['success'];
                if (success)
                    toast(success);
            });
        }
    }
    // ---- Theme: [data-theme-control] select (light/dark/system). Only present when the product allows a toggle.
    function initTheme() {
        const root = document.documentElement;
        const saved = store.get('dd-theme');
        if (saved === 'light' || saved === 'dark')
            root.dataset['theme'] = saved;
        for (const ctl of $$('select[data-theme-control]')) {
            ctl.value = saved || 'system';
            ctl.addEventListener('change', () => {
                if (ctl.value === 'system') {
                    delete root.dataset['theme'];
                    store.set('dd-theme', '');
                }
                else {
                    root.dataset['theme'] = ctl.value;
                    store.set('dd-theme', ctl.value);
                }
                announce(`Theme: ${ctl.options[ctl.selectedIndex]?.text ?? ctl.value}`);
            });
        }
    }
    // ---- Devbar: prototype-only state switcher. Hidden in screenshots and print ([data-proto-chrome]).
    function initDevbar() {
        const states = knownStates();
        if (states.length < 2 || document.body.hasAttribute('data-no-devbar'))
            return;
        const bar = document.createElement('details');
        bar.className = 'devbar';
        bar.setAttribute('data-proto-chrome', '');
        const id = 'dd-devbar-state';
        bar.innerHTML = `<summary>Prototype</summary><label for="${id}">State</label> <select id="${id}">${states.map((s) => `<option value="${s}"${s === state ? ' selected' : ''}>${s}</option>`).join('')}</select>`;
        bar.querySelector('select')?.addEventListener('change', (e) => {
            if (!(e.target instanceof HTMLSelectElement))
                return;
            const p = new URLSearchParams(location.search);
            if (e.target.value === 'default')
                p.delete('state');
            else
                p.set('state', e.target.value);
            location.search = p.toString(); // reload: JS-mutated chrome always resets
        });
        document.body.append(bar);
    }
    // ---- Global Escape closes open menus (dialogs handle their own).
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape')
            return;
        for (const b of $$('[aria-haspopup="menu"][aria-expanded="true"]'))
            closeMenu(b, true);
    });
    let started = false;
    function init() {
        if (started)
            return;
        started = true;
        applyState();
        ensureLive();
        initTheme();
        initMenus();
        initTabs();
        initFilters();
        initFilterPanels();
        initListboxes();
        initForms();
        initDevbar();
        document.dispatchEvent(new CustomEvent('dd:ready', { detail: { state } }));
    }
    window.DD = { state, states: knownStates, announce, toast, render, disable, enable, scrollTo: scrollToEl, openDialog };
    // A deferred script runs before DOMContentLoaded, while readyState is already "interactive". Starting then would fire
    // dd:ready before a deferred screens.js after this file could listen, so wait; "load" covers a late, injected app.js.
    if (document.readyState === 'complete')
        init();
    else {
        if (document.readyState === 'interactive')
            applyState(); // no flash of other states
        document.addEventListener('DOMContentLoaded', init);
        addEventListener('load', init);
    }
})();
