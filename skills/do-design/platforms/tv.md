# Platform: TV and 10-foot UI (tvOS, Android/Google TV, Fire TV, Roku, Tizen, webOS, consoles)

Viewed from 3 metres, driven by a remote with a D-pad. Focus is the cursor.

- **Canvas**: design at 1920x1080 (scale for 4K). Keep text and controls inside the title-safe area (5% inset each side); never put essential content at the edges.
- **Focus model**:
  - Exactly one focused element at all times, obvious from across a room: scale 1.05-1.1, raised surface, outline or glow with strong contrast. Never focus by colour change alone.
  - D-pad moves predictably to the nearest item in that direction; focus remembered when returning to a row or screen.
  - Back always goes back one level; Home is reserved by the OS. Long-press and menu buttons are optional shortcuts, never the only path.
- **Layout**: horizontal rows (shelves) of posters, a hero for the focused or featured item, side or top nav that collapses when content is focused. Max 2 levels of nesting before a detail page.
- **Type**: body 24-28px at 1080p minimum, titles 36-48px; no thin weights; line length short.
- **Colour**: dark backgrounds standard; avoid pure white large areas (glare) and fully saturated reds (bleed on some panels).
- **Input**: text entry is painful: offer voice search, phone pairing, QR sign-in, recent and suggested queries. On-screen keyboard as a fallback.
- **Playback**: controls appear on any press and hide after inactivity; scrubbing with thumbnails; captions and audio track menu one press away; skip intro/recap; next episode countdown cancellable.
- **States**: loading posters with stable placeholders, no network, sign-in, profile picker, parental controls, content unavailable in region.
- **Accessibility**: screen reader (VoiceOver, TalkBack, Roku Audio Guide) labels on focusable items, captions styling options, high-contrast and reduce motion respected, no autoplay with sound without a setting.
- **Prototype**: HTML at 1920x1080 scaled to fit, with a visible safe-area overlay toggle and real keyboard arrow navigation (arrow keys = D-pad, Enter = select, Backspace/Escape = back). Build in the detected stack (tvOS SwiftUI, Compose for TV, Lightning, React Native tvOS, BrightScript) when present.
- **Verify**: navigate every screen with arrows only; focus is never lost or invisible; text readable in a screenshot viewed at 25% size.
- **Avoid**: hover states, pointer-only controls, tiny text, dense grids of buttons, scroll positions that hide the focused item.
