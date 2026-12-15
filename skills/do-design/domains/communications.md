# Communications
Scope: video meetings, voice/VoIP and softphones, webinars and live streaming, contact center and help desk agent desktops, team messaging, email clients. Related: social-community, productivity, crm-enterprise, ai-product. Patterns: `patterns/realtime-data.md`, `patterns/multiplayer.md`.
## Users & trust drivers
- Knowledge workers in back-to-back calls; agents handling many concurrent conversations under SLA; hosts running live events.
- Trust = always know if mic and camera are on, who can see and hear, call quality, and where a message went.
- Destroyers: hot mic surprises, lost recordings, notification storms, dropped calls with no rejoin, unclear presence.
## Must-have patterns
- Pre-join: device pickers with live preview and meter, mute state, name, background; join disabled with reason until ready.
- In-call: grid and speaker layouts, active speaker indicator, persistent mute/camera/share/leave controls, reactions, raise hand, captions toggle.
- Connection quality: per-participant and self indicators, reconnecting banner, automatic fallback to audio.
- Agent desktop: queue, conversation with customer context side panel, macros/templates, wrap-up codes, SLA timers, transfer.
- Messaging: threads, mentions, unread markers, delivery and read state, drafts saved, search.
- Recording and transcription: clear indicator for all participants, consent, where the file goes.
## Key screens
- Home/upcoming, pre-join, in-call, screen share, chat panel, participants, recordings, softphone dialer, agent queue and conversation, settings/devices.
## Visual register
- Range: calm neutral (Zoom, Google Meet), friendly (Around, Discord), dense agent desktop (Zendesk, Intercom, Front).
- Dark call stage so video stands out; light or system for messaging and agent tools.
- Red reserved for leave/end and recording; mute state shown by icon change and label. Tired default to avoid: gradient blobs behind avatars, floating 3D chat bubbles, emoji-heavy reactions bar.
## Domain rules
- Mic, camera, screen share and recording states always visible with text labels; never colour-only.
- Live captions available; transcripts searchable; keyboard shortcuts for mute and camera with visible hints.
- Notifications respect focus/DND and call state; batch messages during calls.
- Leaving is explicit and confirm-free, but ending for all requires confirmation.
- Privacy: recording consent per jurisdiction, data retention stated, guest access limits.
## Anti-patterns
- Controls that auto-hide so users cannot find mute.
- Ringing that ignores system DND; unread badges counting every reaction.
- Agent screens that force tab switching to find customer history.
## Research seeds
- Exemplars: Zoom, Google Meet, Around, Slack huddles, Discord, Intercom, Front, Zendesk Agent Workspace, Superhuman.
- Queries: "video call UI design", "contact center agent desktop UX", "pre-join screen design", "softphone UI".
