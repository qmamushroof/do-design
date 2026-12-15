# Phase 0: Setup

1. **Preferences.** Read `~/.do-design/preferences.md` (or, if absent, legacy `~/.claude/do-design/preferences.md`) and `.do-design/rules.md` if they exist. Note the keys they set: those questions are pre-answered. `out:` sets the output dir (default `design/`).
2. **Existing run.** If `<out>/state.md` exists, ask with one MCQ: Resume from the last phase (Recommended) / Start fresh (move the old run to `<out>/_archive/<YYYY-MM-DD>/`) / Iterate on it (switch to `modes/iterate.md`).
3. **Detect project** (Glob/Grep, no deep reads):
   - Stack: `package.json` deps (next, react, vue, nuxt, svelte, astro, solid, angular, electron, tauri, react-native, expo), `pubspec.yaml` (Flutter), `*.xcodeproj`/`Package.swift` (SwiftUI), `build.gradle*` (Compose).
   - Non-browser surfaces: `package.json` `engines.vscode` or `contributes` (VS Code extension), `plugin.xml` (JetBrains); `manifest.json` with `manifest_version` (browser extension); a `bin` field or commander, yargs, oclif, ink (Node CLI), `Cargo.toml` clap or ratatui, `go.mod` cobra or bubbletea, `pyproject.toml` click, typer, rich or textual (CLI/TUI); `@slack/bolt`, `botbuilder`, `discord.js` (chat app); watchOS targets or Wear OS deps (wearables); tvOS targets, Leanback, Roku `manifest` (tv); `androidx.car.app`, CarPlay entitlements (automotive); visionOS, RealityKit, WebXR via three or aframe (xr-spatial); Unity, Unreal, Godot project files (game-ui); `ask-sdk`, Alexa, Dialogflow (voice); Qt/QML, LVGL, Flutter embedded (kiosk-embedded); WidgetKit, app widgets, menu bar or tray APIs (os-surfaces). Each maps to a platform file listed in `platforms/_index.md`.
   - Realtime libs: socket.io, ws, Ably, Pusher, Phoenix channels, SignalR, SSE → suggest the `realtime-data` pattern in phase 1.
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
   - Any other surface (CLI/TUI, extensions, chat app, watch, TV, car, voice, XR, kiosk, game UI, OS surfaces) → the "Prototype" line of its `platforms/<p>.md`.
6. **Tooling.** Run `node $S/doctor.mjs`. Record `shots: playwright | browser-tool | none`. Use `browser-tool` when you have a browser or screenshot MCP tool and Playwright is missing.
7. **State.** Create `<out>/state.md` from `templates/state.md` (it contains the per-phase checklists). From now on edit it only with `node $S/state.mjs`. Fill in the brief, stack, target, tooling, preference keys and doc constraints.
8. Tick phase 0 and run `state.mjs check 0`. Go to `workflow/1-interview.md`.
