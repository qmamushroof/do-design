# <Product> design system

Source of truth: `tokens.json` → generated `tokens.css`. Never hardcode values. Current rules only, under 16 KB: history goes to the changelog in `state.md`. No em dashes in docs or UI copy.

## Principles
1. <specific principle → what it means in practice>
2.
3.

## Direction
<name>: <thesis>. Signature: <move>. Quiet elsewhere: <how>.
Component vocabulary: status <text + icon>, secondary actions <ghost>, containers <cards for objects / hairline / spaced>, links <underlined / on hover / colour>, radius <band>.
Signature on inner pages: <smaller form>. Images: <page type → role, see rules/imagery.md>.

## Color
| Role | Light | Dark | Use |
|---|---|---|---|

## Typography
Families: display <>, body <>, mono <> (code and IDs only). Ratio <>. Weights shipped: <>.
| Token | Size / line-height / weight / tracking | Use |
|---|---|---|

## Space · Radius · Elevation · Motion
<scales as compact tables>

## Layout and page frame
Breakpoints, grid, gutters.
- `.page`: single-column pages, centred, max <1120px>.
- `.page-wide`: tool views, full width from the gutter.
- `.page-head`: title left; actions right, order ghost, ghost, ⋯, primary. Breadcrumbs and title share the content column.
- Zoom: holds at 25–400% browser zoom and 200% text zoom.

## Noise budget
Max 2 tags per row/header · max 1 filled + 1 outlined button per toolbar · each datum once per view · no pattern fills · no box in a box · status = icon + word.

## Completeness floor
Every page: focal point + one supporting element beyond title, text and links · objects as cards or rich rows · signature in its smaller form · totals match the data.

## Components
### <Component>
Anatomy · Variants · Sizes · States (default/hover/focus/active/disabled with reason/loading/invalid/selected) · Tokens · A11y (role, keys).

## Do / Don't
- Do <x>. Don't <y>.
