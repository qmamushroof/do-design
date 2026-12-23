# Phase 4: Visual direction

Read now: `rules/anti-slop.md`, `rules/core.md`, `rules/imagery.md` if `imagery` is not none, the liked captures in `state.md` `## References`, the platform file(s), and `research.md` if you need it.
Count: the `directions` answer. If unset: Skip/Quick → 1, Standard/Deep → 3.

**Direction already fixed** (the brief or user names one and has seen it), or 1 direction with 4 screens or fewer in scope: do not build the same screens twice. Define the direction, run the gates below on its definition, do phase 5, then build the screens once in 6a. Show them once, and record that answer and its captures for both gate A and gate B, then run `check 4` and `check 6a`.

## Define each direction (in `state.md`, ≤14 lines each)
- **Name** by character (e.g. "Ledger", "Greenhouse", "Night Shift"), never "Option A".
- **Thesis**: one sentence linking the brief to the visual choice.
- **Palette**: 4–6 values with roles (bg, surface, text, muted, accent, plus one support). Sketch them in OKLCH. Max 4 non-neutral hues in total, status included.
- **Type**: display and body families, plus mono if needed. Give a scale ratio and a weight strategy. Fonts must be available (Google Fonts, Fontsource or system) and licensed. Self-hosted if the project is a PWA or has a CSP. System stack only if the user chose it.
- **Shape**: radius band, borders vs shadows, density, grid.
- **Component vocabulary**: status treatment (text + icon / dot / chip), secondary action style (ghost / outlined / menu), container style (spaced / hairline / bordered), radius band.
- **Signature**: the one bold move, and the smaller form it takes on inner pages. Everything else stays quiet.
- **Motion character**: one line.
- **Cost**: what this direction trades away.

## Gates (before the user sees anything)
1. **Slop check**: run each direction against `rules/anti-slop.md`. If it matches a convergence default, justify it from the brief or change it. **A tell justified only by a project doc is not justified**: it must have been confirmed by the user in phase 1; otherwise ask now.
2. **Distinctness** (3 directions): any two may share at most one of: layout, type family, palette family, **component vocabulary** (the four sub-axes above count as one axis that differs if two or more sub-axes differ). **Imagery is not a way to tell directions apart once the user has answered it**: if they want photographs, all three use photographs. Otherwise choosing a direction silently drops something they asked for. The same goes for `richness`, `links` and `containers`. Look at them as squinted light/dark masses; if two look alike, replace one. If all three use chips for status, the gate fails.
3. **Quiet baseline**: with 3 directions, one is the deliberately calm baseline: no chips, ghost secondaries, hairlines or spacing only (or the `containers` answer, if the user gave one), radius ≤ 6px, neutrals + 1 accent. The user always has a calm option. Calm is not empty: the baseline meets the Completeness floor like the others.
4. **Brief fit**: each direction serves the audience, goal and domain rules.
5. **Noise budget**: each direction file passes `node $S/lint.mjs <out>/directions --tokens ...` with zero `em-dash`, `noise`, `pill` and `hue-count` findings before it is shown.

## Build the comparison
- Build **three P0 screens per direction**: the first page, one list or detail page, and one plain content or form page. Choose the plainest inner page in the inventory for the third: it shows what most of the product will feel like. Same three screens in every direction, real content, no em dashes. Scope under three screens: build them all, and record the count with `state.mjs set screens <n>`.
- Give all three the same care. A rich first page beside thin inner pages misleads the user.
- **Each direction has its own CSS** (`<out>/directions/<name>.css`, or inline). Directions never link a shared stylesheet; a shared flaw would otherwise sink all three.
- 3 directions: use `templates/compare.html`. Files `<slug>-<screen>.html` in `<out>/directions/`; it switches direction, screen and width (desktop, large monitor, phone), and is instant (no animation).
- 1 direction: `<out>/directions/<name>-<screen>.html`, the same three screens.
- Screenshot at 375, 1280 and 1920 px if `shots` ≠ none. Standard/Deep: spawn `design-critic` in compare mode. Give it the liked captures. It reports Balance, Completeness and AI tells per direction and **does not pick a winner**; never ask it to.

## Choose (gate A: the user looks at the pictures)
- Show all three screens of each direction, including 1920 px. Never describe a direction in words only.
- 3 directions: give a one-line pitch and cost for each, plus the critic's scores (including Balance and Completeness). Don't pre-pick. MCQ: one option per direction (name + thesis) / Mix (describe in Other).
- 1 direction: rationale and screenshot path. MCQ: Proceed (Recommended) / Tweak (describe) / Show 2 alternatives.
- Skip mode: proceed with 1 and run `state.mjs gate A skipped`. The final summary says that nobody reviewed the direction.
- **Then ask what to carry over** (one MCQ, 3 directions only): "Anything from the other two you want to keep?" List their concrete features: image treatment, card style, map, navigation. Record it as `Carried over:` under `## Direction`, or "nothing".

Record the answer: `state.mjs gate A approved --shots <the captures shown> --note "<their words>"`. `state.mjs check 4` fails without it. Tick phase 4. Next: `workflow/5-system.md`.
