import type { Env } from './articles';

export function verifyAdmin(request: Request, env: Env): boolean {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7);
  return token === env.ADMIN_PASSWORD;
}

export function createAdminToken(password: string): string {
  return password;
}
