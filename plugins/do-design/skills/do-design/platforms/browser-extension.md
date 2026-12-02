# Platform: browser extensions (Chrome, Edge, Firefox, Safari)

- **Surfaces**: toolbar popup, side panel, options page, injected content-script UI, context-menu items, badge, onboarding tab after install. Pick the fewest that do the job.
- **Popup**: 360–400px wide, ≤ 600px tall, opens fast (< 100ms to first paint), the main action reachable in one click. It closes on blur, so never put a multi-step form there; hand off to the side panel or options page.
- **Side panel**: 320–480px wide, full height, for ongoing work next to the page.
- **Options page**: a plain `.page` single column; group settings, autosave with a status line.
- **Injected UI** (content scripts):
  - Render inside a Shadow DOM so host styles cannot leak in and yours cannot leak out.
  - Never shift or cover the host page's content unasked; always dismissible, with Esc and a close button.
  - Highest sensible z-index only for overlays the user opened. Respect the host page's dark mode if detectable.
- **Badge**: ≤ 4 characters, a count or a short status, never the only place a state is shown.
- **Permissions**: explain why before requesting; request optional permissions at the moment they are needed. Show a clear state when a permission is denied.
- **Theme**: follow the browser or system light/dark; the popup background matches the browser chrome closely.
- **Constraints**: Manifest V3 CSP, so bundle fonts and icons locally; no remote code.
- **States**: first run, signed out, not available on this page (chrome://, store pages), permission denied, offline, error.
- **Prototype**: HTML screens at the real sizes (popup 380x560, side panel 400x900) framed by a drawn browser toolbar; injected UI shown over a neutral sample page.
- **Verify**: screenshots at those fixed sizes in light and dark, keyboard-only pass, zoom 200% inside the popup.
- **Avoid**: popups that are a mini landing page, upsell banners on every open, badges that never clear.
