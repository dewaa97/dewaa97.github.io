export interface Env {
  DB: D1Database;
  ADMIN_PASSWORD: string;
  AI_SETTINGS?: KVNamespace;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function parseTags(tags: string | string[]): string[] {
  if (Array.isArray(tags)) return tags;
  try {
    const parsed = JSON.parse(tags) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export interface ArticleRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  type: string;
  content: string;
  summary: string | null;
  tags: string;
  status: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export function rowToArticle(row: ArticleRow) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: row.category,
    type: row.type,
    content: row.content,
    summary: row.summary ?? '',
    tags: parseTags(row.tags),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}
