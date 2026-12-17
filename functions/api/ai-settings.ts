import type { Env } from '../_lib/articles';
import { verifyAdmin } from '../_lib/auth';
import { corsPreflightResponse, errorResponse, jsonResponse, readJson } from '../_lib/response';
import { publicSettings, SETTINGS_KEY, type AiSettings } from '../_lib/ai';

interface SettingsInput {
  apiKey?: string;
  model?: string;
  enabled?: boolean;
  extraPrompt?: string;
}

/** Admin only. GET shows the saved settings without the key; PUT saves them. An empty apiKey keeps the old key. */
export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return corsPreflightResponse();
  if (!verifyAdmin(request, env)) return errorResponse('Unauthorized', 401);
  if (!env.AI_SETTINGS) return errorResponse('Settings storage is not set up (KV binding AI_SETTINGS is missing).', 503);

  const current = await env.AI_SETTINGS.get<AiSettings>(SETTINGS_KEY, 'json');
  if (request.method === 'GET') return jsonResponse(publicSettings(current));
  if (request.method !== 'PUT') return errorResponse('Method not allowed', 405);

  const body = await readJson<SettingsInput>(request).catch(() => ({}) as SettingsInput);
  const model = (body.model ?? '').trim();
  if (model.length > 120) return errorResponse('Model name is too long.');
  const next: AiSettings = {
    apiKey: body.apiKey?.trim() ? body.apiKey.trim() : (current?.apiKey ?? ''),
    model,
    enabled: Boolean(body.enabled),
    extraPrompt: (body.extraPrompt ?? '').slice(0, 2000),
  };
  if (next.enabled && (!next.apiKey || !next.model)) return errorResponse('Add an API key and a model before turning AI on.');
  await env.AI_SETTINGS.put(SETTINGS_KEY, JSON.stringify(next));
  return jsonResponse(publicSettings(next));
};
