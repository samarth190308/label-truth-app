# Label Truth

A responsive web app for checking food and skincare labels. Food uses a strict low-sugar check; skincare follows the supplied three-tier rubric with acne-prone and paraben/sulfate-free overrides enabled by default.

## Run locally

1. Install Node.js 20.19+ or 22.12+.
2. Open a terminal in this folder and run `npm install`.
3. Run `npm run dev` and open the local URL shown in the terminal.

## Build for hosting

Run `npm run build`. Vite creates a `dist` folder; upload that folder to a static host such as Netlify Drop. For a connected Git deployment, use `npm run build` as the build command and `dist` as the publish directory.

## What’s included

- `index.html` is the page entry point.
- `src/main.js` loads the page styling and app behavior.
- `src/styles.css` contains the responsive styles.
- `src/app.js` contains the label reading, scoring, and alternatives logic.
- Photo OCR loads Tesseract.js v6 from jsDelivr on first use and reads the image in the browser. Review recognized text before relying on it.
- An optional, user-triggered Open Food Facts search provides food alternatives when available. Skincare suggestions are general label-reading prompts.

The image is not uploaded by the app. Product names are sent to Open Food Facts only when the user requests product matches. The app does not connect to Gemini. If a photo cannot be read, it shows “Could not read label — please upload a clearer photo” and no score instead of a fallback 100. Scoring runs locally from ingredient text and is a demonstration, not a medical, allergy-safety, or regulatory assessment. Open Food Facts data is community-submitted and may be incomplete.

OCR is English-only in this version. The app has no backend, account system, or saved scan history.