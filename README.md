# task-timer

## Deploy on Netlify

This is a static PWA, so you can deploy the repo as-is.

1. Push the repo to GitHub.
2. In Netlify, choose "Add new site" and connect the repo.
3. Build command: leave blank.
4. Publish directory: `.` (the repo root).

Netlify serves over HTTPS, which is required for service workers.

## Add to Home Screen on iOS

1. Open the deployed site in Safari.
2. Tap the Share button.
3. Choose "Add to Home Screen".
4. Launch it from the icon for standalone app mode.
