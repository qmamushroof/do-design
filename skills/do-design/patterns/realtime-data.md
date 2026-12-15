# Pattern: real-time data

Values change while the user is looking. The design must keep the screen trustworthy, readable and still enough to act on.

- **Connection state, always visible**: one compact status with text: Live, Delayed (with amount), Reconnecting (with attempt or countdown), Offline, Paused. Icon + word, never a coloured dot alone. Place it near the data it describes or in the page head.
- **Freshness**: show "as of" time or age ("updated 3 s ago") per view, and per row or widget when sources differ. Mark stale data (older than its expected interval) visually distinct: muted text plus a "stale" label, never shown as live.
- **Update rate**:
  - Batch incoming messages and render at most 4-10 times per second; numbers that change faster are unreadable.
  - Throttle per cell, coalesce bursts, drop intermediate values, never queue an animation backlog.
- **Change cues**:
  - A brief background tint (under 500 ms fade) or a direction arrow when a value changes; at most 3 flashes per second per element (WCAG 2.3.1).
  - Under `prefers-reduced-motion`, no fades: show the arrow or sign only.
  - Direction never by colour alone: sign, arrow or label too.
- **Stability**:
  - Rows never move under the pointer or keyboard focus: freeze sort and insertion while hovering or focused, and show "N new" to apply.
  - New items in feeds and logs insert above with a "N new items" pill only when the user is scrolled away from the live edge; auto-follow only at the edge (live tail toggle).
  - Fixed column widths and tabular numerals so digits do not jitter; reserve space for the widest expected value.
  - Never reset scroll, selection, open panels or form input on refresh.
- **Pause and resume**: a user-controlled pause for streams and auto-updating lists (WCAG 2.2.2 for content that moves or updates). Paused state is obvious and shows how much was missed.
- **Reconnect and gaps**: exponential backoff with a manual "Retry now"; after reconnect, backfill missed data or mark the gap on charts and logs; handle out-of-order messages by sequence or timestamp.
- **User actions on live data**:
  - Optimistic UI only for safe actions; show pending, then confirmed or rejected with the server's reason.
  - Act on the value the user saw: confirmations restate the price or state at time of action and warn if it moved beyond a threshold.
- **Screen readers**: do not announce every tick. Use `aria-live="polite"` for user-relevant events only (threshold crossed, order filled, connection lost); offer a "announce changes" setting; provide a static snapshot table.
- **Alerts**: thresholds user-configurable, deduplicated, grouped; flood control with a summary ("12 more alerts").
- **Performance**: virtualize long lists; update only changed cells; keep input latency under 100 ms even during bursts.
- **States to design**: connecting, live, delayed, paused, reconnecting, offline with cached data, stale, empty (no events yet), error (feed rejected or permission lost), market or source closed.
- **Prototype**: start from `templates/prototype/example-live.html`: simulated ticks with pause on hover/focus, connection status, data-as-of, and `?state=` for paused, reconnecting, stale and error.
- **Verify**: watch one minute of updates at 1280 and 375; nothing shifts under the pointer; reduced motion removes fades; screen reader announces only the configured events; disconnect and reconnect paths show the right status.
- **Avoid**: animated counters that roll digits, blinking text, auto-scroll that fights the user, spinner overlays on every refresh, "live" badges on cached data.
