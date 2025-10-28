# Vehicle Movement on Map

Simple frontend-only project that simulates a vehicle moving on a map using Leaflet and a local `dummy-route.json` file.

## Files
- `index.html`
- `style.css`
- `app.js`
- `dummy-route.json`

## Run locally (VS Code)
1. Open the folder in VS Code.
2. Start a static server (in VS Code Terminal):
   - Python: `python -m http.server 3000`
   - OR: `npx serve .`
   - OR install VS Code extension `Live Server` and click "Go Live".
3. Open: `http://localhost:3000`

## Features
- Smooth vehicle movement with interpolation
- Vehicle rotates to face direction of travel
- Play / Pause / Reset controls
- Speed multiplier
- Growing route polyline
