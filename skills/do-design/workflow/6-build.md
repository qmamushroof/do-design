# Phase 6: Build prototype

Two parts with a stop between them: **6a** builds the reference screens, the user looks at them (gate B), then **6b** builds the rest.

Read now: `rules/content.md`, `rules/motion.md`, `rules/accessibility.md` (including "Zoom" and "Patterns") and `rules/anti-slop.md` "Completeness floor", plus `rules/imagery.md` if any screen carries images. Tick each in `state.md`; `state.mjs check 6a` fails otherwise. Keep `DESIGN.md` as your contract.

## Structure
- **Static target** (`<out>/prototype/`):
  - **Copy `templates/prototype/` first** (`app.js`, `app.css`, `index.html`, `example*.html`); `smoke.mjs` stays in `scripts/`. Extend it; do not rewrite it. `app.js` already provides tested state switching (the `hidden` attribute only), theme, dialogs, menus, toasts, tabs, filters, filter panel (quick filters, removable chips, dialog with counts, "show more"), listbox, copy, disabled-with-reason, live regions, re-render focus and the devbar. Add product behaviour in a separate `screens.js` or per-screen `<script>`.
  - `index.html`: screen map (links to every screen and state).
  - One `<screen>.html` per screen, **with its content in the HTML**. Scripts add behaviour; they do not write whole pages. Pages written by scripts cannot be linted from source (`markup-unchecked`). Set `data-page-type="<job>"` on `<main>`. Build from `example.html` (single column, browse), `example-tool.html` (tool view) or `example-terminal.html` (CLI transcript). Delete the examples you don't use, and their rows in `index.html`.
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

## 6a: reference screens
1. **Shell**: before any screen, `app.css` defines and `system.html` shows `.page` (centred single-column frame), `.page-wide` (tool frame), `.page-head` (title left, actions right, order: ghost, ghost, ⋯, primary), numbered list, empty state, notice, section heading, status. The template has them; restyle with tokens.
2. Shared components (from `system.html`).
3. **References per page type**: open the 2 or 3 liked captures for each job (`state.md` `## References`). Write in `brief.md`, one line per job, the principle each screen takes from which capture ("key facts beside the title, from <file>"). Principles, never layouts or assets. No captures (Skip, offline): use the domain card's must-have patterns for that job instead, and compare with the richest page of this product.
4. **Reference screens: one per job** in the inventory (browse, detail, read, decide, fill in, look up, manage), fully finished with real content and enough data. Not one per width: pages with different jobs do not share a template. They set the bar for everything after them.
5. Check them: `node $S/shoot.mjs <screens> --out <out>/shots/reference --full --zoom --dark --dom <out>/shots/reference/dom`, then `node $S/lint.mjs <prototype> --rendered <out>/shots/reference/dom --tokens <out>/tokens.json`. Put each capture beside its references and answer the first view question. Fix what looks unfinished **before** showing it.

### Gate B (hard stop: do not start 6b, not even in the background)
- Show every reference screen at 375, 1280 and 1920 px, light and dark. Lead with the plainest one, not the best one.
- Ask one MCQ: Approve, build the rest like this / Adjust (say what) / Change direction. Then ask what still looks empty, crowded or wrong.
- Adjust: change it, capture it again, ask again. Apply an answer about one screen to the others only after asking.
- Record it: `state.mjs gate B approved --shots <captures shown> --note "<their words>"`. Then `state.mjs check 6a`. A ticked box does not replace the answer, and the answer must be the user's: never record one they did not give.
- Skip mode: `state.mjs gate B skipped`. The final summary says that the screens were not reviewed.

## 6b: the rest
1. The remaining screens, **in waves** by priority. A wave has at most 12 screens. With more than 4 screens, spawn `screen-builder` agents in parallel, 2–3 screens each, grouped by job. Give each: paths to `DESIGN.md`, `tokens.css`, `app.css`, `app.js`, the approved reference screen for its job **and its captures**, the 2 or 3 liked captures for that job, the line from `brief.md` on what to take from them, the gate B note, its inventory rows (with First view), the content model, `.do-design/rules.md`, and `state.md` `## Doc constraints`. They must not edit shared files. They report proposed components and `GAP:` lines.
2. **Merge** (mandatory after builders return): review every `/* PROPOSED` block. Merge it into `app.css` as a shared component, or replace it with an existing one. Near-duplicates (numbered steps, cards, page heads, filters) collapse into one. Zero `PROPOSED` markers remain (`lint.mjs` rule `proposed-left` errors). Copy every `GAP:` into `state.md` `## Open questions`. Then run `node $S/shoot.mjs <prototype> --out <out>/shots/wave-<n> --consistency --sheet` and fix every screen whose frame differs from its page type.
3. **Look at the contact sheet.** Which three screens look least finished beside the reference screens? Fix those before anyone else sees them.
4. **Gate C** (more than 12 screens in scope): show the contact sheet after each wave and ask: Continue / Fix these first. Record it with `state.mjs gate C ...`. The next wave does not start before the answer.
5. Point `system.html` at the real components (see phase 5, section 4).

## Every screen
- All states from the inventory, real content, responsive at 375/768/1280/1920 with no horizontal scroll, keyboard reachability with a visible focus ring.
- Meets the Completeness floor: the First view from the inventory is really there.
- Lists have at least two pages of records, and every total matches the data (`rules/content.md`).
- Survives browser zoom 25–400% and text zoom 200% (`rules/accessibility.md` "Zoom").
- Uses `.page` or `.page-wide` and `.page-head`; never sets its own width or head layout.
- Within the noise budget (`rules/anti-slop.md`). No em dashes, including copy taken from docs.
- Semantic HTML: landmarks, one `h1`, labelled controls, `alt` text.
- Only token values. No raw hex, px off the scale, or ad-hoc shadows.

Tick phases 6a and 6b; `state.mjs check 6` covers both. Next: `workflow/7-verify.md`.
