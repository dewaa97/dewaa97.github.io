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
