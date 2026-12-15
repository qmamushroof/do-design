# do-design

This extension ships the `do-design` agent skill (`skills/do-design/SKILL.md`). Activate it when the user asks to design, redesign, prototype or mock up a UI, build a design system, or review a UI's design.

- Ask interview questions as a numbered list with lettered options, then wait for the reply.
- Subagent prompts are in `skills/do-design/agents/`; run them via a subagent when available, otherwise inline.
- Scripts: `node skills/do-design/scripts/<name>.mjs` (Node 18+, no dependencies), resolved from this extension's folder.
