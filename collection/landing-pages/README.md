# Landing Page Collection

Interactive landing pages built with ThreeUI and custom editorial layouts.

> **Living document** — add new landing page entries as you ship them. The same data powers the **Landing Page Collection** app on the desktop.

---

## How to use this collection

1. **Browse in the app** — open the *Landing Page Collection* desktop icon and pick a page from the list.
2. **Edit the data** — add entries in [`src/data/landing-page-collection.json`](../../src/data/landing-page-collection.json).
3. **Regenerate shelf books** — after portfolio changes, run `node scripts/build-portfolio-shelf.mjs` to sync `public/landing-pages/complete-shelf-v2.html`.

---

## Current entries

| ID | Title | Type |
|----|-------|------|
| `portfolio-shelf` | Portfolio Shelf | `complete-shelf` — Seven portfolio projects on a Three.js bookshelf |

---

## Adding a new landing page

```json
{
  "id": "unique-slug",
  "title": "Page Title",
  "subtitle": "Short tagline",
  "description": "One sentence on what this experience shows.",
  "type": "complete-shelf",
  "featured": false,
  "tags": ["interactive"]
}
```

Set `"featured": true` for pages you want highlighted at the top of the list.
