# Mobility & automotive
Scope: ride-hailing, micromobility, car sharing and rental, EV charging, parking, transit, connected car companion apps, in-vehicle infotainment. Related: travel-hospitality, maps-geospatial, logistics-industrial. Platform: `platforms/automotive.md` for in-car screens. Patterns: `patterns/realtime-data.md`.
## Users & trust drivers
- Riders and drivers on mobile, often walking, in transit or in a hurry; car owners checking charge or unlocking remotely; drivers in motion who must not be distracted.
- Trust = live accurate ETA and vehicle position, upfront price, safety features within reach, reliable unlock and charge state.
- Destroyers: surge surprises, ghost vehicles, chargers shown free but occupied, remote commands with no confirmation of success.
## Must-have patterns
- Request flow: pickup and destination, options with price and ETA, payment, confirm; live map with vehicle approach and driver details.
- Trip in progress: route, ETA, share trip, safety toolkit (emergency call, report), contact driver masked.
- Charger and parking finder: map plus list, real-time availability, connector type, power, price, reservation.
- Remote vehicle control: lock, climate, charge limit, location; each command shows sending, done or failed with time.
- Vehicle status: range or charge, tyre pressure, service alerts, with units and data age.
- Receipts and trip history with fare breakdown.
## Key screens
- Home/map, destination search, ride options, matching, trip in progress, rating, wallet, charger finder, vehicle home, remote controls, trip history, safety center.
## Visual register
- Range: calm neutral map-first (Uber, Bolt), friendly bright (Lime, Bird), premium automotive (Rivian, Polestar, Tesla app).
- Map dominant with a bottom sheet; large primary action reachable by thumb.
- High-contrast legible type for outdoor glare; dark mode for night use. Tired default to avoid: glowing car renders on black, speedometer gauges for every metric, gradient route lines with no legend.
## Domain rules
- Price shown before commit, with what could change it; surge or dynamic pricing explained.
- Remote commands are idempotent, show progress and result, and warn when the vehicle is offline.
- Safety and emergency actions reachable in one tap during trips; location sharing explicit and time-limited.
- Distraction: driver-facing screens follow `platforms/automotive.md` limits; companion apps never require interaction while driving.
- Units and charge in user locale (km/mi, kWh, %); show estimate assumptions.
## Anti-patterns
- Vehicles animating smoothly on the map from stale positions.
- Hidden fees at trip end; cancellation fees not shown before cancel.
- Unlock buttons that show success before the car confirms.
## Research seeds
- Exemplars: Uber, Bolt, Lime, Citymapper, Zap-Map, PlugShare, Rivian app, Polestar app, Transit.
- Queries: "ride hailing app UX", "EV charging app UI", "connected car app remote controls design".
