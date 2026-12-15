# Platform: voice and conversational audio (Alexa, Google Assistant, Siri Shortcuts/App Intents, IVR phone systems, voice modes in apps)

There is no screen to scan. Users hold everything in memory, so the design is the dialog: prompts, turns, recovery and timing.

- **Deliverable**: a dialog spec, not screens. Intents with sample utterances, slots and their types, prompts, reprompts, confirmations, errors and exits.
- **Prompts**:
  - Short: one idea per turn, under about 8 seconds of speech. Most important word last.
  - Offer at most 3 choices; say the most likely first. For longer lists, read 3 and offer "more".
  - Ask questions that are easy to answer ("Which size, small, medium or large?") rather than open ones when a slot is required.
- **Turn-taking**: tell the user when it is their turn; set expectations for long tasks ("This takes about 10 seconds"); never talk over the user (support barge-in).
- **Recovery**:
  - No input: reprompt once with a simpler question, then offer help or exit.
  - No match: rephrase with examples; after 2 failures, offer an alternative path (app, agent, web).
  - Always support "help", "repeat", "go back", "stop" and "cancel".
- **Confirmation**: implicit for low-risk ("Okay, 7am alarm set."), explicit for money, deletion, messages and anything irreversible.
- **Persona**: consistent voice and wording (per `rules/content.md`); no fake laughter or filler; numbers, dates and money spoken in natural locale formats (SSML say-as).
- **Multimodal**: on devices with screens (Echo Show, Nest Hub, car), the screen supports the voice (cards, lists, captions), never replaces it.
- **IVR**: shortest path to a human stated early; menus of 4 or fewer; let callers speak or key in; repeat on request; callback option on long waits.
- **Privacy**: say when recording or listening; sensitive info (balances, health) needs voice match or PIN and is not read aloud by default.
- **Accessibility**: captions or transcripts where a screen exists, adjustable speech rate, works for non-standard speech (patient timeouts, retries).
- **Prototype**: `vui-spec.md` (intent table, slot types, sample dialogs for happy path, no input, no match, help, exit) plus HTML transcript screens built from `templates/prototype/example-terminal.html` styling with speaker labels (User / Assistant) and states for each error path. Optional browser speech synthesis demo for timing.
- **Verify**: read every prompt aloud and time it; test with someone who has not seen the spec; every error path ends somewhere useful.
- **Avoid**: long menus read aloud, "I didn't get that" loops, jokes on error, asking for information already given, visual-only answers on voice-first devices.
