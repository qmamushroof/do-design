# Pattern: charts and data visualisation

Any chart, sparkline, KPI tile or plot. Charts answer a question; design starts from the question.

- **Choose the form by the question**:
  - Change over time: line (continuous), column (discrete periods). Compare categories: horizontal bar, sorted. Part of a whole: stacked bar or a single proportion; pie or donut only for 2-4 parts.
  - Distribution: histogram, box or dot plot. Relationship: scatter. Geography: see `domains/maps-geospatial.md`. Exact values matter more than shape: a table.
- **Always state**: title as a finding or question, measure, unit, time range, aggregation (sum, average, p95), filters, data-as-of. Axis starts at zero for bars; mark any break.
- **Colour**:
  - Neutral for context, one accent for the focus series. Categorical palette of 7 hues or fewer, tested for colour-blind users and in both themes (3:1 against the background for marks).
  - Sequential ramps for ordered values, diverging around a meaningful midpoint. No rainbow ramps.
  - Series distinguishable without colour: direct labels at the line end, shape or dash patterns, or small multiples.
- **Labels**: direct labels over legends where possible; legends in series order; tabular numerals; consistent number formats (1.2K, 3.4M) with exact values in tooltips and tables.
- **Interaction**: tooltips on hover and on keyboard focus with exact value, date and series; crosshair for time series; brush or range presets for zoom; click to filter or drill only when it is obvious.
- **KPI tiles**: value with unit, comparison with explicit period ("+4.2% vs last 7 days"), sign and arrow (not colour only), sparkline without axes only when the trend is the point.
- **States**: loading skeleton in the chart's shape, empty ("No orders in this range" with a way to change the range), partial data marked, error with retry; never a blank frame.
- **Accessibility**: every chart has a text summary (the finding) and a data table alternative; focusable data points or a keyboard-navigable table; `role="img"` with a label for static SVG charts; no information in hover only.
- **Prototype**: inline SVG or a small charting library from a CDN; render real-looking data with noise and dips, not perfect curves.
- **Verify**: grayscale screenshot still readable; dark theme marks at 3:1; numbers in the chart match the table and KPI tiles.
- **Avoid**: 3D charts, dual axes without clear labels, gradients under every line, gauges and speedometers, ten equal tiles with no story, decimal precision that the data does not have.
