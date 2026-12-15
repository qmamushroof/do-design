# Platform: wearables (Apple Watch, Wear OS, fitness bands, smart rings)

Glanceable, 2-5 second interactions. The phone app does the heavy lifting; the wrist shows the one thing that matters now.

- **Scope per screen**: one task or one value. No tables, no paragraphs, no more than 2 actions. Deep settings live on the phone.
- **Surfaces**: app, complications/tiles (one value with a label and unit), notifications (short look, then long look with up to 2-3 actions), widgets on the Smart Stack, always-on dimmed state.
- **Layout**:
  - watchOS: vertical scroll lists, edge-to-edge content, toolbar at top, Digital Crown scrolls and adjusts values.
  - Wear OS: round screens, curved text at edges, content inset from the circle, rotary input for scroll, swipe right to go back.
  - Bands and rings: no app UI at all; design the companion phone app and the notification or haptic patterns.
- **Type**: system fonts (SF Compact, Roboto), large values (28-40pt), labels 13-15pt; support Dynamic Type / font scale.
- **Colour**: black background (OLED, battery), one accent; high contrast for outdoor light.
- **Input**: tap targets at least 44pt (watchOS) / 48dp (Wear OS) where possible; crown/rotary, voice dictation and quick replies instead of typing.
- **Feedback**: haptics name the meaning (success, failure, start, stop, notification) and are documented in the handoff.
- **Always-on**: reduce brightness, remove seconds and animation, keep the key value readable; nothing private when the wrist is down unless allowed.
- **Health and sensors**: state units, timestamp and measurement confidence; never present readings as diagnosis.
- **States**: phone not connected, no permission, syncing, low battery, workout running in background.
- **Accessibility**: VoiceOver/TalkBack labels on every control and complication, reduce motion respected, no colour-only rings or bars (label the value).
- **Prototype**: HTML screens in a watch frame (Apple Watch 45mm 198x242 CSS px with rounded corners; Wear OS round 227x227 CSS px with circular mask) side by side on `index.html`, plus complications and a notification mock. Build in SwiftUI or Compose for Wear when that stack is detected.
- **Verify**: every screen readable at arm's length (zoom screenshot to real size), round-screen clipping checked, each flow completes in 3 taps or fewer.
- **Avoid**: shrunken phone screens, scrolling walls of text, tiny multi-button rows, animated backgrounds, notifications for anything not time-sensitive.
