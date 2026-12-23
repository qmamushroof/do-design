# Mode: iterate

`/do-design iterate "<change>"`: continue a previous run without re-interviewing.

1. Read `.do-design/rules.md` if it exists: every line is a standing decision by the user. Then read `<out>/state.md`. If it's missing, tell the user and offer a full run.
2. Read `DESIGN.md`. Read other files only as the change requires.
3. **Classify the change**:
   - **Token-level** (colour, type, spacing, radius, motion): edit `tokens.json`, then regenerate with `tokens.mjs` and check with `contrast.mjs`. Never patch the generated CSS.
   - **Component-level**: update the spec in `DESIGN.md`, the implementation, and `system.html`.
   - **Screen/flow-level**: update the inventory in `brief.md`, then build or edit the screen(s).
   - **Direction-level** (whole new look): confirm with an MCQ first, since it rewrites the tokens and affects every screen.
4. **A visual change on more than one screen is tried on one page first.** This covers image treatment, cards, links, page heads, covers, navigation style and filters.
   - Build 2 or 3 real versions on **one** page, usually the one the user complained about. Include any version the user described themselves, even if you prefer another.
   - Capture each at 375, 1280 and 1920 px. Show the pictures, then ask one MCQ. A question in words only does not count: layouts that sound right are often rejected on sight.
   - Roll out only the chosen version, then show the contact sheet (`shoot.mjs --sheet`) of the screens it touched.
   - None chosen: ask what is wrong with each, then make new versions. Still one page.
5. **When the user rejects something**:
   - Ask at once whether it applies to the other screens as well.
   - Append it to `.do-design/rules.md` under `## Rules`, dated, in their words: `- <YYYY-MM-DD> No one-sided accent edges, on any screen.` Create the file from `templates/preferences.md` if needed, and say that you did. This is the only list of standing rules; do not start another in `DESIGN.md`, `audit.md` or `state.md`.
   - Where a script can check the rule, add one assertion to the project's own test or lint run.
6. If the change is ambiguous, ask at most one Ask call (SKILL.md "Harness"), with up to 4 questions.
   - Any change that departs from a project doc: append it to `## Doc deltas` with `state.mjs`.
7. **Verify only what's affected**: run `lint.mjs` on the changed files (zero `em-dash`, `noise`, `abs-path` findings), `shoot.mjs --zoom` on the changed screens (375, 768, 1280 and 1920 px) (add `--consistency` if a shared component or frame changed), `smoke.mjs` if `app.js` or state blocks changed, and the critic (with Balance and Completeness) if the change is visual and spans more than one screen.
8. **Keep `DESIGN.md` short**: replace the old rule, do not add the story of how it changed. History goes to the changelog.
9. Append with `state.mjs append Changelog "<date> · <change> · <relative paths touched>"`. If `state.mjs` is not available in this session, edit `state.md` by hand in the same format. Then give a summary of 5 lines or fewer.
