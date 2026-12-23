# Phase 7: Verify

Write `<out>/audit.md` from `templates/audit.md`. Loop up to 3 passes. **Each pass writes to its own folder** (`<out>/shots/pass-<n>`): the critic needs the previous captures to justify a raised score, and a second run into the same folder overwrites them. Each pass fixes blockers and majors, then **closes with a critic re-score**. Balance, Completeness and Consistency are scored on **all** screens every time (contact sheet), never on the changed ones only. A pass without a re-score is not a pass.

## Checks (run in parallel where possible)
1. **Lint**: `node $S/lint.mjs <prototype dir> --tokens <out>/tokens.json --rendered <out>/shots/pass-<n>/dom` (run the render step first; it writes that folder). A `markup-unchecked` warning means the page was **not** checked: "0 errors" then says nothing about it.
2. **Contrast**: `node $S/contrast.mjs <out>/tokens.json`.
3. **Render**: needs `shots` ≠ none.
   - Playwright: `node $S/shoot.mjs <prototype dir> --out <out>/shots/pass-<n> --zoom --consistency --dom <out>/shots/pass-<n>/dom --sheet` (375, 768, 1280 and 1920 px). One more run with `--dark --out <out>/shots/pass-<n>/dark`. Add `--full` to see whole phone pages. For stack targets, start the dev server first and pass the URL.
   - Add `--states empty,loading,error` for screens that have states.
   - Browser tool: screenshot the same sizes manually, 1920 included, plus browser zoom 25%, 50%, 200% and 400% at 1280.
   - Blockers: console errors, blank main content, a state that shows nothing new, horizontal overflow (including at 200%/400% zoom), broken images, clipped or overlapping text at zoom, text squeezed into a sliver. Majors: failed requests, focus without outline or shadow (check it visually), targets under 24px, frame inconsistency within a page type, images detached from the content frame, covered controls (something sits on top of a button, link or field). The report also names card grids whose last row has a gap: look at them.
   - **Look at the PNGs** of every reference screen and every state, the contact sheet, and the screens with the highest blank share. A "0 blockers" report does not replace looking. Also run `node $S/smoke.mjs <prototype dir>`: behaviour, plus padding, alignment and one-sided edges in both themes.
   - Non-browser surfaces add the "Verify" line of their platform file: a CLI runs piped, with `NO_COLOR=1` and `COLUMNS=40`; an editor extension is shot in Dark+, Light+ and High Contrast; a browser extension at its fixed popup and panel sizes. Zoom checks apply to HTML prototypes and webviews, not to real terminal output.
4. **Review**: spawn in parallel:
   - `design-critic` (full mode) with screenshot paths, the contact sheet, the liked reference captures per page type, the previous pass's scores and captures, `brief.md`, `DESIGN.md`, `rules/anti-slop.md`, and the `shoot.mjs --consistency` output.
   - `a11y-auditor` with prototype paths, the lint, contrast and shoot (zoom) output.
   - With no screenshots, the critic reviews code only and says so.

## Fixing
- Fix blockers and majors by severity. Re-run only the failed checks.
- **A fix that changes layout across more than one screen (page frame, alignment, navigation, palette, type, radius) is a design decision: ask the user one MCQ before applying it.**
- **Deferring a major needs the user's agreement.** List the majors you want to leave, with pictures, and ask. "Intentional" is the user's word to use, not yours. The same warning on several screens is usually a wrong page type or a real frame problem: check that first.
- Fixes must not add noise: re-run `lint.mjs` after every fix batch.

## Pass criteria (all required)
- Lint and contrast clean; no render or zoom blockers.
- Critic: every rubric dimension ≥ 4/5, including Balance, Completeness and cross-screen Consistency, and the **worst screen** ≥ 3 on Completeness. An average never hides a bad screen.
- A score that went up cites its before and after captures. No captures, no raise.
- a11y: zero blockers or majors at the `a11y` target.

## Record
After every pass, append to `audit.md`: pass number, the critic scores table, the worst screen (`Worst screen: <name>: <why>`), the a11y counts, the shoot summary, findings fixed, findings deferred (each with a reason that is not "time", and who agreed). **Handoff is blocked until the latest critic scores meet the criteria, or 3 passes are used up.** If 3 passes still fail, stop: list the remaining issues honestly in `audit.md` and in the final summary.

Tick phase 7 and run `state.mjs check 7`: it reads `audit.md` for the Completeness score and the worst screen, and `shots/` for a 1920 px capture. Next: `workflow/8-handoff.md`.
