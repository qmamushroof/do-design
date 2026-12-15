# Pattern: dense workspace

Many panels visible at once for experts who use the tool all day (trading desks, SOC consoles, IDEs, control rooms, NLEs).

- **Layout model**:
  - Panels dock in a grid with resizable splitters; tabs within a dock area; panels can be maximised (one key) and restored.
  - Saved layouts (named workspaces) with a reset to default; layout persists per user and per screen size.
  - Pop-out to a separate window for multi-monitor setups; windows remember position.
  - Linked panels: selection in one (symbol, host, file) updates linked panels; link groups shown by a small label or colour plus letter.
- **Density**: compact by default for experts (24-28 px rows, 12-13 px text), with a density toggle (compact, default, comfortable). Text never below 12 px; targets still meet 24x24 px (WCAG 2.5.8).
- **Hierarchy without boxes**: panels separated by 1 px dividers and headers, not nested cards; one surface level for panel bodies; panel title, then actions on the right of the header.
- **Keyboard**: every panel reachable by shortcut (F6 or Ctrl+number cycles panels); command palette; shortcuts shown in menus and tooltips and remappable; arrow navigation inside lists and grids.
- **Focus**: the active panel is clearly marked (header accent line or title weight) so keyboard input has an obvious target.
- **Scaling down**: below 1024 px, panels collapse to tabs; on mobile, one panel at a time with a switcher; never squash panels below their minimum width.
- **Empty and first run**: a sensible default layout, not a blank grid; per-panel empty states that say what fills them.
- **Accessibility**: landmarks or `role="region"` with names per panel; splitters are focusable with arrow-key resize (`role="separator"` with `aria-valuenow`); zoom to 200% switches to the tabbed layout.
- **Prototype**: start from `templates/prototype/example-tool.html` (`.page-wide`) and extend it into a panel grid with CSS grid and splitters; show the default layout, a maximised panel and the tabbed narrow layout.
- **Verify**: every panel usable by keyboard only, splitters resize by keyboard, 1280 and 1920 widths both balanced, 200% zoom falls back to tabs without overlap.
- **Avoid**: cards inside panels inside cards, panels that cannot be closed, layout that resets on reload, colour-only link groups.
