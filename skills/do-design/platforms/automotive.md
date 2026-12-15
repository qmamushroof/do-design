# Platform: in-vehicle (Apple CarPlay, Android Auto, Android Automotive OS, OEM infotainment, instrument clusters)

The driver's eyes belong on the road. Every design decision serves glance time and safety.

- **Distraction limits** (NHTSA visual-manual guidelines, ESoP): single glances of 2 seconds or less, task total 12 seconds or less; no video, scrolling text or free typing while moving. Lock out or simplify features in motion and say why.
- **Templates first**: CarPlay and Android Auto apps must use the host templates (list, grid, map, now playing, point of interest, message). Design the content, order and actions within their limits (list length, item count, button count), not custom layouts.
- **AAOS and OEM screens**: custom UI allowed but follow the OEM design system; respect the system bars, HVAC and safety zones.
- **Layout**: large targets (at least 76 dp / 15 mm), primary controls on the driver side, max 6 items visible per list, shallow hierarchy (2 levels).
- **Type**: large, high-contrast, bold enough for vibration and glare; no thin weights or small labels.
- **Colour and themes**: day and night modes switch automatically with light sensors or time; night mode is dark with low luminance and no bright whites.
- **Input**: touch, rotary knob, steering-wheel buttons and voice must all work; voice is the primary path for search and messaging.
- **Clusters and HUD**: only driving-relevant info (navigation turn, speed, warnings); warnings follow ISO 2575 symbols and priority colours.
- **States**: phone disconnected, no signal, in motion (locked), parked (unlocked), audio focus lost, alerts from vehicle systems taking priority.
- **Accessibility**: voice for every main task, readable at arm's length, no reliance on colour, audio cues paired with visuals.
- **Prototype**: HTML screens at the target head-unit size (CarPlay 800x480 and widescreen 1920x720; AAOS 1280x768 or the OEM spec) with day and night variants, a "driving" state that shows locked features, and a voice script (`vui-spec.md` per `platforms/voice.md`). Use host simulators (CarPlay Simulator, Android Auto Desktop Head Unit) when available.
- **Verify**: count glances per task (each step readable in 2 seconds), check every target size, night mode luminance, and that every task has a voice path.
- **Avoid**: custom fonts at small sizes, animated backgrounds, notifications that need reading in motion, deep menus, ads.
