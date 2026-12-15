# Mode: iterate

`/do-design iterate "<change>"`: continue a previous run without re-interviewing.

1. Read `<out>/state.md`. If it's missing, tell the user and offer a full run.
2. Read `DESIGN.md`. Read other files only as the change requires.
3. **Classify the change**:
   - **Token-level** (colour, type, spacing, radius, motion): edit `tokens.json`, then regenerate with `tokens.mjs` and check with `contrast.mjs`. Never patch the generated CSS.
   - **Component-level**: update the spec in `DESIGN.md`, the implementation, and `system.html`.
   - **Screen/flow-level**: update the inventory in `brief.md`, then build or edit the screen(s).
   - **Direction-level** (whole new look): confirm with an MCQ first, since it rewrites the tokens and affects every screen.
4. If the change is ambiguous, ask at most one Ask call (SKILL.md "Harness"), with up to 4 questions.
   - Any change that departs from a project doc: append it to `## Doc deltas` with `state.mjs`.
5. **Verify only what's affected**: run `lint.mjs` on the changed files (zero `em-dash`, `noise`, `abs-path` findings), `shoot.mjs --zoom` on the changed screens (add `--consistency` if a shared component or frame changed), `smoke.mjs` if `app.js` or state blocks changed, and the critic (with Calm/noise) if the change is visual and spans more than one screen.
6. Append with `state.mjs append Changelog "<date> · <change> · <relative paths touched>"`. Then give a summary of 5 lines or fewer.
