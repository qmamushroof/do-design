# Phase 3: Strategy (brief, IA, flows)

Read now: `rules/content.md`.

Write `<out>/brief.md` from `templates/brief.md`. Be specific. A sentence that could fit any product gets deleted. No em dashes.

1. **Problem and goal**: one paragraph. Success metric(s) a PM would track.
2. **Users**: 1–2 lean profiles: context, top 3 jobs-to-be-done, top frustration. No stock persona fluff (no ages, hobbies, quotes).
3. **Constraints**: platforms, a11y target, locales, tech, brand, legal/domain rules from the domain card, and the binding `content`/`scope` rows from `## Doc constraints`.
4. **IA**: sitemap as a nested list. Navigation model and why.
5. **Flows**: core flows as Mermaid `flowchart LR`, including decision and error branches. Max 3 flows; Deep allows 5.
6. **Requirement coverage**: map every in-scope requirement from the brief and docs to a screen, or to "not covered" with a reason. Uncovered ones are shown at the checkpoint and repeated in the handoff.
7. **Screen inventory**: table with Screen · Purpose · **Job** · **First view** · Layout archetype (single-column / tool / other) · Key components · States (default/empty/loading/error/edge) · Priority (P0–P2). Scope follows `scope`.
   - **Job**: what the visitor does there: browse, detail, read, decide, fill in, look up, manage. Pages with different jobs need different structures, even at the same width. A guide, a warning, a calculator and a policy are not one template.
   - **First view**: what fills it besides title, text and links (`rules/anti-slop.md` "Completeness floor"). A row that says "heading and list" is not ready.
   - Record the count with `state.mjs set screens <n>`. Above about 12, split into waves (P0, P1, P2) of at most 12 screens, each reviewed before the next.
8. **Content model**: the real entities and fields shown in the UI, with realistic sample values (see `rules/content.md`). **Every identifier, schema name, error code, route and fixed copy string carries a source** (`file:line`) quoted verbatim, or is marked `NEW (needs owner)`. Never write one from memory.
9. **Design intent**: six lines, each concrete:
   - Who uses it and what they're doing.
   - The hero moment and the main action.
   - Baseline: the domain conventions you keep.
   - Deviation: where you depart from the convention, and why.
   - Direction in one sentence.
   - Signature: the one bold move, how it appears in a smaller form on each page type, plus where everything stays quiet.

## Checkpoint
- Standard/Deep: show the screen inventory with each P0 screen's First view, flow names, waves and uncovered requirements (≤ 20 lines), plus any unresolved doc `visual` rows. In Skip mode, show the `assumed:` list instead. Ask one MCQ: Approve (Recommended) / Add or remove screens / Change flows / Change assumptions.
- Quick: show the inventory in ≤6 lines, then continue without asking.

Tick phase 3. Next: `workflow/4-direction.md`.
