# Question bank

Format: `key` [header ≤12 chars] question → options (first = usual default; re-rank per domain). Use `multi` for multiSelect.
Picture questions (`richness`, `containers`, `links`): show a capture of `templates/taste.html` first (see `workflow/1-interview.md` "Pictures before labels").
Rewrite option text to fit the product. Keep labels ≤5 words and descriptions ≤15 words. No em dashes in questions or options.
If a project doc sets the value (see `state.md` `## Doc constraints`), option 1 is "Keep: per <file>" for `type`, `color`, `radius`, `density`, `theme`, `voice`.

## R1 Foundation (every depth; asked together with depth when depth is unknown)
- `product` [Product] What are we designing? → Marketing/landing site · Web app · Dashboard/admin · Mobile app · Desktop app · E-commerce · Email set · CLI/TUI tool · Editor/IDE extension · Browser extension · Chat app/bot · Trading/realtime terminal · Watch/TV/car app · Voice assistant · XR/spatial app · Kiosk/POS/embedded · Game UI · Widget/notification
- `platforms` [Platforms] `multi` Which platforms and primary device? → Responsive web, mobile-first · Responsive web, desktop-first · iOS + Android · Desktop app · Terminal (CLI/TUI) · Editor/IDE (VS Code, JetBrains) · Browser extension · Chat (Slack, Teams, Discord) · Watch (watchOS, Wear OS) · TV (tvOS, Android TV, Roku) · Car (CarPlay, Android Auto) · Voice (Alexa, phone IVR) · XR (visionOS, Quest, WebXR) · Kiosk/POS/touch panel · Game engine UI · OS widgets/notifications
- Only 4 options fit one question: show the 4 most likely for the brief and the detected stack (phase 0), and let Other cover the rest. For `product` and `platforms`, a detected non-web stack (CLI, extension, bot, watch, TV, car, voice, XR, kiosk, game engine) is option 1.
- `audience` [Audience] Who are the primary users? → General consumers · Professionals/experts · Internal team · Specific group (kids, seniors, clinicians…)
- `avoid` [Avoid] `multi` What should this design avoid? → Empty or unfinished-looking pages · Generic AI look (em dashes, pill badges, glow, gradients) · Too many colours · Busy borders and boxes · Monospace everywhere (Other: type your own). Always offer the first two: one guards against too little, the other against too much
- `goal` [Goal] What's the #1 action the design must drive? → Sign up/convert · Complete a core task fast · Monitor and decide · Browse and discover (ask in R2 if R1 is full)

## R2 Scope (every depth)
- `refs` [References] Name 1–3 products whose look you like, or skip → I'll react to screenshots (Recommended) · I'll name some (Other) · Match a competitor (Other) · Let research choose
- `scope` [Scope] How much should I design? → Core flow end-to-end (5–8 screens) · Key screens only (3–4) · Full product map (10+, built and reviewed in waves) · Single page. Above about 12 screens, say how many waves and how many screens each has
- `directions` [Directions] Explore directions first? → 1 recommended direction · 3 distinct directions, pick one
- `brand` [Brand] What brand assets exist? → None, create identity · Logo + colors · Full brand guide · Existing design system/code
- `theme` [Theme] Color modes? → Light + dark · Light only · Dark only · Follow system, both (no manual toggle)

## R3 Personality (Standard+)
- `personality` [Personality] Which personality fits? → Calm & precise · Warm & human · Bold & expressive · Editorial & refined · Playful
- `density` [Density] Information density? → Balanced · Airy, focused · Compact · Data-dense
- `type` [Typography] Typographic voice? → Characterful sans (e.g. IBM Plex, Source Sans 3) · Grotesk/neo-grotesk sans · Serif display + sans body · Let research decide · System stack (zero bytes, looks generic)
- `color` [Color] Color strategy? → Neutral + one sharp accent (max 4 hues) · Brand-led bold · Muted natural tones · High-contrast duotone
- `richness` [Fullness] (picture) How full should inner pages feel? → Balanced: focal point, then content · Rich: pictures, facts, side content · Sparse: title, text, links. This is not `density`: density is how tight, richness is how much. "Calm" and "sparse" are different answers, never infer one from the other

## R4 Layout system (Standard+)
- `frame` [Page width] Page width for single-column pages? → Centred column (Recommended) · Full width · Left-aligned
- `radius` [Corners] Corner style? → Subtle 3–6px · Sharp 0–2px · Soft 8–12px · Round 16px+/pill
- `nav` [Navigation] Primary navigation? → Sidebar · Top bar · Bottom tabs (mobile) · Command palette + minimal chrome
- `width` [Layout] Content width and grid? → 12-col, max 1200px · Fluid full-width (tools) · Narrow reading column 680–760px · Asymmetric editorial grid
- `imagery` [Imagery] `multi` Which pages should carry images? → Home and landing · Guides and articles · Listings and cards · Task pages · None (typographic). Ask the size in the same call: thumbnail, beside the content, or full-width cover (roles in `rules/imagery.md`). Once answered, every direction follows it
- `containers` [Lists] (picture, Deep) How should list items be held together? → Soft filled cards · Outlined cards · Ruled rows
- `links` [Links] (picture, Deep) How should links look inside text? → Underlined · Underline on hover · Colour only (tell the user the accessibility cost, `rules/accessibility.md`)

## R5 Content & feel (Deep)
- `content` [Content] Content source? → Realistic generated content · I'll provide copy · Mix: I give key copy
- `motion` [Motion] Motion level? → Subtle functional (150–250ms) · Minimal/none · Expressive, choreographed
- `image_source` [Images] (skip if `imagery` is none) What kind of images, and what must not appear? → Real photographs · Illustration · Product screens or data · Generated images (Other: limits, for example no visible people)
- `icons` [Icons] Icon style? → Line 1.5px (Lucide/Tabler) · Phosphor (weights) · Filled/Material Symbols · Platform native (SF/Material)

## R6 Quality bars (Deep)
- `a11y` [Access] Accessibility target? → WCAG 2.2 AA · AAA where feasible · AA + seniors/low vision tuning
- `i18n` [Language] Localization? → Single language · Multi-language (+30% text) · Includes RTL
- `devices` [Devices] Constraints? → Modern devices · Low-end/slow network · Touch + keyboard both · Kiosk/large screen

## R7 Voice (Deep)
- `voice` [Voice] Copy voice? → Plain & direct · Friendly · Formal/authoritative · Witty
- `signature` [Signature] Where to spend boldness? → Typography · Color · Layout/composition · Motion/interaction

## R8 Delivery (Deep)
- `fidelity` [Fidelity] Fidelity? → High-fidelity interactive · Mid-fi, real layout, light styling · Wireframe first, then hi-fi
- `handoff` [Handoff] Handoff depth? → Component specs + tokens · + Redlines per screen · Tokens only

## After research (Standard+; not part of a round)
- `ref_reactions` [References] `multi` Show 6 to 8 real screenshots from research, numbered. Which of these feel right for <product>? → up to 4 captures per question, then in one line: what do you like, and what do you dislike? See `workflow/2-research.md` "Show the captures"

## Not asked: defaults (still valid keys in preferences, project rules and briefs)
- `spacing`: 4px base, 8px rhythm · `states`: empty, loading, error and edge · `tokens_out`: CSS variables and DTCG JSON, plus Tailwind when detected · `tech`: auto-detect
