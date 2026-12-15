# Data & analytics
Scope: BI tools, notebooks, SQL editors, data catalogs, spreadsheets, ETL/pipelines, ML experiment tracking, scientific and research data tools. Related: saas-dashboard, devtools, ai-product. Patterns: `patterns/charts.md`, `patterns/dense-workspace.md`, `patterns/realtime-data.md`.
## Users & trust drivers
- Analysts and data scientists on desktop for long sessions; business users consuming shared dashboards; researchers needing reproducibility.
- Trust = numbers that reconcile, visible lineage and freshness, reproducible queries, clear definitions of every metric.
- Destroyers: silent nulls or sampling, charts that hide their filters, lost query results, metric names that mean two things.
## Must-have patterns
- Query editor: syntax highlight, autocomplete on schema, run selection, result grid, history, saved queries, cost/row estimate.
- Result grid: virtualized, column types, null shown distinctly, sort/filter, column stats, copy as CSV/TSV/Markdown.
- Notebook: cells with run state and execution count, outputs collapsible, kernel status, variables panel.
- Chart builder: pick fields, suggest chart type, encodings visible, filters and aggregation stated on the chart.
- Catalog: dataset pages with schema, owners, freshness, lineage graph, usage, quality checks.
- Pipeline runs: DAG view, task status, durations, logs, retry from failed step.
## Key screens
- Home/recent, query editor, notebook, dashboard, chart builder, dataset detail, lineage, pipeline run detail, alerts, sharing/permissions.
## Visual register
- Range: calm precise (Hex, Observable, Mode), spreadsheet-familiar (Airtable, Google Sheets), dense pro (Databricks, Snowflake Snowsight).
- Neutral chrome, data colours from a validated categorical palette; one accent for actions.
- Tabular numerals, mono for code and identifiers; 13px grid text with a density toggle. Tired default to avoid: gradient area charts with no axis, gauge widgets, 3D pies, "AI insights" sparkle banners.
## Domain rules
- Every chart states measure, unit, aggregation, time range, filters and data-as-of; sampling and row limits disclosed.
- Null, zero, empty string and missing are visually different; never coerce silently.
- Long-running queries: show elapsed time, cancel, and keep partial results; never block the whole UI.
- Reproducibility: queries and notebooks versioned; parameters visible; shareable link restores exact state.
- Accessibility: chart data available as a table; keyboard navigation in grids; colour palettes tested for colour-blind users.
## Anti-patterns
- Dashboards with 20 equal tiles and no question they answer.
- Truncated axis that exaggerates change without marking the break.
- Results replaced by a spinner on re-run instead of showing stale results greyed with a running label.
## Research seeds
- Exemplars: Hex, Observable, Mode, Metabase, Databricks, dbt Cloud, Weights & Biases, Airtable.
- Queries: "BI tool UI design patterns", "SQL editor UX", "data catalog lineage UI", "notebook interface design".
