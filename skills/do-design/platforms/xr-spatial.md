# Platform: XR and spatial (Apple Vision Pro / visionOS, Meta Quest, Android XR, WebXR)

Content lives in the user's space. Comfort and legibility come before spectacle.

- **Containers**: start with windows (2D panels), add volumes (bounded 3D) and full spaces only when the task needs them. Users must always be able to leave an immersive space.
- **Placement**: content at 1-2 m, centred slightly below eye level, within about 60 degrees horizontal field of view; no UI attached rigidly to the head (head-locked) except brief notices.
- **Input**:
  - visionOS: look then pinch; hover effect shows what is targetable. Targets at least 60 pt with spacing.
  - Quest/Android XR: hand rays, direct touch and controllers; support both hands and seated use.
  - Always provide a non-gesture path (voice, controller, system accessibility input).
- **Materials and depth**: system glass or translucent materials so the room stays visible; use depth and shadow sparingly to show hierarchy, not decoration; ornaments and toolbars attach to window edges.
- **Type**: system fonts, larger than desktop (body 17pt minimum on visionOS), high contrast against varied backgrounds; avoid thin weights.
- **Motion and comfort**: no forced camera movement, no acceleration of the user's view, teleport or snap-turn for locomotion, gentle fades; frame rate is a hard budget.
- **Audio**: spatial audio cues tied to their source; captions for all speech.
- **Privacy and safety**: never use passthrough or eye data beyond system APIs; respect the guardian/boundary; warn before immersion.
- **States**: tracking lost, hands not visible, low light, battery, sharing with others (SharePlay, co-presence).
- **Accessibility**: system zoom, reduce motion and transparency, dwell or pointer control, voice control, one-handed use, seated mode.
- **Prototype**: HTML mocks of each window and ornament at their point size on a neutral room photo or blurred backdrop, plus a spatial layout spec (`spatial-spec.md`: containers, placement distances and angles, input per action, transitions). For 3D, build in the detected stack (RealityKit, Unity, Unreal, three.js/WebXR) or provide a simple three.js scene.
- **Verify**: every target meets size and spacing, text readable on both light and dark backdrops, every action works with gaze/pinch and an alternative, exit from immersion always visible.
- **Avoid**: floating desktop-style dense UI, head-locked HUDs, sci-fi holograms and neon wireframes, sudden immersion, tiny text on transparent panels.
