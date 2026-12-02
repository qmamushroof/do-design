# Phase 0: Setup

1. **Preferences.** Read `~/.claude/do-design/preferences.md` and `.do-design/rules.md` if they exist. Note the keys they set: those questions are pre-answered. `out:` sets the output dir (default `design/`).
2. **Existing run.** If `<out>/state.md` exists, ask with one MCQ: Resume from the last phase (Recommended) / Start fresh (move the old run to `<out>/_archive/<YYYY-MM-DD>/`) / Iterate on it (switch to `modes/iterate.md`).
3. **Detect project** (Glob/Grep, no deep reads):
   - Stack: `package.json` deps (next, react, vue, nuxt, svelte, astro, solid, angular, electron, tauri, react-native, expo), `pubspec.yaml` (Flutter), `*.xcodeproj`/`Package.swift` (SwiftUI), `build.gradle*` (Compose).
   - Non-browser surfaces: `package.json` `engines.vscode` or `contributes` (VS Code extension), `plugin.xml` (JetBrains); `manifest.json` with `manifest_version` (browser extension); a `bin` field or commander, yargs, oclif, ink (Node CLI), `Cargo.toml` clap or ratatui, `go.mod` cobra or bubbletea, `pyproject.toml` click, typer, rich or textual (CLI/TUI); `@slack/bolt`, `botbuilder`, `discord.js` (chat app). Each maps to a platform file in `platforms/`.
   - Styling: tailwind (version), `components.json` (shadcn), CSS modules, styled-components, MUI, Chakra.
   - Existing design: theme files, CSS custom properties, tailwind theme, fonts, logo/brand assets.
   - Delivery constraints: PWA manifest or service worker, a Content-Security-Policy (meta tag, headers config), offline requirements. These decide self-hosted fonts.
   - Empty or no stack → standalone HTML target.
4. **Project docs.** Glob `docs/**/*.md`, `**/*SPEC*`, `**/*PRD*`, `**/*ADR*`, `**/DESIGN*.md`, `**/*SCOPE*` (skip `node_modules`, `<out>`). Grep them for visual and content decisions: colours/hex/oklch, font, radius, theme/dark, spacing, density, icon, copy or tone rules, error codes, schema names, IDs, shortcuts, scope fences. Record each under `## Doc constraints` in `state.md` as `- [visual|content|scope] <decision> (<file>:<line>)`. Record scope-fence files under `scope_docs:`.
   - `visual` rows are proposals: phase 1 asks about each one that touches type, colour, radius, density, theme toggle or copy style, or that matches an anti-slop tell.
   - `content` and `scope` rows are binding facts.
5. **Build target.**
   - Stack found → build inside it on an isolated route or folder (`/prototype`, `src/prototype/`). Never edit production screens unless the user asks.
   - No stack → `<out>/prototype/`, copied from `templates/prototype/`.
   - Native mobile without a web stack → HTML device-framed prototype (see `platforms/mobile.md`).
   - CLI/TUI, editor extension, browser extension or chat app → the "Prototype" line of `platforms/cli.md`, `editor-extension.md`, `browser-extension.md` or `chat-apps.md`.
6. **Tooling.** Run `node ${CLAUDE_SKILL_DIR}/scripts/doctor.mjs`. Record `shots: playwright | browser-tool | none`. Use `browser-tool` when you have a browser or screenshot MCP tool and Playwright is missing.
7. **State.** Create `<out>/state.md` from `templates/state.md` (it contains the per-phase checklists). From now on edit it only with `node $S/state.mjs`. Fill in the brief, stack, target, tooling, preference keys and doc constraints.
8. Tick phase 0 and run `state.mjs check 0`. Go to `workflow/1-interview.md`.
