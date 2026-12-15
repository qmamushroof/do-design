# Pattern: canvas editor

Users create and arrange objects on a free-form surface (design tools, whiteboards, diagram and node editors, slide builders, map editors, timelines).

- **Frame**: canvas fills the space; toolbar (top or left), layers or outline (left), inspector (right), optional timeline (bottom). Panels collapse to give the canvas full screen (one key).
- **Tools**: one active tool at a time, shown pressed; single-key shortcuts (V select, H hand, T text) shown in tooltips; Esc returns to select; spring-loaded tools (hold key) for temporary use. Single-key shortcuts only while the canvas has focus.
- **Selection**: click, shift-click to add, marquee; selection shows bounds and handles; multi-select shows mixed values in the inspector; Tab cycles objects.
- **Manipulation**: drag, resize from handles, rotate, snap to grid and objects with visible guides, nudge with arrows (shift for 10x), alignment and distribution actions.
- **Zoom and pan**: ctrl/cmd + scroll or pinch to zoom around the pointer, space-drag or hand tool to pan, zoom to fit and to selection, zoom level shown and editable.
- **Inspector**: properties for the selection grouped by purpose; numeric fields accept expressions and scrub; units shown.
- **Layers**: tree with rename, reorder by drag and by keyboard, lock, hide, group; selection synced with the canvas.
- **History**: undo/redo for every change, including selection-independent ones; history panel for long sessions; autosave status.
- **Connectors and nodes** (diagram and node editors): ports visible on hover and focus, connections snap, reroute points, auto-layout action; minimap for large graphs.
- **Empty canvas**: a starting prompt with templates or a first action, not a blank void.
- **Accessibility**:
  - Every object reachable and operable without a pointer: select by Tab or layers panel, move and resize by arrow keys with modifiers.
  - Objects have names announced by screen readers; the layers panel is the accessible tree.
  - Drag operations all have a keyboard or menu alternative (WCAG 2.5.7).
- **Prototype**: static HTML canvas with a few positioned objects, working select, drag, arrow-key nudge, zoom buttons and undo; inspector bound to the selection. Use SVG or absolutely positioned elements; no canvas-only rendering for the prototype (keeps it accessible and testable).
- **Verify**: complete a create, move, edit and delete flow with keyboard only; zoom and pan by keyboard; undo restores each step.
- **Avoid**: hidden tools without tooltips, modal dialogs for frequent properties, canvases that steal browser shortcuts outside focus, no way to recover deleted objects.
