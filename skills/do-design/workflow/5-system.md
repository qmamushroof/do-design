# Phase 5: Design system

The single source of truth is `<out>/tokens.json` (DTCG-style; format in `templates/tokens.json`). Generate everything else from it.

## 1. Tokens (three tiers)
- **Names**: if the project docs already name token roles (e.g. `brand` for the primary), keep their names. Add the template role as an alias (`"accent": { "$value": "{color.light.brand}" }`) so the docs need no renames. Record any unavoidable rename in `## Doc deltas`.
- **Primitive**: colour ramps in OKLCH. Steps 50–950 for the neutral, the accent and each status colour you keep. Tint the neutrals toward the accent hue (chroma 0.005–0.02), never pure grey. Max 4 non-neutral hues (`lint.mjs` `hue-count`).
- **Semantic**: `bg`, `surface`, `surface-raised`, `surface-sunken`, `skeleton`, `border`, `border-strong`, `text`, `text-muted`, `text-subtle`, `accent`, `accent-hover`, `accent-fg`, `focus`, `success|warning|danger|info` (+`-fg`, `-subtle`) as needed. Map light and dark separately. Dark mode is redesigned, not inverted: raise surfaces by lightness and desaturate the accent ~10%. `skeleton` must be visible against `bg` in both themes (contrast ≥ 1.3, checked by `contrast.mjs`).
- **Component**: only where a component diverges from the semantic tokens (e.g. `button-primary-bg`).
- **Type**: families; size scale from a ratio (apps 1.125–1.2, marketing 1.25–1.333, editorial up to 1.5). Web display sizes use `clamp()` with `rem` bounds so text zoom works. Line-height falls as size grows: body 1.5–1.65, headings 1.05–1.25. Letter-spacing −0.01 to −0.03em at display sizes. 3–4 weights max, and `weight.*` lists exactly the weights shipped per family (`lint.mjs` `font-weight-shipped`).
- **Space**: base 4 → 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128.
- **Radius** (dense tools 3–6px; pill only for avatars, dots, switches), **border width**, **elevation** (2–4 layered shadows tinted with the bg hue), **z-index**, **motion** (durations 100/150/200/300/500, easings: standard, enter, exit), **breakpoints**, **layout** (`page` max-width 1080–1200px for single-column pages, `prose`, `sidebar`, `gutter`).

## 2. Generate and verify
1. `node $S/tokens.mjs <out>/tokens.json <out>` (add `--tailwind` for Tailwind v4 targets; add `--no-theme-attr` if a doc constraint forbids a manual theme toggle). It also writes `tokens.meta.html` with the `theme-color` metas.
2. `node $S/contrast.mjs <out>/tokens.json`. Fix failures in `tokens.json` and regenerate. Zero failures is required. Use `--md` when a doc needs the full table.
3. Stack target: wire the tokens into the stack's theme (Tailwind `@theme`, a CSS vars import, a MUI/Chakra theme, a Flutter `ThemeData`, a SwiftUI asset catalog/extension). Reference the generated values; don't re-type them.
4. Host-themed surfaces: a CLI maps semantic colour tokens to ANSI roles (record the mapping in `DESIGN.md`); an editor extension aliases them to host variables (`--vscode-*`) with the generated values as fallbacks; a chat app uses the host's styling and needs only content tokens (voice, structure). Contrast still runs on the fallbacks.

## 3. Components
- Inventory = the union of the "Key components" column in `brief.md`, plus the required shell components: `.page`, `.page-wide`, `.page-head` (title left; actions right, ordered ghost, ghost, ⋯, primary), numbered list, empty state, notice, section heading, status (icon + word), card, feature (text beside an artifact), media and cover (`rules/imagery.md`), filter panel when a list has filters. Don't build a generic kit.
- Each component specifies: anatomy, variants (explicit; no boolean-prop soup), sizes, and states: default, hover, focus-visible, active, disabled (with reason), loading, invalid, selected (as applicable). Also its tokens and a11y role/keyboard (patterns from `rules/accessibility.md`).
- Platform conventions come from `platforms/<p>.md`. Page frame from `platforms/web.md` "Page frame" and the `frame` answer (skip the frame for CLI, editor extension and chat surfaces; their host sets it).

## 4. Document
- `<out>/DESIGN.md` from `templates/DESIGN.md`: principles (3, specific), token tables, type specimen, page frame, component specs, noise budget, completeness floor, link style, image roles, do/don't pairs. It holds current rules only and stays under 16 KB, with no history (`lint.mjs` rule `design-size`), so an agent can follow it.
- `<out>/system.html` (or a stack route): a live gallery of tokens and every component state, in light and dark, including the page frames and page head. It loads the prototype's own `tokens.css`, `app.css` and `app.js`. After phase 6 it shows the real components: the same classes and render functions, or embedded pages. A hand-made copy drifts and misleads.

Tick phase 5. Next: `workflow/6-build.md`.
