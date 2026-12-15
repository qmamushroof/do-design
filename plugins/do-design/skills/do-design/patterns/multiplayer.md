# Pattern: multiplayer and collaboration

Several people see and change the same thing at once (docs, canvases, boards, spreadsheets, shared dashboards, co-browsing).

- **Presence**: avatars of people currently here in the header, capped with "+N"; each person gets a stable colour plus their name or initials (never colour alone); idle people dimmed.
- **Live cursors and selections**: named cursor labels that fade after inactivity; remote selections outlined in the person's colour with a name tag; option to hide others' cursors.
- **Follow mode**: click an avatar to follow their view; obvious banner "Following Sam" with a stop action.
- **Edits**:
  - Changes from others appear in place without moving the local user's caret or scroll.
  - Conflicts are resolved automatically where possible (CRDT/OT); when not, show both versions and let the user choose.
  - Locked objects show who is editing and since when.
- **Comments**: pinned to objects or ranges, threads with resolve and reopen, mentions notify, comment mode separate from edit mode.
- **History and attribution**: version history with author and time, restore a version, highlight changes since last visit.
- **Permissions**: role shown (owner, editor, commenter, viewer); disabled controls explain the missing permission; share dialog states exactly who gains access.
- **Connection**: offline edits queue locally with a visible "Saved offline, N changes to sync"; reconnect merges and reports anything that needed a decision. Reuse the status rules in `patterns/realtime-data.md`.
- **Notifications**: batch activity into digests; mentions and assigned items notify immediately.
- **Accessibility**: screen reader announcements for joins/leaves are off by default and available as a setting; presence list available as text; remote cursors do not steal focus.
- **Prototype**: simulate 2-3 remote people with scripted cursor movement and an edit, a comment thread, the share dialog, and offline and conflict states via `?state=`.
- **Verify**: local typing never jumps when remote edits land; every presence and cursor has a text label; offline and conflict copy says what will happen.
- **Avoid**: rainbow of unlabelled cursors, notifications for every keystroke, silent overwrites, sharing that defaults to "anyone with the link can edit".
