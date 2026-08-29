# Cloudflare Pages + Workers architecture

This site uses **Cloudflare Pages** for the frontend and **Pages Functions** for the API — all on one short URL like `dewaa97.pages.dev` (no `workers.dev` subdomain needed).

## Architecture

| Layer | Technology | URL |
|-------|------------|-----|
| Frontend | Vite + React (static `dist/`) | `dewaa97.pages.dev` |
| API | Pages Functions in `functions/` | `dewaa97.pages.dev/api/*` |
| Database | Cloudflare D1 | Internal binding `DB` |

## First-time setup

### 1. Create the Pages project

In Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → Connect to GitHub.

**Build settings (required for this Vite app):**

| Setting | Value |
|---------|-------|
| Build command | `pnpm build` |
| Build output directory | `dist` |

Do **not** use `npx next build` — this project is Vite + React, not Next.js.

Or via CLI after a local build:

```bash
pnpm build
npx wrangler pages deploy dist --project-name=dewaa97
```

Your site will be live at `https://dewaa97.pages.dev`.

### 2. Create D1 database

```bash
npx wrangler d1 create about-me-articles
```

Copy the `database_id` from the output into `wrangler.toml` (replace the placeholder).

Apply migrations:

```bash
npx wrangler d1 migrations apply about-me-articles --remote
```

For local development:

```bash
npx wrangler d1 migrations apply about-me-articles --local
```

### 3. Set secrets and bindings

In Cloudflare dashboard → your Pages project → **Settings** → **Functions**:

- Add D1 binding: `DB` → `about-me-articles`
- Add environment variable (encrypted): `ADMIN_PASSWORD` = your owner password

Or via CLI:

```bash
npx wrangler pages secret put ADMIN_PASSWORD --project-name=dewaa97
```

### 4. GitHub Actions deploy

Add these repo secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_PAGES_PROJECT_NAME` = `dewaa97`

The workflow at `.github/workflows/deploy-cloudflare-pages.yml` builds and deploys automatically on push to `main`.

## Local development

```bash
# Terminal 1 — frontend
pnpm dev

# Terminal 2 — API + D1 (after build)
pnpm pages:dev
```

Set a local admin password:

```bash
# .dev.vars (gitignored)
ADMIN_PASSWORD=your-local-password
```

## API endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/login` | — | Owner login, returns token |
| GET | `/api/articles` | — | List published articles |
| GET | `/api/articles?includeDrafts=true` | Admin | List all articles |
| POST | `/api/articles` | Admin | Create draft |
| PUT | `/api/articles/:id` | Admin | Update article |
| POST | `/api/articles/:id/publish` | Admin | Publish article |
| DELETE | `/api/articles/:id` | Admin | Delete article |

## Custom domain (optional)

Cloudflare Pages → **Custom domains** → add `dewaa97.dev`.

Both the static site and `/api/*` routes work on the same domain — no separate Workers URL required.

## Why not workers.dev?

`about.dewaa97.workers.dev` is the default subdomain for standalone Workers. This project uses **Pages** as the primary host, so visitors see `dewaa97.pages.dev` instead. API routes are served from the same domain via Pages Functions.
