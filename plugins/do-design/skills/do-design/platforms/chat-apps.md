# Platform: chat apps and bots (Slack, Microsoft Teams, Discord)

The host renders the style; the design is content, structure, interaction and timing. Your palette and fonts do not apply.

- **Building blocks**: Slack Block Kit (sections, context, actions, modals, App Home), Teams Adaptive Cards (with `Action.Execute` refresh), Discord embeds and components (buttons, select menus, modals). Design within their limits: no custom CSS, limited layout, mobile clients render narrower.
- **Messages**:
  - One purpose per message. Lead with the key fact (status, amount, who, when), then context in a muted line.
  - ≤ 2 buttons, one primary; overflow menus for the rest. Every button names its result ("Approve request", not "OK").
  - Update the original message after an action (state, who acted, when) instead of posting a new one.
  - Threads for follow-ups; never flood a channel. Ephemeral messages for replies only one person needs.
- **Commands**: slash command grammar like `platforms/cli.md` (`/tool <verb> <args>`), a `help` subcommand, and autocomplete hints. Natural-language bots still show what they can do on first contact.
- **Modals and forms**: short (≤ 5 inputs), labelled, validation messages next to the field, submit label says what happens.
- **Home or landing surface** (Slack App Home, Teams tab, Discord onboarding): status at a glance and the 2–3 main actions, not a manual.
- **Notifications**: respect quiet hours and user settings; batch low-priority events into a digest; mentions only for people who must act.
- **States**: not connected or signed out, permission missing, empty result, error with a retry action, action already taken by someone else, expired.
- **Accessibility**: real text, not text in images; alt text on images; status words, not emoji alone; keep structure linear for screen readers.
- **Prototype**: HTML mocks of each message, modal and home surface at the host's desktop width (~600px message column) and mobile (375), styled neutrally to resemble the host; ship the JSON payloads (Block Kit, Adaptive Card) in the handoff. Use the host's own preview tool (Block Kit Builder, Adaptive Cards Designer) when available.
- **Avoid**: walls of fields, every message with buttons, emoji-led formatting, bots that post on every event, messages that only make sense in a thread.
