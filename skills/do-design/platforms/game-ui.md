# Platform: game UI (HUD, menus, inventories, launchers inside engines)

The UI serves play: inform without obscuring, and work with controller, keyboard/mouse and touch.

- **Layers**: diegetic (in the world), spatial, meta (screen effects), and non-diegetic HUD. Decide per piece of information; keep the HUD to what the player needs in the next few seconds.
- **HUD**: anchored to safe-area corners (TV safe 5-10%), scalable (UI scale setting 75-150%), hideable per element; critical state (health, ammo, objective) readable in peripheral vision through shape and position, not colour alone.
- **Menus**: main, pause, settings, inventory, map, store. Pause works everywhere; settings reachable from the main menu before first play.
- **Input**:
  - Controller: focus-driven navigation like `platforms/tv.md`, button prompts that match the connected device (Xbox, PlayStation, Switch, keyboard) and update live.
  - Keyboard and mouse: hover and click plus keyboard focus; every action remappable.
  - Touch: thumb-reach zones, virtual sticks optional, targets 9 mm minimum.
- **Feedback**: hit, damage, pickup and level-up feedback via visual, audio and haptic; damage direction indicators; never rely on sound alone.
- **Settings**: graphics, audio (separate sliders for music, effects, voice), controls (remap, sensitivity, invert), accessibility, language, subtitles.
- **Text**: subtitles on by default for dialogue with speaker names, adjustable size and background; menus readable at couch distance on TV and at arm's length on handhelds.
- **Store and progression**: real currency prices shown alongside virtual currency; odds disclosed for randomised items (required in several regions); no fake timers.
- **Accessibility** (Xbox Accessibility Guidelines, Game Accessibility Guidelines): remappable controls, hold-to-toggle options, colour-blind modes that change shapes and icons, screen narration for menus, difficulty and assist options, no flashes over 3 per second, motion sickness options (FOV, camera shake off).
- **Prototype**: HTML at 1920x1080 over a representative game screenshot or blurred scene, with menu screens navigable by arrow keys and Enter/Escape, and HUD layouts at 75%, 100% and 150% scale. Build in the detected engine UI (Unity UI Toolkit, Unreal UMG, Godot Control) when present.
- **Verify**: every menu works with controller-style navigation only, HUD readable over bright and dark scenes, prompts match each input device, subtitles legible.
- **Avoid**: tiny fonts, HUD clutter covering the play space, unskippable tutorials, menus without back, monetisation dark patterns.
