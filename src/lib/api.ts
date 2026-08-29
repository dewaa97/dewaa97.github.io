import { Article, ArticleInput } from '@/types/article';
import { useAdminStore } from '@/stores/adminStore';

const API_BASE = '/api';

function getAuthHeaders(): HeadersInit {
  const token = useAdminStore.getState().token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export async function loginAdmin(
  password: string
): Promise<{ success: boolean; token?: string }> {
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      return { success: false };
    }

    const data = await response.json() as { token: string };
    return { success: true, token: data.token };
  } catch {
    return { success: false };
  }
}

export async function fetchPublishedArticles(): Promise<Article[]> {
  try {
    const response = await fetch(`${API_BASE}/articles`);
    if (!response.ok) return [];
    const data = await parseJson<{ articles: Article[] }>(response);
    return data.articles ?? [];
  } catch {
    return [];
  }
}

export async function fetchAllArticles(): Promise<Article[]> {
  const response = await fetch(`${API_BASE}/articles?includeDrafts=true`, {
    headers: getAuthHeaders(),
  });
  const data = await parseJson<{ articles: Article[] }>(response);
  return data.articles ?? [];
}

export async function createArticle(input: ArticleInput): Promise<Article> {
  const response = await fetch(`${API_BASE}/articles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ article: Article }>(response);
  return data.article;
}

export async function updateArticle(id: string, input: Partial<ArticleInput>): Promise<Article> {
  const response = await fetch(`${API_BASE}/articles/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ article: Article }>(response);
  return data.article;
}

export async function publishArticle(id: string): Promise<Article> {
  const response = await fetch(`${API_BASE}/articles/${id}/publish`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  const data = await parseJson<{ article: Article }>(response);
  return data.article;
}

export async function deleteArticle(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/articles/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to delete article');
  }
}
