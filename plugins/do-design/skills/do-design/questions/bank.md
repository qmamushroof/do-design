# Question bank

Format: `key` [header ≤12 chars] question → options (first = usual default; re-rank per domain). Use `multi` for multiSelect.
Rewrite option text to fit the product. Keep labels ≤5 words and descriptions ≤15 words. No em dashes in questions or options.
If a project doc sets the value (see `state.md` `## Doc constraints`), option 1 is "Keep: per <file>" for `type`, `color`, `radius`, `density`, `theme`, `voice`.

## R1 Foundation (every depth; asked together with depth when depth is unknown)
- `product` [Product] What are we designing? → Marketing/landing site · Web app · Dashboard/admin · Mobile app · Desktop app · E-commerce · Email set · CLI/TUI tool · Editor/IDE extension · Browser extension · Chat app/bot · Trading/realtime terminal · Watch/TV/car app · Voice assistant · XR/spatial app · Kiosk/POS/embedded · Game UI · Widget/notification
- `platforms` [Platforms] `multi` Which platforms and primary device? → Responsive web, mobile-first · Responsive web, desktop-first · iOS + Android · Desktop app · Terminal (CLI/TUI) · Editor/IDE (VS Code, JetBrains) · Browser extension · Chat (Slack, Teams, Discord) · Watch (watchOS, Wear OS) · TV (tvOS, Android TV, Roku) · Car (CarPlay, Android Auto) · Voice (Alexa, phone IVR) · XR (visionOS, Quest, WebXR) · Kiosk/POS/touch panel · Game engine UI · OS widgets/notifications
- Only 4 options fit one question: show the 4 most likely for the brief and the detected stack (phase 0), and let Other cover the rest. For `product` and `platforms`, a detected non-web stack (CLI, extension, bot, watch, TV, car, voice, XR, kiosk, game engine) is option 1.
- `audience` [Audience] Who are the primary users? → General consumers · Professionals/experts · Internal team · Specific group (kids, seniors, clinicians…)
- `avoid` [Avoid] `multi` What should this design avoid? → Generic AI look (em dashes, pill badges, glow, gradients) · Too many colours · Busy borders and boxes · Monospace everywhere (Other: type your own)
- `goal` [Goal] What's the #1 action the design must drive? → Sign up/convert · Complete a core task fast · Monitor and decide · Browse and discover (ask in R2 if R1 is full)

## R2 Scope (every depth)
- `refs` [References] Name 1–3 products whose look you like, or skip → Let research choose · I'll name some (Other) · Match a competitor (Other)
- `scope` [Scope] How much should I design? → Core flow end-to-end (5–8 screens) · Key screens only (3–4) · Full product map (10+) · Single page
- `directions` [Directions] Explore directions first? → 1 recommended direction · 3 distinct directions, pick one
- `brand` [Brand] What brand assets exist? → None, create identity · Logo + colors · Full brand guide · Existing design system/code
- `theme` [Theme] Color modes? → Light + dark · Light only · Dark only · Follow system, both (no manual toggle)

## R3 Personality (Standard+)
- `personality` [Personality] Which personality fits? → Calm & precise · Warm & human · Bold & expressive · Editorial & refined · Playful
- `density` [Density] Information density? → Balanced · Airy, focused · Compact · Data-dense
- `type` [Typography] Typographic voice? → Characterful sans (e.g. IBM Plex, Source Sans 3) · Grotesk/neo-grotesk sans · Serif display + sans body · Let research decide · System stack (zero bytes, looks generic)
- `color` [Color] Color strategy? → Neutral + one sharp accent (max 4 hues) · Brand-led bold · Muted natural tones · High-contrast duotone

## R4 Layout system (Standard+)
- `frame` [Page width] Page width for single-column pages? → Centred column (Recommended) · Full width · Left-aligned
- `radius` [Corners] Corner style? → Subtle 3–6px · Sharp 0–2px · Soft 8–12px · Round 16px+/pill
- `nav` [Navigation] Primary navigation? → Sidebar · Top bar · Bottom tabs (mobile) · Command palette + minimal chrome
- `width` [Layout] Content width and grid? → 12-col, max 1200px · Fluid full-width (tools) · Narrow reading column 680–760px · Asymmetric editorial grid
- `spacing` [Spacing] Spacing base? → 4px base, 8px rhythm · 8px strict · 4px dense (ask only at Deep; default 4/8)

## R5 Content & feel (Deep)
- `content` [Content] Content source? → Realistic generated content · I'll provide copy · Mix: I give key copy
- `motion` [Motion] Motion level? → Subtle functional (150–250ms) · Minimal/none · Expressive, choreographed
- `imagery` [Imagery] Imagery style? → Product UI/screens · Photography · Illustration · Typographic/none · Data visualization
- `icons` [Icons] Icon style? → Line 1.5px (Lucide/Tabler) · Phosphor (weights) · Filled/Material Symbols · Platform native (SF/Material)

## R6 Quality bars (Deep)
- `a11y` [Access] Accessibility target? → WCAG 2.2 AA · AAA where feasible · AA + seniors/low vision tuning
- `i18n` [Language] Localization? → Single language · Multi-language (+30% text) · Includes RTL
- `states` [States] `multi` States to cover? → Empty · Loading/skeleton · Error/offline · Edge content (long names, zero data)
- `devices` [Devices] Constraints? → Modern devices · Low-end/slow network · Touch + keyboard both · Kiosk/large screen

## R7 Voice (Deep)
- `voice` [Voice] Copy voice? → Plain & direct · Friendly · Formal/authoritative · Witty
- `signature` [Signature] Where to spend boldness? → Typography · Color · Layout/composition · Motion/interaction
- `avoid_more` [Avoid more] `multi` Anything else to avoid? → Gradients/glassmorphism · Illustrations of people · Dark patterns/urgency · Heavy animation

## R8 Delivery (Deep)
- `fidelity` [Fidelity] Fidelity? → High-fidelity interactive · Mid-fi, real layout, light styling · Wireframe first, then hi-fi
- `tokens_out` [Tokens] `multi` Token outputs? → CSS variables · DTCG JSON · Tailwind theme · Figma variables JSON
- `tech` [Tech] Prototype tech? → Auto-detect (current: <detected>) · Static HTML/CSS/JS · Existing project stack
- `handoff` [Handoff] Handoff depth? → Component specs + tokens · + Redlines per screen · Tokens only
