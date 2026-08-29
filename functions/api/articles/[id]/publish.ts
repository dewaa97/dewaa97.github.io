import type { Env, ArticleRow } from '../../../_lib/articles';
import { nowIso, rowToArticle } from '../../../_lib/articles';
import { verifyAdmin } from '../../../_lib/auth';
import { corsPreflightResponse, errorResponse, jsonResponse } from '../../../_lib/response';

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const id = params.id as string;

  if (request.method === 'OPTIONS') {
    return corsPreflightResponse();
  }

  if (request.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  if (!verifyAdmin(request, env)) {
    return errorResponse('Unauthorized', 401);
  }

  const existing = await env.DB.prepare('SELECT * FROM articles WHERE id = ?')
    .bind(id)
    .first<ArticleRow>();

  if (!existing) {
    return errorResponse('Article not found', 404);
  }

  const now = nowIso();

  await env.DB.prepare(
    "UPDATE articles SET status = 'published', published_at = ?, updated_at = ? WHERE id = ?"
  )
    .bind(now, now, id)
    .run();

  const row = await env.DB.prepare('SELECT * FROM articles WHERE id = ?')
    .bind(id)
    .first<ArticleRow>();

  return jsonResponse({ article: rowToArticle(row!) });
};
