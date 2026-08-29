# Good Websites Collection

A curated collection of resources, principles, and references for building websites that look great, feel great, and work well.

> **Living document** — add new links and notes as you discover them. The same data powers the **Good Websites** app on the desktop.

---

## How to use this collection

1. **Browse in the app** — open the *Good Websites* desktop icon for a searchable, filterable view.
2. **Edit the data** — add resources in [`src/data/good-websites.json`](../../src/data/good-websites.json).
3. **Write longer notes** — add markdown files in this folder and link them from the JSON `notes` field.

---

## Categories

| Category | What it covers |
|----------|----------------|
| `principles` | Core design thinking — hierarchy, whitespace, consistency |
| `ui-ux` | Patterns, usability research, interaction design |
| `typography` | Fonts, scales, readability |
| `accessibility` | Inclusive design, WCAG, a11y tooling |
| `performance` | Speed, Core Web Vitals, optimization |
| `inspiration` | Reference sites and galleries |
| `tools` | Libraries, design systems, component kits |
| `learning` | Courses, articles, long-form guides |

---

## Quick principles (start here)

See [principles.md](./principles.md) for the full checklist. The short version:

1. **Clarity over cleverness** — users should understand what to do in 5 seconds.
2. **Consistent spacing** — pick a scale (4, 8, 16, 24…) and stick to it.
3. **One focal point per screen** — guide the eye with size, color, and contrast.
4. **Mobile first** — design for small screens, then scale up.
5. **Fast by default** — performance is a feature, not an afterthought.
6. **Accessible always** — keyboard nav, contrast, semantic HTML.

---

## Contributing to this collection

When adding a resource to `good-websites.json`:

```json
{
  "id": "unique-slug",
  "title": "Resource Name",
  "url": "https://example.com",
  "description": "One sentence on why it's useful.",
  "category": "ui-ux",
  "tags": ["patterns", "research"],
  "featured": false
}
```

Set `"featured": true` for resources you reach for most often.
