# Phase 7: Verify

Write `<out>/audit.md` from `templates/audit.md`. Loop up to 3 passes. Each pass fixes blockers and majors, then **closes with a critic re-score** of the changed screens. A pass without a re-score is not a pass.

## Checks (run in parallel where possible)
1. **Lint**: `node $S/lint.mjs <prototype dir> --tokens <out>/tokens.json`.
2. **Contrast**: `node $S/contrast.mjs <out>/tokens.json`.
3. **Render**: needs `shots` ≠ none.
   - Playwright: `node $S/shoot.mjs <prototype dir> --out <out>/shots --sizes 375,768,1280 --zoom --consistency`. Then add `--dark` for one pass. For stack targets, start the dev server first and pass the URL.
   - Add `--states empty,loading,error` for screens that have states.
   - Browser tool: screenshot the same sizes manually, plus browser zoom 50%, 200% and 400% at 1280.
   - Blockers: console errors, blank main content, a state that shows nothing new, horizontal overflow (including at 200%/400% zoom), broken images, clipped or overlapping text at zoom. Majors: failed requests, focus without outline or shadow (check it visually), targets under 24px, frame inconsistency within an archetype.
   - **Look at the PNGs** of every reference screen and every state. A "0 blockers" report does not replace looking.
   - Non-browser surfaces add the "Verify" line of their platform file: a CLI runs piped, with `NO_COLOR=1` and `COLUMNS=40`; an editor extension is shot in Dark+, Light+ and High Contrast; a browser extension at its fixed popup and panel sizes. Zoom checks apply to HTML prototypes and webviews, not to real terminal output.
4. **Review**: spawn in parallel:
   - `design-critic` (full mode) with screenshot paths, `brief.md`, `DESIGN.md`, `rules/anti-slop.md`, and the `shoot.mjs --consistency` output.
   - `a11y-auditor` with prototype paths, the lint, contrast and shoot (zoom) output.
   - With no screenshots, the critic reviews code only and says so.

## Fixing
- Fix blockers and majors by severity. Re-run only the failed checks.
- **A fix that changes layout across more than one screen (page frame, alignment, navigation, palette, type, radius) is a design decision: ask the user one MCQ before applying it.**
- Fixes must not add noise: re-run `lint.mjs` after every fix batch.

## Pass criteria (all required)
- Lint and contrast clean; no render or zoom blockers.
- Critic: every rubric dimension ≥ 4/5, including Calm/noise and cross-screen Consistency, with originality and hierarchy ≥ 4.
- a11y: zero blockers or majors at the `a11y` target.

## Record
After every pass, append to `audit.md`: pass number, the critic scores table, the a11y counts, the shoot summary, findings fixed, findings deferred (each with a reason that is not "time"). **Handoff is blocked until the latest critic scores meet the criteria, or 3 passes are used up.** If 3 passes still fail, stop: list the remaining issues honestly in `audit.md` and in the final summary.

Tick phase 7. Next: `workflow/8-handoff.md`.
