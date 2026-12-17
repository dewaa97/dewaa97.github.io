import { useAdminStore } from '@/stores/adminStore';

export type AskReply = { answer: string } | { fallback: true; reason?: string };
export type AiSettingsView = { model: string; enabled: boolean; extraPrompt: string; hasKey: boolean; keyHint: string };

export async function askAi(messages: { role: 'user' | 'assistant'; content: string }[]): Promise<AskReply> {
  try {
    const res = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages }) });
    if (!res.ok) return { fallback: true };
    return (await res.json()) as AskReply;
  } catch {
    return { fallback: true };
  }
}

async function adminFetch<T>(method: 'GET' | 'PUT', body?: unknown, path = '/api/ai-settings'): Promise<T> {
  const token = useAdminStore.getState().token;
  const res = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `Request failed (${res.status})`);
  return data as T;
}

export const getAiSettings = () => adminFetch<AiSettingsView>('GET');
export const saveAiSettings = (s: { apiKey?: string; model: string; enabled: boolean; extraPrompt: string }) =>
  adminFetch<AiSettingsView>('PUT', s);

export type ModelOption = { id: string; name: string; context: number };
export const getFreeModels = () => adminFetch<{ models: ModelOption[] }>('GET', undefined, '/api/ai-models').then((r) => r.models);
