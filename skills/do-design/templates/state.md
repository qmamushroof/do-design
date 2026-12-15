# do-design state
phase: 0
depth:
mode: full
out: design/
updated: <YYYY-MM-DD>

<!-- Edit only with scripts/state.mjs. No em dashes. Paths relative to the project root, never absolute. -->

## Checklist
- [ ] 0: preferences read
- [ ] 0: project docs scanned into Doc constraints
- [ ] 0: doctor run
- [ ] 1: depth asked with round 1
- [ ] 1: avoid and refs asked
- [ ] 1: every visual doc constraint asked
- [ ] 2: research has N exemplars with screenshots
- [ ] 3: read content.md
- [ ] 3: content model sourced (file:line or NEW)
- [ ] 4: read anti-slop.md · core.md · platform file · pattern files
- [ ] 4: gates passed (slop, distinctness, quiet baseline, noise lint)
- [ ] 4: one CSS per direction
- [ ] 5: contrast clean
- [ ] 5: shell components in system.html
- [ ] 6: read content.md
- [ ] 6: read motion.md
- [ ] 6: read accessibility.md
- [ ] 6: prototype copied from templates/prototype
- [ ] 6: one reference screen per archetype
- [ ] 6: PROPOSED merged, consistency checked
- [ ] 7: critic re-score after last fix pass
- [ ] 7: zoom check clean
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
scope_docs: <relative paths or none>

## Doc constraints
<!-- - [visual|content|scope] <decision> (<file>:<line>) -->

## Answers
<key: value, keys from questions/bank.md; prefix inferred ones with assumed:>

## Research
<3–5 takeaways>

## Direction
<chosen name, thesis, signature, component vocabulary>

## Decisions
<non-obvious decisions + one-line why>

## Doc deltas
| Doc file:line | Documented value | Design value | User decision |
|---|---|---|---|

## Open questions
<!-- GAP: and NEW (needs owner) items -->

## Changelog
