export type Project = {
  id: string;
  title: string;
  subtitle: string;
  client: string;
  employer: string;
  period: string;
  sortDate: string;
  status: string;
  builtWithAi: boolean;
  color: string;
  role: string;
  url?: string;
  summary: string;
  highlights: string[];
  technologies: string[];
};

export const statusLabels: Record<string, string> = {
  live: 'Live',
  public: 'Public',
  internal: 'Internal',
  poc: 'Proof of concept',
  'pending-launch': 'Pending go-live',
  'in-development': 'In development',
  ongoing: 'Ongoing',
  delivered: 'Delivered',
};

export const statusColor: Record<string, string> = {
  live: '#16A34A',
  public: '#16A34A',
  ongoing: '#2563EB',
  'pending-launch': '#D97706',
  'in-development': '#D97706',
  poc: '#7C3AED',
  delivered: '#64748B',
  internal: '#64748B',
};

export type ProjectFilter = { employer: string | null; aiOnly: boolean };

const newestFirst = (a: Project, b: Project) => b.sortDate.localeCompare(a.sortDate);

export function filterProjects(projects: Project[], { employer, aiOnly }: ProjectFilter): Project[] {
  return projects
    .filter((p) => (employer === null || p.employer === employer) && (!aiOnly || p.builtWithAi))
    .sort(newestFirst);
}

export function employersOf(projects: Project[]): { name: string; count: number }[] {
  const out: { name: string; count: number }[] = [];
  for (const p of [...projects].sort(newestFirst)) {
    const hit = out.find((e) => e.name === p.employer);
    if (hit) hit.count += 1;
    else out.push({ name: p.employer, count: 1 });
  }
  return out;
}

/** "2018–2022", "2024–now" or "2026", from the project's start date and period text. */
export function yearRange(p: Pick<Project, 'sortDate' | 'period'>): string {
  const start = p.sortDate.slice(0, 4);
  const end = /present/i.test(p.period) ? 'now' : (p.period.match(/\d{4}/g)?.pop() ?? start);
  return end === start ? start : `${start}–${end}`;
}

/** First and last year worked for each employer, most recent first ("now" while a project is ongoing). */
export function careerSpans(projects: Pick<Project, 'employer' | 'sortDate' | 'period'>[]): { employer: string; years: string }[] {
  const spans = new Map<string, { start: number; end: number }>();
  for (const p of projects) {
    const start = Number(p.sortDate.slice(0, 4));
    const end = /present/i.test(p.period) ? Infinity : Math.max(start, ...(p.period.match(/\d{4}/g) ?? []).map(Number));
    const s = spans.get(p.employer);
    spans.set(p.employer, s ? { start: Math.min(s.start, start), end: Math.max(s.end, end) } : { start, end });
  }
  return [...spans]
    .sort(([, a], [, b]) => b.end - a.end || b.start - a.start)
    .map(([employer, { start, end }]) => ({
      employer,
      years: end === Infinity ? `${start}–now` : end === start ? `${start}` : `${start}–${end}`,
    }));
}
