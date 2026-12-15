# Smart home & consumer IoT
Scope: smart home hubs and apps, cameras and doorbells, thermostats, energy and solar monitors, appliances, wearables companion apps, health devices, robot vacuums. Related: logistics-industrial (industrial IoT), wellness-fitness, healthcare. Platforms: `platforms/wearables.md`, `platforms/kiosk-embedded.md`, `platforms/voice.md`. Patterns: `patterns/realtime-data.md`.
## Users & trust drivers
- Households with mixed tech confidence sharing devices; owners checking status away from home; guests needing temporary access.
- Trust = device state is true and current, commands confirm, privacy is controllable, setup works first time.
- Destroyers: devices shown on when off, failed pairing loops, cameras with unclear recording state, vendor lock-in surprises.
## Must-have patterns
- Home overview: rooms and favourites with current state, quick toggles, offline devices flagged with last-seen.
- Device control: state, controls sized for touch, command progress and confirmation, schedules.
- Setup and pairing: step-by-step with what to press on the device, QR or Matter code scan, troubleshooting at each step.
- Automations: when/if/then builder in plain language, test run, history of runs.
- Camera: live view with latency, event timeline, privacy zones, recording indicator, clip export.
- Energy: usage over time, cost, solar and battery flow, comparisons with stated period.
## Key screens
- Home, room, device detail, add device, automations, camera live and events, energy, notifications, household members and access, settings.
## Visual register
- Range: calm domestic (Google Home, Apple Home), utilitarian (Home Assistant), warm hardware brand (Nest, Ecobee, Sonos).
- Soft neutral surfaces, state shown by icon fill and text; one accent for "on" or active.
- Large readable state values (temperature, charge) with units; dark mode for night use. Tired default to avoid: glowing blue house renders, glassmorphism tiles, futuristic HUD rings.
## Domain rules
- Device state is optimistic only with rollback: show pending, confirm when the device reports, revert with an error if it does not.
- Offline and stale states distinct from off; show last update time.
- Privacy: camera and mic states visible, recording and retention explained, shared access scoped and revocable, local-only options shown.
- Standards: Matter and Thread naming in setup; accessible controls (sliders with keyboard, labelled toggles, 44px+ targets).
- Safety devices (smoke, CO, locks, alarms) get priority alerts that bypass quiet hours and cannot be muted by mistake.
## Anti-patterns
- Toggles that flip instantly and lie when the device is unreachable.
- Notifications for every motion event with no grouping.
- Setup that requires account creation before showing what the device does.
## Research seeds
- Exemplars: Apple Home, Google Home, Home Assistant, Nest, Ecobee, Sonos, Tesla Powerwall, Eufy.
- Queries: "smart home app UI design", "device pairing onboarding UX", "home automation builder UI".
