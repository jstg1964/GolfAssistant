# Fairway Golf GPS

A dependency-free, local-first web app for Nippo Lake Golf Club and Rochester Country Club in New Hampshire.

## Run locally

The app uses browser modules, geolocation, and a service worker, so serve the project over localhost rather than opening `index.html` directly:

```powershell
py -m http.server 8000
```

Then open `http://localhost:8000`. GPS requires location permission. On a phone, host the files over HTTPS before using device GPS or installing the app.

## Local-first behavior

- Course names and towns are bundled in `courses.js`; the selected course is remembered in browser storage.
- The app bundles green-center coordinates for holes 1–18 at both courses. Select the course and hole to see the straight-line distance from the latest GPS fix, rounded to yards.
- Enter a hole number and record strokes for 1–4 named players. Player names and scores are saved in the browser on this device.
- GPS uses the browser's built-in geolocation capability to calculate yardage. Location is not displayed, uploaded, or saved.
- The service worker caches the app shell for later offline access. GPS itself may not be available offline or indoors.
- The app makes no external API calls and does not load external assets.

## Course data

Nippo Lake's record includes its address, pro-shop phone, and official website, verified from the club's site. Hole green outlines for Nippo Lake and Rochester Country Club were sourced from OpenStreetMap and their locally stored center points are estimates. The app measures to the estimated green center, not a changing daily pin, and reports a straight-line distance rather than a walking or playing distance. GPS accuracy and the mapped green outline affect precision.

OpenStreetMap data is available under the Open Database License (ODbL). Attribution: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The bundled course targets work offline and are not fetched or refreshed at runtime.
