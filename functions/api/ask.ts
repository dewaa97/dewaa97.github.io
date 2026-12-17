import type { Env } from '../_lib/articles';
import { corsPreflightResponse, errorResponse, jsonResponse, readJson } from '../_lib/response';
import { buildSystemPrompt, SETTINGS_KEY, trimHistory, type AiSettings, type ChatMessage } from '../_lib/ai';
import portfolio from '../../src/data/portfolio.json';
import projects from '../../src/data/portfolio-projects.json';

/** Public. Answers a visitor's question with OpenRouter. { fallback: true } tells the page to answer from local search. */
export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return corsPreflightResponse();
  if (request.method !== 'POST') return errorResponse('Method not allowed', 405);

  const settings = env.AI_SETTINGS ? await env.AI_SETTINGS.get<AiSettings>(SETTINGS_KEY, 'json') : null;
  if (!settings?.enabled || !settings.apiKey || !settings.model) return jsonResponse({ fallback: true });

  const body = await readJson<{ messages?: ChatMessage[] }>(request).catch(() => ({ messages: [] }));
  const history = trimHistory(Array.isArray(body.messages) ? body.messages : []);
  if (history.length === 0 || history[history.length - 1].role !== 'user') return errorResponse('Ask a question first.');

  const info = portfolio.personalInfo as { name: string; title: string; bio?: string };
  const today = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const system = buildSystemPrompt(
    { name: info.name, title: info.title, summary: info.bio, experience: portfolio.experience },
    projects.projects,
    settings.extraPrompt,
    today
  );

  // Free models are often busy or spend the whole budget "thinking", which leaves an empty answer: try twice.
  let reason = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${settings.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': new URL(request.url).origin,
          'X-Title': 'dewaa97',
        },
        body: JSON.stringify({
          model: settings.model,
          max_tokens: 2000,
          temperature: 0.4,
          reasoning: { effort: 'low', exclude: true },
          messages: [{ role: 'system', content: system }, ...history],
        }),
      });
      if (!res.ok) {
        reason = `AI service answered ${res.status}`;
        continue;
      }
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const answer = data.choices?.[0]?.message?.content?.trim();
      if (answer) return jsonResponse({ answer });
      reason = 'Empty answer';
    } catch {
      reason = 'AI service did not answer in time';
    } finally {
      clearTimeout(timer);
    }
  }
  return jsonResponse({ fallback: true, reason });
};
