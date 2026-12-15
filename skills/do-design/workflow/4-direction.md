# Phase 4: Visual direction

Read now: `rules/anti-slop.md`, `rules/core.md`, the platform file(s), and `research.md` if you need it.
Count: the `directions` answer. If unset: Skip/Quick → 1, Standard/Deep → 3.

## Define each direction (in `state.md`, ≤14 lines each)
- **Name** by character (e.g. "Ledger", "Greenhouse", "Night Shift"), never "Option A".
- **Thesis**: one sentence linking the brief to the visual choice.
- **Palette**: 4–6 values with roles (bg, surface, text, muted, accent, plus one support). Sketch them in OKLCH. Max 4 non-neutral hues in total, status included.
- **Type**: display and body families, plus mono if needed. Give a scale ratio and a weight strategy. Fonts must be available (Google Fonts, Fontsource or system) and licensed. Self-hosted if the project is a PWA or has a CSP. System stack only if the user chose it.
- **Shape**: radius band, borders vs shadows, density, grid.
- **Component vocabulary**: status treatment (text + icon / dot / chip), secondary action style (ghost / outlined / menu), container style (spaced / hairline / bordered), radius band.
- **Signature**: the one bold move. Everything else stays quiet.
- **Motion character**: one line.
- **Cost**: what this direction trades away.

## Gates (before the user sees anything)
1. **Slop check**: run each direction against `rules/anti-slop.md`. If it matches a convergence default, justify it from the brief or change it. **A tell justified only by a project doc is not justified**: it must have been confirmed by the user in phase 1; otherwise ask now.
2. **Distinctness** (3 directions): any two may share at most one of: layout, type family, palette family, imagery, **component vocabulary** (the four sub-axes above count as one axis that differs if two or more sub-axes differ). Look at them as squinted light/dark masses; if two look alike, replace one. If all three use chips for status, the gate fails.
3. **Quiet baseline**: with 3 directions, one is the deliberately calm baseline: no chips, ghost secondaries, hairlines or spacing only, radius ≤ 6px, neutrals + 1 accent. The user always has a calm option.
4. **Brief fit**: each direction serves the audience, goal and domain rules.
5. **Noise budget**: each direction file passes `node $S/lint.mjs <out>/directions --tokens ...` with zero `em-dash`, `noise`, `pill` and `hue-count` findings before it is shown.

## Build the comparison
- Build the single most representative P0 screen (hero or main dashboard) per direction, with real content and no em dashes.
- **Each direction has its own CSS** (`<out>/directions/<name>.css`, or inline). Directions never link a shared stylesheet; a shared flaw would otherwise sink all three.
- 3 directions: use `templates/compare.html`. One file per direction in `<out>/directions/`; switching is instant (no animation).
- 1 direction: one file, `<out>/directions/<name>.html`.
- Screenshot at desktop and mobile if `shots` ≠ none. Standard/Deep: spawn `design-critic` in compare mode. It reports Calm/noise and AI tells per direction and **does not pick a winner**; never ask it to.

## Choose
- 3 directions: give a one-line pitch and cost for each, plus the critic's scores (including Calm/noise). Don't pre-pick. MCQ: one option per direction (name + thesis) / Mix (describe in Other).
- 1 direction: rationale and screenshot path. MCQ: Proceed (Recommended) / Tweak (describe) / Show 2 alternatives.
- Skip mode: proceed with 1 and note it.

Record the chosen direction with `state.mjs`. Tick phase 4. Next: `workflow/5-system.md`.
