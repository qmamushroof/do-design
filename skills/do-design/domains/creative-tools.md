# Creative tools
Scope: design and whiteboard canvases, photo, video and audio editors (NLE, DAW), 3D and CAD, presentation builders, site builders, generative media studios. Related: productivity, ai-product, devtools. Patterns: `patterns/canvas-editor.md`, `patterns/dense-workspace.md`, `patterns/multiplayer.md`.
## Users & trust drivers
- Professionals working for hours on large screens, often with tablets, pens, MIDI or control surfaces; hobbyists learning through templates.
- Trust = never lose work, precise control, predictable undo, fast preview, exports that match what was seen.
- Destroyers: crashes without autosave, lossy exports, hidden destructive operations, chrome that steals canvas space, subscription walls mid-project.
## Must-have patterns
- Canvas or stage dominant; toolbar, layers/outline, inspector and timeline as collapsible, resizable panels.
- Inspector: numeric inputs with scrub-to-change, units, mixed-value state for multi-select, linked values (lock aspect).
- Timeline (video, audio, animation): tracks, playhead, zoomable ruler, snapping, keyframes, ripple and trim tools, waveform/thumbnails.
- History: unlimited undo/redo, named versions, autosave status, restore from version.
- Asset library: search, recent, drag to canvas, licence info for stock and generated assets.
- Export: format, size, quality presets, preview of result, background render with progress.
## Key screens
- Home/files, editor workspace, export dialog, asset library, templates, version history, share/review with comments, preferences/shortcuts.
## Visual register
- Range: neutral grey pro chrome (Figma, DaVinci Resolve, Ableton), friendly consumer (Canva, CapCut), minimal focus (Procreate).
- Chrome recedes: neutral mid-grey or dark so content colours are judged accurately; one accent for selection and active tool.
- Compact 11-13px UI text, icon tools with tooltips and shortcuts; generous canvas. Tired default to avoid: rainbow gradients for "creativity", giant marketing banners inside the editor, toolbars full of labelled buttons.
## Domain rules
- Colour-accurate chrome: neutral greys, no tinted surfaces near the canvas; colour pickers show values in HEX, RGB, HSL/OKLCH and support eyedropper.
- Every tool has a shortcut shown in its tooltip; shortcuts remappable; pressure and modifier behaviour documented.
- Non-destructive by default (adjustment layers, effects stacks); destructive ops say so.
- Accessibility: keyboard operation for canvas objects (select, move by arrow, resize), named layers for screen readers, alternative text for exported images.
- Performance budget: input-to-paint under 16ms for drawing and scrubbing; progressive preview for heavy effects.
## Anti-patterns
- Modal dialogs for frequent adjustments; panels that cannot be hidden.
- Icons with no labels or tooltips; unexplained greyed-out tools.
- Export that silently changes colour profile or resolution.
## Research seeds
- Exemplars: Figma, Adobe Lightroom, DaVinci Resolve, Ableton Live, Blender, Canva, Procreate, Rive, Framer.
- Queries: "creative tool editor UI layout", "video editor timeline UX", "design tool inspector panel patterns".
