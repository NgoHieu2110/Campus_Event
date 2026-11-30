# AUT BME Web Development — Minimal Event Portal Starter

## Purpose
This is a deliberately minimal starting point for the semester homework. It provides the page shell, Bootstrap connection, starter CSS, and sample event data. Students are expected to implement the application functionality and the required UI.

## Technologies
- HTML5
- CSS
- Bootstrap 5 (official CDN)
- JavaScript
- Fetch and JSON
- Browser localStorage

No package installation or build tools are required.

## Run the project
The homework is expected to load `data/events.json` asynchronously, so use a local web server instead of opening `index.html` directly.

From this folder, run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

Alternatively, use a local development server permitted by your instructor.

## Files
- `index.html` — basic page structure and navigation
- `css/styles.css` — small set of starter styles
- `js/app.js` — JavaScript entry point and initial state
- `data/events.json` — sample event data

## Important
This is not a working finished application. The official assignment specification defines the required features and deliverables. The starter intentionally does not provide finished event cards, forms, filtering, registration, event management, or persistence logic.

Follow the course's stated rules about permitted resources and AI use.
