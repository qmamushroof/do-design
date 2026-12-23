# do-design state
phase: 0
depth:
mode: full
out: design/
updated: <YYYY-MM-DD>

<!-- Edit with scripts/state.mjs (by hand only if it is unavailable; keep the format). No em dashes. Paths relative to the project root, never absolute. -->

## Checklist
- [ ] 0: preferences and .do-design/rules.md read
- [ ] 0: project docs scanned into Doc constraints
- [ ] 0: doctor run
- [ ] 1: depth asked with round 1
- [ ] 1: avoid and refs asked
- [ ] 1: every visual doc constraint asked
- [ ] 2: research has N exemplars with screenshots
- [ ] 2: reference reactions recorded, or skipped with a reason
- [ ] 3: read content.md
- [ ] 3: content model sourced (file:line or NEW)
- [ ] 3: every screen has a Job and a First view
- [ ] 3: requirement coverage listed, uncovered items shown
- [ ] 4: read anti-slop.md · core.md · platform file · pattern files
- [ ] 4: gates passed (slop, distinctness, quiet baseline, noise lint)
- [ ] 4: one CSS per direction
- [ ] 4: carried over recorded
- [ ] 5: contrast clean
- [ ] 5: shell components in system.html
- [ ] 6a: read content.md
- [ ] 6a: read motion.md
- [ ] 6a: read accessibility.md
- [ ] 6a: read anti-slop.md (Completeness floor)
- [ ] 6a: prototype copied from templates/prototype
- [ ] 6a: one finished reference screen per job
- [ ] 6b: PROPOSED merged, consistency checked
- [ ] 6b: gallery uses the real components
- [ ] 7: critic re-score after last fix pass
- [ ] 7: zoom check clean
- [ ] 7: rendered markup linted
- [ ] 7: audit.md has scores for every pass
- [ ] 8: spec deltas and open questions in handoff

## Project
brief: <1–3 lines>
stack: <detected or none>
target: <static | route path>
delivery: <pwa | csp | none>
shots: <playwright | browser-tool | none>
prefs: <files loaded, keys pre-answered>
domains: <slug(s)>
platforms: <file(s)>
patterns: <file(s) or none>
screens: <number of screens in scope, set in phase 3>
scope_docs: <relative paths or none>

## Doc constraints
<!-- - [visual|content|scope] <decision> (<file>:<line>) -->

## Answers
<key: value, keys from questions/bank.md; prefix inferred ones with assumed:>

## Research
<3–5 takeaways>

## References
<!-- - <like|dislike> <relative capture path>: <why, in the user's words> -->

## Direction
<chosen name, thesis, signature, component vocabulary>
Carried over: <what the user kept from the directions not chosen, or nothing>

## Gates
<!-- Written by state.mjs gate. What the user answered when shown pictures. A: direction · B: reference screens · C: each wave -->

## Decisions
<non-obvious decisions + one-line why>

## Doc deltas
| Doc file:line | Documented value | Design value | User decision |
|---|---|---|---|

## Open questions
<!-- GAP: and NEW (needs owner) items -->

## Changelog
