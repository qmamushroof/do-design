# Phase 8: Handoff

**Precondition**: `audit.md` shows the last pass meeting every criterion (with a critic re-score), or lists 3 failed passes. `state.mjs check 7` exits 0. `lint.mjs` reports zero `proposed-left` and `em-dash` findings. Otherwise go back to phase 7.

Write `<out>/handoff.md` from `templates/handoff.md`. Depth follows `handoff`. No em dashes.
- **Tokens**: point to `tokens.json`, `tokens.css`, `tokens.meta.html` and any stack theme files, then explain how to consume them. If `tokens_out` includes Figma, re-run `tokens.mjs` with `--figma`. It writes `tokens.figma.json`: collections Primitives/Semantic, modes Light/Dark.
- **Components**: per component: anatomy, variants, sizes, states table, tokens used, a11y (role, keyboard, ARIA), and implementation notes (e.g. compound component API).
- **Screens**: purpose, page frame (archetype), layout grid per breakpoint, responsive and zoom behaviour, states, data dependencies, edge cases.
- **Interactions and motion**: trigger → change → duration/easing token → reduced-motion fallback.
- **Assets**: fonts (source, license, **exact weight files shipped**; every weight used in CSS must be shipped; self-hosted files to precache for PWA/CSP), icon set, images (source, author, licence, credit line; placeholders to replace).
- **Requirement coverage**: the table from `brief.md`. Every in-scope requirement without a screen is listed as not covered.
- **Spec deltas**: the `## Doc deltas` table from `state.md` (doc file:line, documented value, design value, user decision).
- **Open questions**: every `GAP:` and `NEW (needs owner)` item, plus decisions that need stakeholder input.

## Doc updates
If `## Doc deltas` is non-empty, ask one MCQ: Update the docs now (Recommended) / Leave the docs, deltas are in handoff.md. If accepted: run an editor agent with the deltas table, then an independent reviewer agent (fresh context) that checks every delta was applied consistently (names, values, contrast rows, CSP/precache, theme-color). Apply its fixes before the final message.

## Final message to user (≤15 lines)
- What was made: counts of screens, components and tokens.
- How to open it: the path to `prototype/index.html` and `system.html`, or the route and dev command.
- Verification result: pass number and scores (including Balance and Completeness), the worst screen, and any gate that was skipped or not reviewed, plus anything deferred.
- Spec deltas count and whether the docs were updated.
- Assumptions made (Skip/Quick).
- 2–3 suggested next steps, phrased as `/do-design iterate "<change>"` commands.

Set `phase: done` with `state.mjs phase done`.
