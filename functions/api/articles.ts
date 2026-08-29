import type { Env, ArticleRow } from '../_lib/articles';
import {
  generateId,
  nowIso,
  rowToArticle,
  slugify,
} from '../_lib/articles';
import { verifyAdmin } from '../_lib/auth';
import {
  corsPreflightResponse,
  errorResponse,
  jsonResponse,
  readJson,
} from '../_lib/response';

interface ArticleInput {
  title?: string;
  category?: string;
  type?: string;
  summary?: string;
  tags?: string[];
  content?: string;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (request.method === 'OPTIONS') {
    return corsPreflightResponse();
  }

  if (request.method === 'GET') {
    const url = new URL(request.url);
    const includeDrafts = url.searchParams.get('includeDrafts') === 'true';

    if (includeDrafts && !verifyAdmin(request, env)) {
      return errorResponse('Unauthorized', 401);
    }

    const query = includeDrafts
      ? 'SELECT * FROM articles ORDER BY updated_at DESC'
      : "SELECT * FROM articles WHERE status = 'published' ORDER BY published_at DESC";

    const result = await env.DB.prepare(query).all<ArticleRow>();
    const articles = (result.results ?? []).map(rowToArticle);
    return jsonResponse({ articles });
  }

  if (request.method === 'POST') {
    if (!verifyAdmin(request, env)) {
      return errorResponse('Unauthorized', 401);
    }

    const body = await readJson<ArticleInput>(request);
    const title = body.title?.trim();
    if (!title) {
      return errorResponse('Title is required');
    }

    const id = generateId();
    const slug = `${slugify(title)}-${id.slice(0, 8)}`;
    const now = nowIso();

    await env.DB.prepare(
      `INSERT INTO articles (id, title, slug, category, type, content, summary, tags, status, created_at, updated_at, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, NULL)`
    )
      .bind(
        id,
        title,
        slug,
        body.category ?? 'web-frontend',
        body.type ?? 'note',
        body.content ?? '',
        body.summary ?? '',
        JSON.stringify(body.tags ?? []),
        now,
        now
      )
      .run();

    const row = await env.DB.prepare('SELECT * FROM articles WHERE id = ?')
      .bind(id)
      .first<ArticleRow>();

    if (!row) {
      return errorResponse('Failed to create article', 500);
    }

    return jsonResponse({ article: rowToArticle(row) }, 201);
  }

  return errorResponse('Method not allowed', 405);
};
