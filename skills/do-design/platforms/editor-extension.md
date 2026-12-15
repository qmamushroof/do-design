# Platform: editor and IDE extensions (VS Code, JetBrains, Zed, Neovim)

The host owns the frame, theme, font and keyboard model. The design is which host surfaces to use, the content in them, and any custom webview, all of which must look native.

- **Native surfaces first** (VS Code names; JetBrains equivalents in brackets):
  - Commands in the Command Palette [actions in Find Action], with a category prefix (`Coverage: Show report`).
  - Quick Pick and input boxes [popups] for choices and short input.
  - Tree views in the sidebar or panel [tool windows], with welcome content for the empty state and inline actions on hover and focus.
  - Status bar item [status bar widget]: short text plus a codicon, one click target.
  - Editor decorations, CodeLens, hovers, inlay hints, diagnostics in the Problems panel [inspections].
  - Notifications sparingly: errors and one-time choices only, never progress spam; use a progress notification or the status bar instead.
  - Settings contributions with descriptions and defaults; no custom settings page unless settings are complex.
- **Webviews** (only for UI the native surfaces cannot express: reports, previews, rich forms):
  - Colours from the host theme variables (`--vscode-foreground`, `--vscode-editor-background`, `--vscode-button-background`, `--vscode-input-border`, `--vscode-focusBorder`, ...) and the `vscode-light`, `vscode-dark`, `vscode-high-contrast` body classes. No own palette: alias the semantic tokens to these variables.
  - Font from `--vscode-font-family` and `--vscode-font-size`; code in `--vscode-editor-font-family`. Icons: Codicons.
  - Density matches the workbench: 13px text, 22px list rows, 26px inputs, 2px radius.
  - Strict CSP with a nonce, no remote fonts or scripts, local resources via `asWebviewUri`. Persist UI state with `getState`/`setState`; restore scroll and selection on reveal.
  - Sidebar webviews work from 170px to 400px+ and in the panel (wide and short).
- **Keyboard**: every action is a command; default keybindings only for frequent ones, with `when` clauses, no clashes with built-ins. Webview content fully keyboard-operable with a visible `--vscode-focusBorder` ring.
- **States**: not activated, no workspace open, loading, empty, error with a retry command, signed out (if it has auth), and running in a remote or web host.
- **Accessibility**: works in High Contrast Dark and Light; screen reader labels on tree items and status items; no information in decoration colour alone.
- **Prototype**: HTML screens inside drawn workbench chrome (activity bar, sidebar, editor area, panel, status bar) at 1280x800, one per surface (tree view, webview, quick pick, status bar, notification). Define the token aliases once (`--accent: var(--vscode-button-background, <fallback>)`) so the prototype can switch Dark+, Light+ and High Contrast. In an extension repo (`package.json` with `engines.vscode`), build the real webview and `contributes` entries on a branch folder instead.
- **Verify**: screenshot each surface in Dark+, Light+ and High Contrast; sidebar at 200px and 400px; keyboard-only pass through every webview.
- **Other hosts**: JetBrains uses Swing/IntelliJ UI components and `JBColor`; Zed and Neovim are text-first, so treat their UI like `platforms/cli.md` (TUI) with host highlight groups instead of ANSI roles.
- **Avoid**: marketing hero screens or welcome tabs that open on every start, custom title bars, brand colours over the theme, toasts for routine success, modal dialogs for non-destructive choices.
