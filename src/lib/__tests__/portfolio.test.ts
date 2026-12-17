import { describe, expect, it } from 'vitest';
import { filterProjects, employersOf, yearRange, careerSpans, type Project } from '@/lib/portfolio';

const p = (id: string, employer: string, sortDate: string, builtWithAi = false) =>
  ({ id, employer, sortDate, builtWithAi }) as Project;

const list = [p('a', 'Jari', '2019-05'), p('b', 'FC', '2026-10', true), p('c', 'FC', '2025-06'), p('d', 'FC', '2026-12', true)];

describe('portfolio filter', () => {
  it('PF-01 returns every project newest first when no filter is set', () => {
    expect(filterProjects(list, { employer: null, aiOnly: false }).map((x) => x.id)).toEqual(['d', 'b', 'c', 'a']);
  });
  it('PF-02 keeps only the chosen employer', () => {
    expect(filterProjects(list, { employer: 'Jari', aiOnly: false }).map((x) => x.id)).toEqual(['a']);
  });
  it('PF-03 keeps only AI-built projects when aiOnly is on', () => {
    expect(filterProjects(list, { employer: 'FC', aiOnly: true }).map((x) => x.id)).toEqual(['d', 'b']);
  });
  it('PF-04 lists employers with counts, most recent employer first', () => {
    expect(employersOf(list)).toEqual([{ name: 'FC', count: 3 }, { name: 'Jari', count: 1 }]);
  });
});

describe('portfolio year range', () => {
  const y = (sortDate: string, period: string) => yearRange({ sortDate, period } as Project);
  it('PF-05 shows start–end when a project spans years', () => expect(y('2018-02', 'Feb 2018 – May 2022')).toBe('2018–2022'));
  it('PF-06 shows "now" for ongoing projects', () => expect(y('2024-02', 'Feb 2024 – present')).toBe('2024–now'));
  it('PF-07 shows one year when start and end match or period is empty', () => {
    expect(y('2026-10', 'Oct 2026 – Dec 2026')).toBe('2026');
    expect(y('2025-01', '')).toBe('2025');
  });
});

describe('career spans', () => {
  const p = (employer: string, sortDate: string, period: string) => ({ employer, sortDate, period } as Project);
  it('PF-08 gives each employer its first and last year, most recent first', () => {
    expect(
      careerSpans([
        p('Jari', '2018-02', 'Feb 2018 – May 2022'),
        p('Freelance', '2019-05', 'May 2019 – Jul 2021'),
        p('Freelance', '2021-12', 'Dec 2021 – Feb 2022 · CR May – Oct 2022'),
        p('FC', '2023-09', 'Sep 2023 – present'),
        p('FC', '2026-10', 'Oct 2026 – Dec 2026'),
      ]),
    ).toEqual([
      { employer: 'FC', years: '2023–now' },
      { employer: 'Freelance', years: '2019–2022' },
      { employer: 'Jari', years: '2018–2022' },
    ]);
  });
});
