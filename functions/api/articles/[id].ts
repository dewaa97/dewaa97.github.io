import type { Env, ArticleRow } from '../../_lib/articles';
import { nowIso, rowToArticle } from '../../_lib/articles';
import { verifyAdmin } from '../../_lib/auth';
import {
  corsPreflightResponse,
  errorResponse,
  jsonResponse,
  readJson,
} from '../../_lib/response';

interface ArticleInput {
  title?: string;
  category?: string;
  type?: string;
  summary?: string;
  tags?: string[];
  content?: string;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const id = params.id as string;

  if (request.method === 'OPTIONS') {
    return corsPreflightResponse();
  }

  if (request.method === 'GET') {
    const row = await env.DB.prepare('SELECT * FROM articles WHERE id = ? OR slug = ?')
      .bind(id, id)
      .first<ArticleRow>();

    if (!row) {
      return errorResponse('Article not found', 404);
    }

    if (row.status !== 'published' && !verifyAdmin(request, env)) {
      return errorResponse('Unauthorized', 401);
    }

    return jsonResponse({ article: rowToArticle(row) });
  }

  if (!verifyAdmin(request, env)) {
    return errorResponse('Unauthorized', 401);
  }

  if (request.method === 'PUT') {
    const body = await readJson<ArticleInput>(request);
    const existing = await env.DB.prepare('SELECT * FROM articles WHERE id = ?')
      .bind(id)
      .first<ArticleRow>();

    if (!existing) {
      return errorResponse('Article not found', 404);
    }

    const now = nowIso();

    await env.DB.prepare(
      `UPDATE articles SET
        title = ?, category = ?, type = ?, content = ?, summary = ?, tags = ?, updated_at = ?
       WHERE id = ?`
    )
      .bind(
        body.title ?? existing.title,
        body.category ?? existing.category,
        body.type ?? existing.type,
        body.content ?? existing.content,
        body.summary ?? existing.summary,
        JSON.stringify(body.tags ?? JSON.parse(existing.tags || '[]')),
        now,
        id
      )
      .run();

    const row = await env.DB.prepare('SELECT * FROM articles WHERE id = ?')
      .bind(id)
      .first<ArticleRow>();

    return jsonResponse({ article: rowToArticle(row!) });
  }

  if (request.method === 'DELETE') {
    const result = await env.DB.prepare('DELETE FROM articles WHERE id = ?').bind(id).run();
    if (!result.meta.changes) {
      return errorResponse('Article not found', 404);
    }
    return jsonResponse({ success: true });
  }

  return errorResponse('Method not allowed', 405);
};
