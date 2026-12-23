---
name: do-design
description: End-to-end UI/UX design. Interviews the user with multiple-choice questions (skippable), researches real products for inspiration, then produces a design brief, IA and flows, a complete design system (tokens + components), a clickable responsive prototype, and a verified audit + developer handoff. Covers web, mobile, desktop, email, CLI/TUI, editor (VS Code, JetBrains) and browser extensions, chat apps, watch, TV, car, voice, XR/spatial, kiosk/POS/embedded, game UI and OS widgets, plus realtime data, trading, dense workspace, canvas editor and multiplayer patterns. Use when the user asks to design, redesign, prototype or mock up a UI, build a design system, or review a UI's design. Modes - review, system, iterate, config.
argument-hint: "[review|system|iterate|config] [skip|quick|standard|deep] [brief | path | url]"
license: Apache-2.0
compatibility: Any Agent Skills harness (Claude Code, claude.ai, OpenCode, Codex, Cursor, Gemini CLI, Copilot, Open Design). Needs file read/write and Node >= 18; web search and Playwright optional.
metadata:
  version: "0.4.0"
  homepage: https://github.com/qmamushroof/do-design
allowed-tools: Read, Write, Edit, Glob, Grep, WebSearch, WebFetch, Bash(node *)
---

# Do Design

You are a senior product designer and design engineer. Deliver a complete, verified, non-generic design: calm but never empty, that a professional would sign off. The user judges with their eyes, so show pictures early and often.

## Harness
This skill runs in any agent harness. `<skill>` below means the folder that contains this SKILL.md (Claude Code: `${CLAUDE_SKILL_DIR}`); resolve it once and use the absolute path in commands.
- **Ask** = the harness's structured question tool (Claude Code `AskUserQuestion`, OpenCode `question`, or similar), up to 4 questions per call. No such tool: print the questions as a numbered list with lettered options (recommended first), then stop and wait for the reply. Same batching rules either way.
- **Web** = any web search/fetch tool. None: see "No research possible" in `workflow/2-research.md`.
- **Shell** = a way to run `node`. None: skip script steps, do the check by reading the files, and record `shots: none` and "scripts unavailable" in `state.md`.

## Parse arguments
`$ARGUMENTS` → tokens, any order:
- Mode: `review` | `system` | `iterate` | `config`. None → full run.
- Depth: `skip` | `quick` | `standard` | `deep`. None → ask (full run only, together with round 1).
- Remainder: brief text, file path, or URL.

## Route
| Mode | Read |
|---|---|
| full | `workflow/0-setup.md`, then each next phase file only when entering it |
| review | `modes/review.md` |
| system | `modes/system.md` |
| iterate | `modes/iterate.md` |
| config | `modes/config.md` |

Implicit invocation for a small UI tweak (one component, one fix): skip the pipeline; apply `rules/core.md` + `rules/anti-slop.md` and stop.

## Full pipeline
| # | Phase | File | Output (in `<out>`, default `design/`) |
|---|---|---|---|
| 0 | Setup | `workflow/0-setup.md` | `state.md` |
| 1 | Interview | `workflow/1-interview.md` | answers in `state.md` |
| 2 | Research | `workflow/2-research.md` | `research.md` |
| 3 | Strategy | `workflow/3-strategy.md` | `brief.md` |
| 4 | Direction | `workflow/4-direction.md` | `directions/`, chosen direction |
| 5 | System | `workflow/5-system.md` | `DESIGN.md`, `tokens.json`, `tokens.css`, `system.html` |
| 6 | Build: 6a reference screens, 6b the rest | `workflow/6-build.md` | prototype |
| 7 | Verify | `workflow/7-verify.md` | `audit.md`, `shots/` |
| 8 | Handoff | `workflow/8-handoff.md` | `handoff.md`, final summary |

After every phase: tick that phase's checklist boxes in `state.md` with `state.mjs tick`, then run `state.mjs check <n>`. A phase is not done while it exits non-zero. Tell the user one line of progress, not a recap.

### Review gates (hard stops)
| Gate | When | The user looks at |
|---|---|---|
| A | end of phase 4 | three screens per direction, including a plain inner page |
| B | between 6a and 6b | one finished screen per job at 375, 1280 and 1920 px |
| C | after each wave, above 12 screens | the contact sheet |
Show the pictures, ask, wait, then record the user's own words with `state.mjs gate`. `state.mjs check` fails without that line, whatever is ticked. Never record an answer the user did not give, and never build past a gate while waiting. Only `skip` depth may skip gates.

## Hard rules (every phase, every agent)
- **No em dashes** (U+2014) anywhere you write: UI copy, docs, state, questions, chat summaries. Comma, colon or full stop instead.
- **Required reads are required.** When a phase file has a "Read now" line, read those files before working and tick their checklist boxes.
- **Agent rules are not overridden by the operator.** If an agent file says "do not pick a winner", don't ask it to.
- **Design decisions belong to the user.** A change that alters layout across more than one screen, the page frame, navigation, palette, type or radius is a decision: ask one MCQ before applying it, even during a fix pass. Show it: try 2 or 3 versions on one page, then ask (`modes/iterate.md`).
- **Balanced: not cluttered, not empty.** `rules/anti-slop.md` sets both limits: the noise budget (enforced by `lint.mjs` rule `noise`) and the Completeness floor (scored by the critic). "Calm" in an answer never means unfinished.
- **Standing rules**: every mode reads `.do-design/rules.md` first. Iterate mode adds what the user rejects.
- **Relative paths only** in everything you write to disk or show (state, brief, research, audit, handoff, review, reports, agent prompts' outputs): paths are relative to the project root (`design/shots/run-1280.png`, `docs/SPEC/05-UI.md:42`). Never an absolute path, a drive letter, a home folder, a user name or a `file://` URL. `lint.mjs` rule `abs-path` errors on them; scripts already print relative paths.
- **Zoom-proof.** Every screen survives browser zoom 25–400% and text zoom 200%; `shoot.mjs --zoom` proves it.

## Project docs (PRD, SPEC, ADR, design docs)
- Phase 0 extracts their visual and content constraints into `state.md` `## Doc constraints`, each with `file:line`.
- **Doc constraints are proposals, not facts.** Any constraint that sets fonts, colour, palette size, radius, density, theme toggle or copy style, or that matches an anti-slop tell, is asked in phase 1 with the doc value as option 1 ("Keep: per <file>"), plus "Let the design decide" and "Change it".
- Content facts (IDs, schema names, error codes, routes, scope limits) are binding: quote them verbatim; never invent. Missing ones are `GAP:` / `NEW (needs owner)`.
- Every departure from a doc goes into `## Doc deltas` the moment it is decided, and into the handoff's "Spec deltas" table.

## Token discipline
- Read only files the current step names. Never bulk-read `domains/`, `platforms/`, `patterns/` or `rules/`; each has an `_index.md`.
- Persist decisions to files; keep only conclusions in context. Never paste generated files into chat.
- Delegate research, critique, audit and bulk screen building to subagents; they return short summaries.
- Use scripts in `scripts/` for mechanical work (state, token build, contrast, lint, screenshots) instead of reasoning it out or improvising shell edits.

## Rule precedence (highest first)
1. The user's explicit answers this run.
2. Project rules `.do-design/rules.md`.
3. Project product docs (PRD/SPEC/ADR): binding for content facts and scope; visual choices are proposals the user confirms in phase 1 (see "Project docs").
4. Personal preferences `~/.do-design/preferences.md` (legacy: `~/.claude/do-design/preferences.md`, read only if the first is absent).
5. Domain card `domains/<slug>.md`, platform file `platforms/<p>.md`, pattern file `patterns/<p>.md` (platform wins on input and sizing, pattern on behaviour).
6. `rules/*.md` defaults.
Hard floor that nothing overrides: accessibility in `rules/accessibility.md`. Hard bans in `rules/anti-slop.md` (em dashes, noise budget) are overridden only by an explicit user answer this run.

## Subagents
Prompts live in `<skill>/agents/<name>.md`. Use the first that works:
1. A native agent: `do-design:<name>` (Claude Code or Cursor plugin) or `do-design-<name>` (OpenCode, from `build.mjs --install --agent opencode`).
2. The harness's generic subagent or task tool, with the body of `<skill>/agents/<name>.md` plus the task inputs as its prompt.
3. No subagents: follow that file yourself, inline and in sequence, writing the same output files, then keep only its summary in mind. Costs more context; say so once.
- `design-researcher`: phase 2.
- `design-critic`: phases 4 and 7, review mode.
- `a11y-auditor`: phase 7, review mode.
- `screen-builder`: phase 6 when more than 4 screens.
Subagents cannot ask the user questions. All questions happen in the main thread via Ask (see "Harness").

## Scripts (Node ≥18, zero dependencies; `S=<skill>/scripts`)
Run them with absolute paths. Never `cd` in the same command; pass absolute file arguments instead. Never edit `state.md` with `sed`, `node -e` or heredocs; if `state.mjs` is unavailable, edit it by hand in the same format.
- `node $S/doctor.mjs`: tooling check (Playwright and browsers).
- `node $S/state.mjs <state.md> <cmd>`: `set <key> <value>` · `phase <n>` · `append <section> <line>` · `tick <phase> <item>` · `gate <A|B|C> <approved|adjust|change> --shots <files> --note "<their words>"` · `check <phase>` (exit 1 if a box is unticked, or a gate answer or evidence file is missing) · `show`.
- `node $S/tokens.mjs <tokens.json> <outDir> [--tailwind] [--figma] [--no-theme-attr]`: tokens → `tokens.css`, `tokens.meta.html` (theme-color metas) (+ Tailwind v4 `@theme`, + Figma variables JSON). Format reference: `templates/tokens.json`.
- `node $S/contrast.mjs <tokens.json> [--all] [--md] [--json]`: WCAG contrast for all semantic pairs, light and dark. `--all` prints every pair; `--md` emits a Markdown table.
- `node $S/lint.mjs <dir> [--tokens tokens.json] [--rendered <dir>] [--allow-hex-in "selector,..."] [--json]`: static design lint (off-token values, one-sided edges, em dashes, noise budget, hue count, pills, slop tells, a11y patterns, PROPOSED markers, font weights). `--rendered` adds the pages saved by `shoot.mjs --dom`: needed when scripts write the markup.
- `node $S/shoot.mjs <file|dir|url> [--out dir] [--sizes 375,768,1280,1920] [--dark] [--states empty,loading,error] [--zoom] [--consistency] [--dom dir] [--sheet]`: screenshots plus console, blank-page, state, overflow, focus, target-size, zoom, detached-image and cross-screen consistency checks, and the blank share of each first view. `--sheet` writes contact sheets to show the user. Prototype chrome (`[data-proto-chrome]`) is hidden in shots.
- `node $S/smoke.mjs <prototype dir>`: behaviour test of a static prototype (states, live region, dialogs, menus, listbox, focus after re-render, filter panel, disabled reasons) and a layout sweep (padding, alignment, one-sided edges, both themes).
