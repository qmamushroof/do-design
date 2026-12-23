# Accessibility floor (WCAG 2.2 AA; nothing overrides it)

## Perceivable
- Contrast: text ≥ 4.5:1; large text (≥ 24px, or ≥ 18.66px bold) ≥ 3:1; UI components, focus rings and graphics needed to understand content ≥ 3:1 against adjacent colours.
- Don't convey meaning by colour alone: add text, an icon, a pattern or position.
- Links inside text: an underline is the safest cue. If the user chose no underline (`links` answer), the link colour needs ≥ 3:1 contrast against the surrounding text as well as 4.5:1 against the background (WCAG 1.4.1, technique G183). Add a second cue on hover and focus, and tell the user the cost: some people will not spot these links, and few colours pass both tests. Links in menus, cards and buttons are recognisable by position and are not affected.
- Images: meaningful images get `alt`; decorative ones get `alt=""`. Icon-only buttons have an accessible name.
- Text resizes to 200% without loss. Reflow at 320 CSS px without 2-D scrolling (except tables, maps).
- Respect `prefers-reduced-motion`, `prefers-color-scheme`, and `forced-colors` (no info lost in Windows High Contrast).

## Operable
- Everything is keyboard-operable, with a logical tab order and no traps (dialogs trap focus intentionally and restore it on close).
- Visible focus indicator: `:focus-visible` with ≥ 2px outline at ≥ 3:1 contrast, never obscured by sticky headers (2.4.11).
- Target size ≥ 24×24 CSS px or enough spacing (2.5.8). Prefer 44px on touch.
- No functionality that needs dragging without a single-pointer alternative (2.5.7).
- Skip link to main content. Pause, stop or hide anything that moves for longer than 5s.
- No time limits without a way to extend; no content flashing more than 3 times per second.

## Understandable
- `lang` on `html`. Page `title` unique per screen.
- Labels and instructions for inputs. Errors identified in text, with suggestions; no reliance on placeholder text.
- Consistent navigation and help placement across screens (3.2.6). Don't ask for the same information twice (3.3.7).
- Authentication without cognitive tests: allow paste and password managers (3.3.8).

## Robust
- Semantic HTML first (`button`, `a`, `nav`, `main`, `header`, `label`, `table`). ARIA only to fill gaps, with correct roles, states and properties.
- Status messages announced via a pre-existing `role="status"` container (see "Patterns").
- Custom widgets follow WAI-ARIA APG keyboard patterns (tabs, menu, combobox, dialog, disclosure).

## Zoom (in and out)
- Browser zoom 200% and 400% (= 640 and 320 CSS px at 1280): content reflows to one column, no horizontal scroll, no overlap or clipping, every control still reachable (1.4.4, 1.4.10).
- Text-only zoom 200% (root font-size doubled): no clipped or overlapping text. Never fix `height` on text containers; use `min-height`, `rem` and intrinsic sizing.
- Sticky/fixed bars must not cover more than about a third of the viewport at 400% zoom; un-stick them under a height media query (`@media (max-height: 480px)`).
- Zoom out 50% and 25% (= 2560 and 5120 CSS px): the frame still holds, and images stay inside it or span the full width. Single-column pages stay centred at their max-width, and still look deliberate at 1920 px (show that width to the user, see gates A and B); nothing stretches into unreadable lines; backgrounds fill the viewport.
- Media queries use `em`/`rem` or CSS px widths, never device-pixel tricks. Don't disable pinch zoom.
- `shoot.mjs --zoom` checks all of this; it runs in every verify pass.

## Patterns (copy exactly; implemented in `templates/prototype/app.js`)
- **Live region**: create an empty `role="status"` container at page load; later write short text into it. Never put `aria-live` on a region that re-renders, and never create the region in the same tick as its first message.
- **Re-render focus**: after replacing a container's HTML, move focus to a stable target (a heading with `tabindex="-1"`, or the list). Focus must never drop to `body`.
- **Filters** are `aria-pressed` buttons inside `role="group"` with a label. Use `role="tablist"` only when there are real tabpanels (`aria-controls`).
- **Disabled with reason**: `aria-disabled="true"` + `aria-describedby` pointing to visible text that says why. Never native `disabled` on the only path forward.
- **State announcements** match the state: a running state says "Running", never "Complete". Update `aria-label`s when the thing they name changes.
- **Listbox / active descendant**: `aria-activedescendant` always points to an existing id or is removed.
- **JS motion**: check `matchMedia('(prefers-reduced-motion: reduce)')` before `scrollIntoView({behavior:'smooth'})` or any JS animation.
- **Single-key shortcuts** (WCAG 2.1.4): only with a modifier, or when they can be turned off or remapped.

## Mobile and native
- Support Dynamic Type / font scaling up to 200%. VoiceOver and TalkBack labels, traits and roles.
- Don't disable zoom. Respect safe areas.
