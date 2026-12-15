# Phase 1: Interview

## No brief?
If there is no brief in the arguments and the codebase doesn't make the product obvious, ask once in plain text: "What should I design? One or two sentences, plus any links, specs or screenshots." Wait for the answer.

## Depth
If depth isn't in the arguments or preferences, ask it **in the same Ask call as round 1 (see SKILL.md "Harness"; plain numbered list if there is no question tool)** (depth + 3 round-1 questions). Never send a call that contains only the depth question.
- **Skip all**: I infer everything and list my assumptions.
- **Quick**: about 8 questions (rounds 1–2).
- **Standard**: about 16 questions (rounds 1–4). Mark it (Recommended) for a new product.
- **Deep**: about 32 questions (rounds 1–8). Mark it (Recommended) for a complex product or one with a brand.
Until depth is known, round 1 is the same for every depth, so nothing is wasted.

## Asking
- Use `questions/bank.md`. Quick = R1–R2, Standard = R1–R4, Deep = R1–R8. `avoid` (R1) and `refs` (R2) are asked at every depth, including Quick.
- Send one Ask call (or one numbered-list message) per round, with at most 4 questions per call.
- **Drop** any question already answered by the brief, the codebase, preferences, project rules or an earlier answer. Merge in the next round's questions to keep calls full. Fewer calls is better.
- **Never drop a visual-identity question because a project doc pre-answers it.** For every `visual` row in `## Doc constraints` (type, colour/palette, radius, density, theme toggle, copy style), ask the matching bank question with the doc value as option 1, labelled "Keep: per <file>", plus "Let the design decide (Recommended)" when the doc value is an anti-slop tell, and "Change it". Record the answer; if it departs from the doc, append a row to `## Doc deltas`.
- Tailor the options to the brief and the domain card. Put the recommended option first, with "(Recommended)" and a one-line reason grounded in the domain.
- Make each question stand alone: name the product in it. No em dashes in question or option text.
- If an answer is "skip", "defaults" or "you decide" (typed via Other), stop asking. Use the recommendations for everything left, but still record `avoid` defaults: generic AI look, too many colours, busy borders.

## After round 1
- Pick 1–2 domain cards from `domains/_index.md`. Read them; blend them if the product spans two. Pick the platform file(s) from `platforms/_index.md` and 0-2 interaction patterns from `patterns/_index.md` (realtime data, dense workspace, canvas editor, multiplayer, charts). Read only those. If nothing fits, use the nearest file plus research and note the gap in `state.md`. Record them as `domains:`, `platforms:`, `patterns:`.
- **Start research now**: spawn `design-researcher` in the background (see `workflow/2-research.md`). The remaining rounds run while it works; send `refs` to it as soon as they arrive.

## Skip mode
Infer every bank key from the brief, the domain card and the codebase. Write them as `assumed:` entries in `state.md`. Doc `visual` constraints are still listed as open questions at the Phase 3 checkpoint. Show everything in one compact list there.

## Record
Write answers with `state.mjs append Answers "key: value"`, using the keys in the bank. Tick phase 1. Then go to `workflow/2-research.md`.
