import type { Env } from '../_lib/articles';
import { verifyAdmin } from '../_lib/auth';
import { corsPreflightResponse, errorResponse, jsonResponse } from '../_lib/response';
import { freeTextModels } from '../_lib/ai';

/** Admin only. The free text models OpenRouter offers right now, for the model dropdown. */
export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return corsPreflightResponse();
  if (!verifyAdmin(request, env)) return errorResponse('Unauthorized', 401);
  if (request.method !== 'GET') return errorResponse('Method not allowed', 405);
  try {
    const res = await fetch('https://openrouter.ai/api/v1/models', { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return errorResponse(`OpenRouter answered ${res.status}.`, 502);
    const body = (await res.json()) as { data?: unknown[] };
    return jsonResponse({ models: freeTextModels((body.data ?? []) as Parameters<typeof freeTextModels>[0]) });
  } catch {
    return errorResponse('Could not reach OpenRouter.', 502);
  }
};
