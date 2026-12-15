# Phase 2: Research

Start this right after interview round 1. It runs in the background while the remaining rounds go on.

## Spawn `design-researcher` with
- Brief (2–3 lines), product type, platform, audience, goal.
- Domain card path(s), and the "Research seeds" section pasted in.
- Platform and pattern file paths (`platforms/<p>.md`, `patterns/<p>.md`) when chosen, so exemplars cover the surface and interaction model.
- User references (`refs`) and anything to avoid (`avoid`), if known.
- `state.md` `## Doc constraints` (pasted) and the `scope_docs:` file paths. Recommendations must stay inside them.
- `shots` tool mode from `state.md`, and output paths `<out>/research.md`, `<out>/research/`.
- Exemplar minimum N: Skip mode or Quick 4, Standard 6, Deep 8 plus competitors. N means inspected with screenshots, not just named.

## When it returns
- Read only its summary of 15 lines or fewer. Open `research.md` only when phase 4 needs detail.
- Check: `research.md` lists N exemplars with screenshot paths (or a stated reason per gap). If fewer than N and web tools work, send it back once to fill the gap.
- Discard any recommendation listed under "Out of scope". Never carry one into the brief.
- Write 3–5 takeaways with `state.mjs append Research`:
  - Convergence: what everyone in the space does. Treat it as the baseline to meet or deliberately beat.
  - Standouts: specific moves by the best products, with the principle behind each.
  - Calm: how the calmest exemplars style status, secondary actions and containers (feeds phase 4 component vocabulary).
  - Gaps: opportunities nobody serves well.

## Rules
- Borrow principles, never layouts, branding, copy or assets. The result must not be recognisable as any one product.
- No research possible (offline, no web tools) → rely on the domain card research seeds and your own knowledge of named products, write `research.md` headed "Offline: no screenshots", and say so in `state.md`.

Tick phase 2. Next: `workflow/3-strategy.md`. Wait for the interview to finish; research can still be running.
