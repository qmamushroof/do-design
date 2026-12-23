# do-design

`/do-design` turns a one-line idea into a complete, verified UI/UX design. It asks you multiple-choice questions (or none), looks at real products for inspiration, and then produces:

- **Design brief**: users, information architecture, Mermaid user flows, screen inventory, content model.
- **Design system**: `tokens.json` (single source) → CSS variables, Tailwind v4 theme, Figma variables; `DESIGN.md`; a live component gallery.
- **Clickable prototype**: every screen in the brief, with real content, empty/loading/error states, light/dark, responsive. Built in your stack, or as static HTML.
- **Verification**: lint (including a noise budget and AI-tell bans), WCAG contrast, screenshots at 4 widths up to 1920 px, browser zoom 25–400% and text zoom 200%, cross-screen consistency, an independent design critique (scored for balance and completeness against real references) and an accessibility audit, fixed in up to 3 passes with a mandatory re-score.
- **Reviews that need you**: you see real pictures at three points (directions, one finished screen per kind of page, then each batch), and the build waits for your answer.
- **Handoff**: component specs, screen specs and a motion spec.

It covers three axes, each with an index and a fallback (nearest file plus research) for anything unlisted:

- **16 platforms**: responsive web, iOS/Android, desktop apps, email, command-line tools (CLI and TUI), editor and IDE extensions (VS Code, JetBrains), browser extensions, chat apps (Slack, Teams, Discord), watch, TV, in-car (CarPlay, Android Auto), voice, XR/spatial, kiosk/POS/embedded touch panels, game UI and OS surfaces (widgets, live activities, notifications, menu bar).
- **33 product domains**, including trading and capital markets, security operations, creative tools, data and BI, maps and GIS, communications, mobility and smart home.
- **5 interaction patterns** that cut across both: realtime data, dense multi-pane workspaces, canvas editors, multiplayer presence and charts.

## Install

do-design is a standard [Agent Skill](https://agentskills.io) (`skills/do-design/SKILL.md`) plus native plugin manifests, so it runs in any harness that reads `SKILL.md`. The repo root is the plugin for every marketplace below.

| Harness | Install |
|---|---|
| **Any harness** (auto-detects Claude Code, OpenCode, Codex, Cursor, Copilot, Gemini CLI, Windsurf and more) | `npx skills add qmamushroof/do-design` |
| **Claude Code** (plugin, with native subagents) | `/plugin marketplace add qmamushroof/do-design` then `/plugin install do-design@do-design` |
| **claude.ai, Claude Desktop, Claude Design** | Download `do-design.zip` from [Releases](https://github.com/qmamushroof/do-design/releases), then Customize > Skills > Upload skill. In Claude Design, start with "Use the do-design skill". |
| **OpenCode** | `npx skills add qmamushroof/do-design -a opencode`, or `node scripts/build.mjs --install --agent opencode` (also adds native `do-design-*` subagents). OpenCode also reads `~/.claude/skills`. |
| **Codex** | `codex plugin marketplace add qmamushroof/do-design` then `codex plugin add do-design@do-design` |
| **Cursor** | Cursor Marketplace, or `npx skills add qmamushroof/do-design -a cursor` |
| **Gemini CLI** | `gemini extensions install https://github.com/qmamushroof/do-design` |
| **GitHub Copilot** | `npx skills add qmamushroof/do-design`, or `node scripts/build.mjs --install --agent copilot` |
| **Open Design** | Install the `do-design` community plugin, or point it at `skills/do-design` (has `open-design.json`). |
| **Anything else** | `node scripts/build.mjs --install --target <skills dir>`, or copy `skills/do-design/` into it. |

`build.mjs --install` takes `--agent claude,opencode,codex,agents,copilot,cursor,gemini` (or `all`) and `--project` to install into the current repo instead of your home folder.

**How it adapts to the harness.** Questions use the harness's question tool when it has one (Claude Code `AskUserQuestion`, OpenCode `question`), otherwise a numbered list in chat. Research, critique, audit and screen building run as native subagents, then generic subagents, then inline. No web tool: research falls back to the domain cards. No shell: script checks are done by reading files.

Requirements: Node ≥ 18. Playwright is optional but recommended. Run `node <skill>/scripts/doctor.mjs --install` once to enable screenshot verification. Without it, the skill falls back to a browser MCP tool or static checks.

## Use

| Command | What it does |
|---|---|
| `/do-design` | Full run. Asks what to design, then how many questions you want. |
| `/do-design quick "vet clinic booking app"` | Full run with ~8 questions. Depth is `skip`, `quick`, `standard` or `deep`. |
| `/do-design skip "pricing page for a time-tracking SaaS"` | No questions. Smart defaults, with the assumptions listed. |
| `/do-design review src/app/dashboard` | Critique, a11y and anti-slop audit of existing UI, with fixes. |
| `/do-design system` | Create, extract or complete a design system only. |
| `/do-design iterate "make it denser, add a reports screen"` | Continue a previous run without re-interviewing. |
| `/do-design config` | Save your defaults and custom rules. |

Output goes to `design/` (configurable).

## Customize

- Personal defaults: `~/.do-design/preferences.md` (the old `~/.claude/do-design/preferences.md` is still read if the new one is absent)
- Project rules, shared with your team: `.do-design/rules.md`

Both use the format in [templates/preferences.md](skills/do-design/templates/preferences.md), or let `/do-design config` write them. Precedence: in-run answers > project rules > personal preferences > domain cards > built-in rules. Accessibility (WCAG 2.2 AA) is a floor that nothing overrides.

To extend the knowledge, add a domain card to `domains/` (same template, ≤ 32 lines), a platform file to `platforms/` (with a **Prototype** line) or a pattern file to `patterns/`, and list it in that folder's `_index.md`. `scripts/check.mjs` fails if a file and its index disagree.

## How it stays cheap
`SKILL.md` is a short router. Each phase file, rule file and domain card is loaded only when its step runs. Research, critique, audit and bulk screen building run in subagents that return short summaries. Mechanical work (token builds, contrast, lint, screenshots) runs in zero-dependency Node scripts instead of model reasoning.

## Layout
```
.claude-plugin/           Claude Code plugin + marketplace (source "./")
.codex-plugin/            Codex plugin;  .agents/plugins/marketplace.json: Codex marketplace
.cursor-plugin/           Cursor plugin (logo in assets/)
gemini-extension.json     Gemini CLI extension (+ GEMINI.md context)
skills/do-design/
  SKILL.md                router (Agent Skills standard)
  open-design.json        Open Design plugin manifest
  agents/                 design-researcher, design-critic, a11y-auditor, screen-builder (native subagents + prompts)
  workflow/               phases 0–8 (setup → handoff)
  modes/                  review, system, iterate, config
  questions/bank.md       MCQs in 8 rounds, keyed for state + preferences
  rules/                  core, anti-slop, accessibility, motion, content, imagery
  platforms/              16 surfaces + index
  domains/                33 domain rule cards + index
  patterns/               realtime-data, dense-workspace, canvas-editor, multiplayer, charts + index
  templates/              state, brief, DESIGN, audit, handoff, preferences, tokens.json, compare.html, taste.html, prototype/
  scripts/                doctor, state, tokens, contrast, lint, shoot, smoke (Node >= 18, no deps; compiled from src/)
src/                      strict TypeScript sources for every script and the prototype app.js
scripts/sync.mjs          stamps name/version/description/agents from .claude-plugin/plugin.json into every manifest
scripts/build.mjs         builds dist/do-design (+ --zip, --install --agent ...)
scripts/check.mjs         regression suite: run before every release
tests/fixtures/           known-bad screens the checks must catch
```

## Development
All code is strict TypeScript in `src/`: `src/skill/scripts` builds `skills/do-design/scripts/*.mjs`, `src/skill/prototype/app.ts` builds `templates/prototype/app.js`, and `src/repo` builds `scripts/*.mjs`. The compiled JavaScript is committed, so installs still need nothing but Node. Edit the `.mts`/`.ts` file, never the `.mjs`/`.js` it builds. Run `npm ci` once, then `npm run check` (build, then the regression suite) before committing. CI fails if the committed JavaScript does not match `src/`, and `check.mjs` fails on an explicit `any` or `@ts-ignore`.

To release: bump `version` in `.claude-plugin/plugin.json`, run `node scripts/sync.mjs`, commit, then tag `vX.Y.Z`; the release workflow checks the tag, builds `do-design.zip` and publishes a GitHub release. It fails on any em dash or absolute local path in shipped files, proves every lint and screenshot check fires on the known-bad fixtures (and stays quiet on valid code), and runs the prototype template through lint, behaviour smoke tests and zoom/consistency screenshots. CI runs the same suite on every push.
