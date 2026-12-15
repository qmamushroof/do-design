# Trading & markets
Scope: pro trading terminals, brokerages, crypto exchanges, prop/algo desks, market data, prediction markets, OMS/EMS. Related: fintech, data-analytics, saas-dashboard. Patterns: `patterns/realtime-data.md`, `patterns/dense-workspace.md`, `patterns/charts.md`.
## Users & trust drivers
- Active traders on 1-4 large monitors for whole sessions, keyboard-heavy; retail investors on mobile checking positions between tasks.
- Moments of high stress: fast markets, partial fills, rejections, margin calls, halts, liquidation warnings, outages.
- Trust = exact prices and sizes, visible latency and feed status, predictable order entry, instant fill confirmation, nothing moving under the pointer.
## Must-have patterns
- Order ticket: side, type (market, limit, stop, stop-limit, OCO), size in units and notional, price with tick-size stepping, TIF, est. cost/fees/margin impact, pre-trade checks; buy and sell differ by label and position, not colour alone.
- Order book / depth: bid and ask ladders with size bars, cumulative depth, spread readout, grouping by price increment, own orders marked in book.
- Price ladder (DOM): click-to-trade at price with working orders inline, drag to modify, one-key cancel-all.
- Blotter: working orders, fills, positions with avg price, realized/unrealized PnL, cancel/modify inline, filters by account and symbol.
- Watchlist: last, change, % change, volume, bid/ask, sparkline; sortable, reorderable, symbol search with exchange and asset class.
- Charting: candles/OHLC/line, intervals, indicators, drawing tools, multi-chart grid linked by symbol colour groups.
## Key screens
- Workspace (multi-panel), symbol detail, order ticket, order book, positions/blotter, account/margin, alerts, history/statements, market overview/screener, funding/transfers.
## Visual register
- Range: dense pro terminal (Bloomberg, IBKR TWS, Kraken Pro), modern clean pro (TradingView, Hyperliquid), calm retail (Public, Wealthsimple).
- Dark default for pro tools, light option for daylight desks; neutral chrome so bid/ask, gain/loss and alerts carry the only colour.
- Tabular mono or tabular sans numerals everywhere; fixed column widths so digits never jitter; 12-13px data text in pro mode. Tired default to avoid: neon green/red on black glow, rocket emoji, 3D coins, casino-style confetti on fills.
## Domain rules
- Price flash on tick: background tint fading in under 500ms, at most 3 flashes/s per cell, none under reduced motion; direction also shown by arrow or sign.
- Gain/loss and bid/ask never colour-only; offer a colour-blind palette (blue/orange) and a "red is up" regional option (CN, JP, KR).
- Fat-finger guards: confirm when size or price deviates beyond a set threshold from last or from typical size; per-account limits shown; confirmation skippable only by explicit setting.
- Show feed status (live, delayed 15m, stale, disconnected), market session (pre, regular, after, closed, halted) and exchange time zone at all times.
- Regulatory: risk disclosures before leveraged products (MiFID II, ESMA CFD warnings), best-execution info, PDT rules (FINRA) where relevant; no gamified rewards for trading.
## Anti-patterns
- Rows reordering by price while the user is about to click; layout reflow on every tick.
- Market order as the default type with no estimated slippage; hidden fees until after fill.
- Fake perfect charts and round balances in mockups; celebratory animation on trades.
## Research seeds
- Exemplars: TradingView, Bloomberg Terminal, Interactive Brokers, Kraken Pro, Hyperliquid, Binance Pro, Thinkorswim, Kalshi.
- Queries: "trading terminal UI design", "order book depth UI", "crypto exchange pro trading layout", "DOM price ladder design".
