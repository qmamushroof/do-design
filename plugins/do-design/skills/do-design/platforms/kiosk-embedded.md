# Platform: kiosk, POS and embedded touch screens (self-service kiosks, point of sale, ATMs, check-in, appliances, industrial HMI panels, medical devices)

Fixed hardware, shared by strangers or used for whole shifts, often standing, often in a hurry.

- **Hardware first**: design at the device's exact resolution, orientation and physical size; note viewing distance and height (ADA reach range 15-48 in) and peripherals (card reader, printer, scanner, keypad).
- **Targets**: at least 15-20 mm (about 60-80 CSS px on typical kiosks); spacing to avoid mis-taps; no hover, no gestures beyond tap and simple swipe.
- **Flow**: linear steps with a visible step indicator; one primary action per screen at a consistent position; back and start over always visible.
- **Attract and idle**: attract screen invites the first tap; inactivity timeout warns with a countdown and a "need more time" button before resetting, and clears personal data on reset.
- **POS and staff tools**: speed over discovery: big product grid with search and categories, cart always visible, keyboard and barcode shortcuts, split payments, refunds and voids with manager approval, offline mode with queued transactions.
- **Embedded and appliance panels**: limited GPU and fonts; few colours, bitmap-friendly icons, instant response (show pressed state within 100 ms), physical buttons mapped clearly.
- **Industrial and medical**: follow ISA-101 (grayscale baseline, colour only for abnormal) and IEC 62366 usability; alarms prioritised with sound and visual; confirmation for any action with physical effect.
- **Environment**: glare and gloves (high contrast, large type, 18px body minimum), noise (visual confirmation of every sound), public privacy (mask PINs and personal data, privacy filter angles).
- **States**: out of order, peripheral error (printer out of paper, card reader failure), network offline, payment declined, staff assistance requested.
- **Accessibility**: ADA and EN 301 549 kiosk rules: tactile or audio mode (headphone jack, keypad navigation), adjustable text size, high-contrast mode, reachable controls for wheelchair users.
- **Prototype**: HTML at the device resolution in a simple bezel frame, with attract, idle-timeout and error states via `?state=`; full-screen kiosk mode without browser chrome. Build in the detected stack (Qt/QML, LVGL, Flutter embedded, Electron kiosk) when present.
- **Verify**: every target measured in mm at device DPI, flow completes with a keyboard only (audio mode proxy), timeout and reset tested, peripheral error copy says what to do next.
- **Avoid**: website layouts on a kiosk, small links, scrolling long forms, ads interrupting the task, sessions that keep the previous user's data.
