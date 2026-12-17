import type { Project } from '@/lib/portfolio';

export type AskAnswer = { text: string; projectIds: string[] };

const STOP = new Set(
  'the and for with what which who did you your are was were have has how many any about project projects work worked ' +
  'apa yang aja saja dia gua gue kamu pernah sudah udah ada dan atau untuk dengan di ke dari itu ini'.split(' ')
);
const words = (s: string): string[] => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const newest = (a: Project, b: Project) => b.sortDate.localeCompare(a.sortDate);

/** Answers from the portfolio data alone: used when the AI is off or fails. */
export function localAnswer(question: string, projects: Project[]): AskAnswer {
  const q = words(question);
  if (q.includes('ai') || /\bartificial\b/i.test(question)) {
    const hits = projects.filter((p) => p.builtWithAi).sort(newest);
    return { text: `${hits.length} projects were built with AI. Newest first:`, projectIds: hits.map((p) => p.id) };
  }
  const terms = q.filter((w) => !STOP.has(w) && (w.length >= 3 || w === 'hr'));
  const scored = projects
    .map((p) => {
      const strong = words(`${p.title} ${p.subtitle} ${p.client} ${p.employer}`);
      const weak = words(`${p.summary} ${p.highlights.join(' ')} ${p.technologies.join(' ')} ${p.status}`);
      const score = terms.reduce((s, t) => s + (strong.includes(t) ? 3 : 0) + (weak.includes(t) ? 1 : 0), 0);
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || newest(a.p, b.p))
    .slice(0, 4);
  if (scored.length === 0) {
    return {
      text: "I couldn't find that in Dewa's projects. Try asking about AI-built projects, CRM work, or a company name.",
      projectIds: [],
    };
  }
  return { text: 'These projects match:', projectIds: scored.map((x) => x.p.id) };
}

/** Project titles an AI answer mentions, so the UI can show them as cards. */
export function mentionedProjects(answer: string, projects: Project[]): string[] {
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return projects
    .map((p) => ({ id: p.id, at: answer.search(new RegExp(`\\b${esc(p.title)}\\b`, 'i')) }))
    .filter((x) => x.at >= 0)
    .sort((a, b) => a.at - b.at)
    .slice(0, 4)
    .map((x) => x.id);
}
