# Platform: command line (CLI and TUI)

The design is text: command grammar, help, output, errors, prompts and colour roles. The user's terminal owns the font and the actual colours.

- **Command grammar**: one consistent shape (`tool <noun> <verb>` or `tool <verb> <noun>`), never mixed. Long flags spelled out (`--output`), short ones only for the most used (`-o`). Standard flags everywhere: `-h`/`--help`, `--version`, `--json`, `--quiet`, `--verbose`, `--yes`, `--no-input`.
- **Help**: usage line, one-sentence description, commands grouped by task, flags with type and default, 2–3 real examples, a docs link. `tool` with no arguments prints short help, not an error. Suggest the nearest command on a typo.
- **Output**:
  - Data to stdout, messages and progress to stderr, so pipes stay clean.
  - Human output by default; `--json` (stable schema) and `--plain` (one record per line, no decoration) for scripts.
  - Lead with the result: one line saying what changed, then details. Silence on success only for Unix-style filters.
  - Tables: left-aligned text, right-aligned numbers, no borders by default; truncate the middle of IDs and paths (`abc12…9f0e`).
- **Width**: fits 80 columns, still readable at 40, wraps to `COLUMNS`. No hard-coded widths or ASCII art banners.
- **Colour** (roles, not RGB):
  - Map semantic roles to the 16 ANSI colours: error red, warning yellow, success green, accent cyan or blue, muted = dim. The user's theme sets the real values, so test on a light and a dark terminal theme.
  - Never colour-only: prefix `error:`, `warning:`, or a symbol with an ASCII fallback (`✓`/`ok`, `✗`/`x`).
  - Honour `NO_COLOR`, `FORCE_COLOR` and `TERM=dumb`; no colour, spinners or cursor movement when stdout is not a TTY.
  - ≤ 4 colours in normal output (the noise budget applies); bold for the one thing to read.
- **Feedback**: spinner with a label for waits of 1–5s; progress bar with count and ETA beyond that; a final one-line result either way. Ctrl+C exits cleanly and says what was left undone.
- **Errors**: what happened, why, and the exact command to fix it. Include an error code or docs link for repeatable ones. Exit codes documented (0 ok, 1 failure, 2 usage error, more only if scripts need them). No stack traces unless `--verbose`.
- **Prompts**: every prompt has a flag equivalent and a default shown in the prompt (`[Y/n]`). Without a TTY or with `--no-input`, fail with the flag to pass instead of hanging. Destructive actions state the blast radius and need `--yes` or a typed confirmation.
- **TUI** (ratatui, bubbletea, textual, ink): footer hint bar with the 3–5 key actions, `?` help overlay, `q`/Esc to back out, arrow and vim keys, visible focus that is not colour-only (reverse video or a marker), graceful resize down to 80x24, mouse optional.
- **Accessibility**: screen readers read the stream linearly. Avoid box-drawing and spinners in non-TUI output, offer `--plain`, and keep status words in text.
- **Prototype**:
  - Stack found (commander, yargs, oclif, ink, clap, cobra, click, typer, rich, textual): write the help and output copy in the stack, behind the real commands.
  - Otherwise: `cli-spec.md` (command tree, flags, exit codes, every message) plus HTML transcript screens from `templates/prototype/example-terminal.html`, one per command, with success, empty, error, `--help` and `NO_COLOR` states. Terminal colours use the semantic tokens.
- **Verify**: run `--help` and each sample command, then again piped (`| cat`), with `NO_COLOR=1` and with `COLUMNS=40`. Read the output: nothing breaks, nothing relies on colour.
- **Avoid**: fake typing animations, emoji as status, gradients and figlet banners, walls of text before the result, prompts with no flag.
