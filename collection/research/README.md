# Research Lab

Stack and tooling research notes — what to use for web, mobile, backend, testing, and deployment.

> **Living document** — add entries in [`src/data/research-materials.json`](../../src/data/research-materials.json). Published articles from the CMS (Phase 2) also appear in the Research Lab app.

## Categories

| Category | Focus |
|----------|-------|
| `web-frontend` | Frameworks, styling, component libraries |
| `mobile` | React Native, Flutter, native approaches |
| `backend` | APIs, databases, serverless |
| `testing` | Unit, E2E, visual regression |
| `devops` | CI/CD, hosting, monitoring |

## Entry types

- `comparison` — side-by-side evaluation (e.g. React vs Vue)
- `note` — short takeaway or decision log
- `experiment` — prototype results and learnings
- `article` — longer-form write-up

## Adding a new entry

```json
{
  "id": "unique-slug",
  "title": "Entry title",
  "category": "web-frontend",
  "type": "comparison",
  "status": "published",
  "summary": "One-line summary.",
  "tags": ["react", "vite"],
  "content": "Markdown content here...",
  "publishedAt": "2025-08-25"
}
```
