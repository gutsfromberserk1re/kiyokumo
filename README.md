# Kiyo Kumo Studio Portfolio

A modular static portfolio site. App information is loaded from `data/apps.json`, and each app icon is a separate image inside `app/`. Styling and behaviour live in `css/styles.css` and `js/main.js`.

## Add an app

1. Put the app icon image in the `app/` folder (SVG, PNG, or WebP are suitable).
2. Add an object to `data/apps.json`.
3. Set `image` to the relative icon path, such as `app/my-app.png`.
4. Fill in `id`, `name`, `version`, `tagline`, `platforms`, `status`, `gradient`, `description`, `longDescription`, and `highlights`.
5. Save and refresh the site. The first app in the JSON array is selected by default.

Example entry:

```json
{
  "id": "my-app",
  "name": "My App",
  "version": "v1.0",
  "tagline": "A short app tagline",
  "platforms": ["Windows", "macOS"],
  "status": "In development",
  "gradient": "from-slate-700 via-slate-800 to-slate-950",
  "image": "app/my-app.png",
  "description": "A short description shown on the main card.",
  "longDescription": "A longer description shown in the project detail popup.",
  "highlights": ["First feature", "Second feature"]
}
```

`gradient` uses Tailwind gradient colour classes, consistent with the existing design.

## Run locally

Because the page loads JSON with `fetch()`, do not open `index.html` directly as a `file://` URL. Start a local static server from this folder:

```bash
py -m http.server 8000
```

Then open <http://localhost:8000>. The same folder can be deployed to any static host that serves HTML, CSS, JavaScript, JSON, and image files (for example GitHub Pages).

## Contact

The single Contact control reveals `kiyokumo.ltd@outlook.com`. Selecting the address opens the default mail application; the Copy control copies the address.
