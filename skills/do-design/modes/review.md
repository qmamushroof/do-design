# Mode: review

`/do-design review <path | url | route>`: audit existing UI and fix it.

1. **Target.** A path to a folder or file, a URL, or a running dev-server route. If none is given, ask with an MCQ listing likely candidates found via Glob (pages and routes).
2. **Context.** Read `.do-design/rules.md`, preferences, and `DESIGN.md` or theme files if they exist. Infer the domain → read 1 domain card and the platform file.
   - Non-browser targets: a CLI is reviewed from its help and output (run `--help` and sample commands, also piped, `NO_COLOR=1`, `COLUMNS=40`) and its message strings; an editor or browser extension from its manifest (`contributes`, `manifest.json`) plus webview or popup code; a chat app from its message payloads. Lint and shoot apply only to their HTML parts.
3. **Collect evidence** (parallel):
   - `node $S/lint.mjs <dir>`, adding `--tokens` if a `tokens.json` exists.
   - `node $S/shoot.mjs <url|file> --out <out>/review/shots --zoom --consistency --sheet --dom <out>/review/dom`, then run lint again with `--rendered <out>/review/dom`. Pages written by scripts can only be checked that way.
   - `node $S/contrast.mjs` if there is a `tokens.json`. Otherwise the a11y-auditor checks contrast from the CSS.
4. **Review.** Spawn `design-critic` (full mode, including Balance, Completeness and cross-screen Consistency) and `a11y-auditor` (including zoom) in parallel.
5. **Report.** Write `<out>/review.md` (no em dashes; every path relative to the project root, never absolute) with:
   - A scores table, and the worst screen by name.
   - Findings, grouped by severity (blocker / major / minor / polish). Each has its location (`file:line` or screen + region), the issue, the rule it breaks, and the fix.
   - The top 3 highest-leverage changes.
6. **Act.** Show a summary of 10 lines or fewer. MCQ: Fix blockers + majors (Recommended) / Fix everything / Report only / Redesign with full pipeline.
7. **Fix.** Use minimal, convention-respecting edits, then re-run only the failed checks. A fix that changes layout, frame, navigation, palette, type or radius across more than one screen is a design decision: ask one MCQ first. Append the results to `review.md`, then run `lint.mjs` on `review.md` itself (it must have zero `em-dash` and `abs-path` findings).
