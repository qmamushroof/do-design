# Phase 6: Build prototype

Read now: `rules/content.md`, `rules/motion.md` and `rules/accessibility.md` (all three, including the "Zoom" and "Patterns" sections). Tick each in `state.md`; `state.mjs check 6` fails otherwise. Keep `DESIGN.md` as your contract.

## Structure
- **Static target** (`<out>/prototype/`):
  - **Copy `templates/prototype/` first** (`app.js`, `app.css`, `index.html`, `example.html`, `smoke.mjs`). Extend it; do not rewrite it. `app.js` already provides tested state switching (the `hidden` attribute only), theme, dialogs, menus, toasts, tabs, filters, listbox, copy, disabled-with-reason, live regions, re-render focus and the devbar. Add product behaviour in a separate `screens.js` or per-screen `<script>`.
  - `index.html`: screen map (links to every screen and state).
  - One `<screen>.html` per screen, built from `example.html` (single column), `example-tool.html` (tool view) or `example-terminal.html` (CLI transcript). Delete the examples you don't use, and their rows in `index.html`.
  - `tokens.css` and `tokens.meta.html` (generated; copy or link them; paste the metas into each page head).
  - Icons: one set, via `<script src="https://code.iconify.design/iconify-icon/2.1.0/iconify-icon.min.js">`, then `<iconify-icon icon="<set>:<name>">`. Or an inline SVG sprite. Self-hosted only for PWA/CSP projects.
  - Fonts: Google Fonts or Fontsource links with `display=swap` and preconnect. **If the project is a PWA, offline-first or has a CSP, use local files** (`@fontsource` or `/fonts`) only, and list the exact weight files to precache in the handoff. Load only the weights in `tokens.json`.
- **Stack target**: an isolated route or folder. Reuse existing components where they meet the spec; otherwise build them in `prototype/components/`. Port the behaviours of `templates/prototype/app.js` (same a11y patterns). Use project conventions (TS, lint rules, file naming).
- **Any non-web surface** (mobile, desktop, email, CLI, extensions, chat app, watch, TV, car, voice, XR, kiosk, game UI, OS surfaces): follow the "Prototype" line of `platforms/<p>.md` (device frame, window chrome, table email, terminal transcript from `templates/prototype/example-terminal.html`, safe zones, spec files).
- **Patterns**: apply each chosen `patterns/<p>.md`. Realtime screens start from `templates/prototype/example-live.html` (connection status, data-as-of, pause on hover, no reduced-motion flash).

## Behaviour (from the template; extend, never weaken)
- Real navigation: every link and button goes somewhere or does something. No `href="#"`.
- State switcher: `?state=empty|loading|error|edge` shows `[data-state="<name>"]` blocks via the `hidden` attribute. The devbar reloads with `?state=` so JS-mutated chrome always resets. The devbar carries `data-proto-chrome`.
- Theme toggle (light/dark/system), persisted in `localStorage`, **only if no doc constraint forbids it**. Otherwise follow the system preference only.
- Core flows interactive: form validation, tabs, dialogs (focus-trapped, Esc closes, focus restored), menus, toasts, optimistic updates.

## Order
1. **Shell**: before any screen, `app.css` defines and `system.html` shows `.page` (centred single-column frame), `.page-wide` (tool frame), `.page-head` (title left, actions right, order: ghost, ghost, ⋯, primary), numbered list, empty state, notice, section heading, status. The template has them; restyle with tokens.
2. Shared components (from `system.html`).
3. **Reference screens: one per layout archetype** in the inventory (e.g. one single-column, one tool view), fully finished. They set the bar. Run `lint.mjs` and `shoot.mjs --zoom` on them before step 4.
4. The remaining screens, by priority. With more than 4, spawn `screen-builder` agents in parallel, 2–3 screens each, grouped by archetype. Give each: paths to `DESIGN.md`, `tokens.css`, `app.css`, `app.js`, the reference screen for its archetype, its inventory rows, the content model, and `state.md` `## Doc constraints`. They must not edit shared files. They report proposed components and `GAP:` lines.
5. **Merge** (mandatory after builders return): review every `/* PROPOSED` block. Merge it into `app.css` as a shared component, or replace it with an existing one. Near-duplicates (numbered steps, cards, page heads, filters) collapse into one. Zero `PROPOSED` markers remain (`lint.mjs` rule `proposed-left` errors). Copy every `GAP:` into `state.md` `## Open questions`. Then run `node $S/shoot.mjs <prototype> --consistency` and fix every screen whose frame differs from its archetype.

## Every screen
- All states from the inventory, real content, responsive at 375/768/1280+ with no horizontal scroll, keyboard reachability with a visible focus ring.
- Survives browser zoom 50–400% and text zoom 200% (`rules/accessibility.md` "Zoom").
- Uses `.page` or `.page-wide` and `.page-head`; never sets its own width or head layout.
- Within the noise budget (`rules/anti-slop.md`). No em dashes, including copy taken from docs.
- Semantic HTML: landmarks, one `h1`, labelled controls, `alt` text.
- Only token values. No raw hex, px off the scale, or ad-hoc shadows.

Tick phase 6. Next: `workflow/7-verify.md`.
