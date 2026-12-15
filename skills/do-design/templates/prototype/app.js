/* do-design prototype shell. Copy, then extend in screens.js; do not rewrite.
   Tested by scripts/smoke.mjs. Every pattern here follows rules/accessibility.md "Patterns".
   Public API: window.DD = { state, announce, toast, render, disable, enable, scrollTo, openDialog } */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };
  let uid = 0;
  const ensureId = (el, prefix = 'dd') => el.id || (el.id = `${prefix}-${++uid}`);

  // ---- State switcher: ?state=<name> shows [data-state~="<name>"], hides the others. Uses the hidden attribute only.
  const params = new URLSearchParams(location.search);
  const state = params.get('state') || 'default';
  function applyState() {
    for (const el of $$('[data-state]')) el.hidden = !el.dataset.state.split(/\s+/).includes(state);
    document.documentElement.dataset.protoState = state;
  }
  const knownStates = () => ['default', ...new Set($$('[data-state]').flatMap((el) => el.dataset.state.split(/\s+/)).filter((s) => s !== 'default'))];

  // ---- Live region: exists from load; text written later so the first message is announced.
  let live;
  function ensureLive() {
    if (live) return live;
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
    if (!hadFocus && !focus) return;
    let target = focus ? (typeof focus === 'string' ? $(focus, container) || $(focus) : focus) : null;
    target ||= $('h1, h2, h3, [data-focus-after-render]', container) || container;
    if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) target.tabIndex = -1;
    target.focus({ preventScroll: reduced() });
  }

  // ---- Disabled with reason: aria-disabled + visible reason text.
  function disable(el, reason) {
    el.setAttribute('aria-disabled', 'true');
    if (reason) {
      let note = el.dataset.reasonId && document.getElementById(el.dataset.reasonId);
      if (!note) {
        note = document.createElement('p');
        note.className = 'meta reason';
        el.dataset.reasonId = ensureId(note, 'reason');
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
    const note = el.dataset.reasonId && document.getElementById(el.dataset.reasonId);
    if (note) {
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((i) => i && i !== note.id);
      ids.length ? el.setAttribute('aria-describedby', ids.join(' ')) : el.removeAttribute('aria-describedby');
      note.remove();
      delete el.dataset.reasonId;
    }
  }
  document.addEventListener('click', (e) => {
    const off = e.target.closest('[aria-disabled="true"]');
    if (off) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  function scrollToEl(el) { el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' }); }

  // ---- Dialogs: native <dialog> (focus trapped by the browser); focus restored to the opener.
  function openDialog(dialog, opener = document.activeElement) {
    if (!dialog || dialog.open) return;
    dialog.showModal();
    dialog.addEventListener('close', () => opener?.isConnected && opener.focus(), { once: true });
  }
  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open-dialog]');
    if (open) openDialog(document.getElementById(open.dataset.openDialog), open);
    const close = e.target.closest('[data-close-dialog]');
    if (close) close.closest('dialog')?.close(close.value || '');
    if (e.target instanceof HTMLDialogElement && e.target.dataset.lightDismiss !== undefined) e.target.close();
  });

  // ---- Menus: button[aria-haspopup=menu][aria-controls] + [role=menu] > [role=menuitem].
  function closeMenu(btn, focusBtn) {
    const menu = document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', 'false');
    if (menu) menu.hidden = true;
    if (focusBtn) btn.focus();
  }
  function openMenu(btn, last) {
    const menu = document.getElementById(btn.getAttribute('aria-controls'));
    if (!menu) return;
    $$('[aria-haspopup="menu"][aria-expanded="true"]').forEach((b) => b !== btn && closeMenu(b));
    btn.setAttribute('aria-expanded', 'true');
    menu.hidden = false;
    const items = $$('[role="menuitem"]:not([aria-disabled="true"])', menu);
    (last ? items.at(-1) : items[0])?.focus();
  }
  function initMenus() {
    for (const btn of $$('[aria-haspopup="menu"][aria-controls]')) {
      const menu = document.getElementById(btn.getAttribute('aria-controls'));
      if (!menu) continue;
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      $$('[role="menuitem"]', menu).forEach((i) => { i.tabIndex = -1; });
      btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? closeMenu(btn) : openMenu(btn)));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); openMenu(btn); }
        if (e.key === 'ArrowUp') { e.preventDefault(); openMenu(btn, true); }
      });
      menu.addEventListener('keydown', (e) => {
        const items = $$('[role="menuitem"]:not([aria-disabled="true"])', menu);
        const i = items.indexOf(document.activeElement);
        const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
        if (go !== undefined) { e.preventDefault(); items[(go + items.length) % items.length]?.focus(); }
        if (e.key === 'Escape' || e.key === 'Tab') closeMenu(btn, e.key === 'Escape');
      });
      menu.addEventListener('click', (e) => { if (e.target.closest('[role="menuitem"]')) closeMenu(btn, true); });
    }
    document.addEventListener('click', (e) => {
      for (const b of $$('[aria-haspopup="menu"][aria-expanded="true"]')) {
        const menu = document.getElementById(b.getAttribute('aria-controls'));
        if (!b.contains(e.target) && !menu?.contains(e.target)) closeMenu(b);
      }
    });
  }

  // ---- Tabs: only with real tabpanels (role=tab + aria-controls).
  function initTabs() {
    for (const list of $$('[role="tablist"]')) {
      const tabs = $$('[role="tab"][aria-controls]', list);
      if (!tabs.length) continue;
      const select = (tab, focus) => {
        for (const t of tabs) {
          const on = t === tab;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          const panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        }
        if (focus) tab.focus();
      };
      select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
      list.addEventListener('click', (e) => { const t = e.target.closest('[role="tab"]'); if (t) select(t); });
      list.addEventListener('keydown', (e) => {
        const i = tabs.indexOf(document.activeElement);
        if (i < 0) return;
        const go = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (go !== undefined) { e.preventDefault(); select(tabs[(go + tabs.length) % tabs.length], true); }
      });
    }
  }

  // ---- Filters: aria-pressed buttons in role=group[data-filter]. Single choice unless data-multi.
  function initFilters() {
    for (const group of $$('[role="group"][data-filter]')) {
      const multi = group.hasAttribute('data-multi');
      group.addEventListener('click', (e) => {
        const b = e.target.closest('button[aria-pressed]');
        if (!b) return;
        if (multi) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
        else for (const x of $$('button[aria-pressed]', group)) x.setAttribute('aria-pressed', String(x === b));
        const values = $$('button[aria-pressed="true"]', group).map((x) => x.value || x.textContent.trim());
        group.dispatchEvent(new CustomEvent('dd:filter', { bubbles: true, detail: { name: group.dataset.filter, values } }));
      });
    }
  }

  // ---- Listbox: role=listbox with role=option children; aria-activedescendant always valid.
  function initListboxes() {
    for (const box of $$('[role="listbox"]')) {
      if (box.tabIndex < 0) box.tabIndex = 0;
      const options = () => $$('[role="option"]:not([hidden])', box);
      options().forEach((o) => ensureId(o, 'opt'));
      const setActive = (o) => {
        options().forEach((x) => x.classList.toggle('is-active', x === o));
        if (o) { box.setAttribute('aria-activedescendant', ensureId(o, 'opt')); o.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }
        else box.removeAttribute('aria-activedescendant');
      };
      const choose = (o) => {
        options().forEach((x) => x.setAttribute('aria-selected', String(x === o)));
        setActive(o);
        box.dispatchEvent(new CustomEvent('dd:select', { bubbles: true, detail: { id: o.id, value: o.dataset.value ?? o.textContent.trim() } }));
      };
      box.addEventListener('keydown', (e) => {
        const list = options();
        const cur = list.indexOf(document.getElementById(box.getAttribute('aria-activedescendant')));
        const go = { ArrowDown: cur + 1, ArrowUp: cur - 1, Home: 0, End: list.length - 1 }[e.key];
        if (go !== undefined) { e.preventDefault(); setActive(list[Math.max(0, Math.min(list.length - 1, go))]); }
        if ((e.key === 'Enter' || e.key === ' ') && cur >= 0) { e.preventDefault(); choose(list[cur]); }
      });
      box.addEventListener('click', (e) => { const o = e.target.closest('[role="option"]'); if (o) { box.focus(); choose(o); } });
      box.addEventListener('focus', () => {
        if (!document.getElementById(box.getAttribute('aria-activedescendant') || '')) setActive(options().find((o) => o.getAttribute('aria-selected') === 'true') || options()[0]);
      });
      const sel = options().find((o) => o.getAttribute('aria-selected') === 'true');
      if (sel) box.setAttribute('aria-activedescendant', sel.id); else box.removeAttribute('aria-activedescendant');
    }
  }

  // ---- Copy: [data-copy="text"] or [data-copy-target="#id"].
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy], [data-copy-target]');
    if (!b) return;
    const text = b.dataset.copy ?? document.querySelector(b.dataset.copyTarget)?.textContent ?? '';
    try { await navigator.clipboard.writeText(text.trim()); } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text.trim() });
      ta.setAttribute('aria-hidden', 'true'); ta.className = 'sr-only';
      document.body.append(ta); ta.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    }
    announce(b.dataset.copied || 'Copied');
  });

  // ---- Forms: [data-validate] uses native constraints, inline errors, focus first invalid.
  function initForms() {
    for (const form of $$('form[data-validate]')) {
      form.noValidate = true;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let first = null;
        for (const field of $$('input, select, textarea', form)) {
          if (field.type === 'hidden' || field.type === 'submit') continue;
          const errId = `${ensureId(field, 'field')}-error`;
          let err = document.getElementById(errId);
          const ok = field.checkValidity();
          field.toggleAttribute('aria-invalid', !ok);
          if (!ok) {
            if (!err) {
              err = Object.assign(document.createElement('p'), { id: errId, className: 'field-error' });
              (field.closest('.field') || field.parentElement).append(err);
            }
            err.textContent = field.dataset.error || field.validationMessage;
            const ids = new Set((field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean)); ids.add(errId);
            field.setAttribute('aria-describedby', [...ids].join(' '));
            first ||= field;
          } else if (err) {
            err.remove();
            const ids = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter((i) => i && i !== errId);
            ids.length ? field.setAttribute('aria-describedby', ids.join(' ')) : field.removeAttribute('aria-describedby');
          }
        }
        if (first) { first.focus(); announce('Check the highlighted fields'); return; }
        form.dispatchEvent(new CustomEvent('dd:submit', { bubbles: true }));
        if (form.dataset.success) toast(form.dataset.success);
      });
    }
  }

  // ---- Theme: [data-theme-control] select (light/dark/system). Only present when the product allows a toggle.
  function initTheme() {
    const saved = store.get('dd-theme');
    if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
    for (const ctl of $$('select[data-theme-control]')) {
      ctl.value = saved || 'system';
      ctl.addEventListener('change', () => {
        if (ctl.value === 'system') { delete document.documentElement.dataset.theme; store.set('dd-theme', ''); }
        else { document.documentElement.dataset.theme = ctl.value; store.set('dd-theme', ctl.value); }
        announce(`Theme: ${ctl.options[ctl.selectedIndex].text}`);
      });
    }
  }

  // ---- Devbar: prototype-only state switcher. Hidden in screenshots and print ([data-proto-chrome]).
  function initDevbar() {
    const states = knownStates();
    if (states.length < 2 || document.body.hasAttribute('data-no-devbar')) return;
    const bar = document.createElement('details');
    bar.className = 'devbar';
    bar.setAttribute('data-proto-chrome', '');
    const id = 'dd-devbar-state';
    bar.innerHTML = `<summary>Prototype</summary><label for="${id}">State</label> <select id="${id}">${states.map((s) => `<option value="${s}"${s === state ? ' selected' : ''}>${s}</option>`).join('')}</select>`;
    bar.querySelector('select').addEventListener('change', (e) => {
      const p = new URLSearchParams(location.search);
      e.target.value === 'default' ? p.delete('state') : p.set('state', e.target.value);
      location.search = p.toString(); // reload: JS-mutated chrome always resets
    });
    document.body.append(bar);
  }

  // ---- Global Escape closes open menus (dialogs handle their own).
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const b of $$('[aria-haspopup="menu"][aria-expanded="true"]')) closeMenu(b, true);
  });

  function init() {
    applyState();
    ensureLive();
    initTheme();
    initMenus();
    initTabs();
    initFilters();
    initListboxes();
    initForms();
    initDevbar();
    document.dispatchEvent(new CustomEvent('dd:ready', { detail: { state } }));
  }

  window.DD = { state, states: knownStates, announce, toast, render, disable, enable, scrollTo: scrollToEl, openDialog };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
