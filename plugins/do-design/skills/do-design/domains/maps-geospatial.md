# Maps & geospatial
Scope: GIS tools, map-first apps, navigation, store/location finders, geospatial analytics, drone/satellite imagery, emergency dispatch maps, outdoor and trail apps. Related: logistics-industrial, mobility-automotive, real-estate, travel-hospitality. Patterns: `patterns/realtime-data.md`, `patterns/charts.md`.
## Users & trust drivers
- GIS analysts on desktop with large datasets; field users on mobile in sunlight with gloves or one hand; consumers finding a place fast.
- Trust = accurate positions with stated precision, current data, clear legends, reliable offline maps.
- Destroyers: stale positions shown as live, unreadable labels over imagery, maps that trap scroll, no list alternative.
## Must-have patterns
- Map plus list: synced selection, list as accessible equivalent, results update with viewport (with an explicit "search this area").
- Layers panel: toggle, opacity, order, legend per layer, data source and date.
- Clustering and level-of-detail for dense points; spiderfy or list on cluster click.
- Search: places and coordinates, recent, current location with permission pre-prompt and accuracy radius.
- Measurement and drawing tools: distance, area, polygons, with units and snapping.
- Time slider for temporal data; playback with speed control.
## Key screens
- Map home, search results (map/list), place or feature detail, layers/legend, directions or route, offline area download, data import, sharing.
## Visual register
- Range: calm basemap with one data accent (Felt, Mapbox Studio styles), utilitarian GIS (QGIS, ArcGIS Pro), outdoor high-contrast (Gaia, FATMAP).
- Muted basemap so data layers carry colour; labels with halos; dark basemap for night and control rooms.
- Sequential and diverging ramps for choropleths, classed with stated breaks; categorical max 7 hues. Tired default to avoid: spinning 3D globe heroes, neon heatmaps over satellite imagery, pins as the only encoding.
## Domain rules
- Every map shows scale, attribution, north if rotatable, and data date; units follow locale (km/mi) with a toggle.
- Status and category by colour plus shape or icon; legends always reachable.
- Keyboard: pan with arrows, zoom with +/-, focusable features in reading order; screen readers get the list view and feature summaries.
- Map does not capture page scroll on web; two-finger or ctrl+scroll to zoom with a hint.
- Location privacy: ask at the moment of need, show what is shared and for how long, easy stop.
## Anti-patterns
- Choropleth of raw counts instead of rates; rainbow ramps.
- Popups covering the selected feature on mobile; tiny tap targets on pins.
- Infinite-load pins with no clustering.
## Research seeds
- Exemplars: Felt, Google Maps, Apple Maps, Mapbox, ArcGIS Online, Gaia GPS, Strava, Windy.
- Queries: "map list sync UX", "GIS web app UI design", "map layer panel design", "choropleth legend best practices".
