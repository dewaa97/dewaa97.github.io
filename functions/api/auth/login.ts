import type { Env } from '../../_lib/articles';
import { createAdminToken } from '../../_lib/auth';
import { corsPreflightResponse, errorResponse, jsonResponse, readJson } from '../../_lib/response';

interface LoginBody {
  password?: string;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (request.method === 'OPTIONS') {
    return corsPreflightResponse();
  }

  if (request.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  const body = await readJson<LoginBody>(request);
  const password = body.password?.trim();

  if (!password || !env.ADMIN_PASSWORD) {
    return errorResponse('Invalid credentials', 401);
  }

  if (password !== env.ADMIN_PASSWORD) {
    return errorResponse('Invalid credentials', 401);
  }

  return jsonResponse({ token: createAdminToken(password) });
};
