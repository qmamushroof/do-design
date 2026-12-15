# Platform: OS surfaces (widgets, Live Activities, notifications, menu bar and tray apps, quick settings, lock screen)

Small surfaces owned by the OS. The app gets a few seconds of attention and must earn it.

- **Widgets** (iOS/iPadOS/macOS WidgetKit, Android Glance/App Widgets, Windows widgets):
  - One job per widget; sizes small, medium, large each designed, not scaled. Show the freshest useful value with its time.
  - Tapping goes to the exact related screen; interactive buttons only for quick, safe actions (toggle, mark done).
  - Support system tinting, dark mode and the accented/monochrome rendering modes; placeholder (redacted) state while loading.
- **Live Activities and ongoing notifications** (Dynamic Island, Android ongoing/progress notifications):
  - For time-bound events only (delivery, ride, game, timer, build); show the progress, ETA and one action; end when the event ends.
  - Compact, minimal and expanded presentations each designed; no ads or marketing.
- **Notifications**:
  - Title says what happened, body says what to do; group by thread; actions named by result ("Archive", "Reply").
  - Correct interruption level (passive, active, time-sensitive, critical); respect Focus/DND; summary-friendly.
  - Never use notifications for marketing without explicit opt-in.
- **Menu bar (macOS) and system tray (Windows/Linux) apps**: icon template image that adapts to light and dark; a compact popover or menu with status first, 3-5 actions, settings and quit; no dock icon unless needed.
- **Quick settings tiles, control center controls, shortcuts and app intents**: one action, clear on/off state with label.
- **Lock screen**: assume others can see it; hide sensitive content by default.
- **Accessibility**: VoiceOver/TalkBack labels for every widget element, text in widgets scales with system size, status not colour-only.
- **Prototype**: HTML mocks of each surface at its real size (iOS widget small 170x170 pt, medium 364x170, large 364x382; Dynamic Island compact and expanded; notification banner; menu bar popover about 320 px wide) over a neutral wallpaper in light and dark. Build in the detected stack (WidgetKit, Glance) when present.
- **Verify**: every widget size readable, tinted and monochrome modes keep contrast, notification copy understandable from the title alone, tray icon visible in both themes.
- **Avoid**: shrunken app screens as widgets, animated widgets, notifications without a reason, menu bar apps that open full windows for simple actions.
