import { describe, expect, it } from 'vitest';
import { boldParts, localAnswer, mentionedProjects } from '@/lib/ask';
import type { Project } from '@/lib/portfolio';

const p = (o: Partial<Project>) =>
  ({ id: 'x', title: 'X', subtitle: '', client: '', employer: 'Flying Cape Technologies', period: '', sortDate: '2026-01', status: 'live', builtWithAi: false, color: '#000', role: '', summary: '', highlights: [], technologies: [], ...o }) as Project;

const list = [
  p({ id: 'hris', title: 'HRIS', subtitle: 'HR and payroll system', builtWithAi: true, sortDate: '2026-12' }),
  p({ id: 'ippe', title: 'IPPE', subtitle: 'Intelligent Prospect & Partner Engagement', builtWithAi: true, sortDate: '2026-10' }),
  p({ id: 'scal', title: 'SCAL', subtitle: 'Association management system (CRM)', sortDate: '2024-02' }),
  p({ id: 'krowdz', title: 'Krowdz', subtitle: 'Event management system', employer: 'PT Xylo Solusi Indonesia', sortDate: '2022-05' }),
];

describe('ask: local answers', () => {
  it('ASK-01 "built with AI" questions return AI-built projects, newest first', () => {
    expect(localAnswer('which projects did you build with AI?', list).projectIds).toEqual(['hris', 'ippe']);
  });
  it('ASK-02 matches words in subtitle (CRM)', () => {
    expect(localAnswer('pernah pegang CRM?', list).projectIds).toEqual(['scal']);
  });
  it('ASK-03 matches the company name', () => {
    expect(localAnswer('what did you do at Xylo', list).projectIds).toEqual(['krowdz']);
  });
  it('ASK-04 says it found nothing when nothing matches', () => {
    const a = localAnswer('favourite pizza topping', list);
    expect(a.projectIds).toEqual([]);
    expect(a.text).toMatch(/couldn't find/i);
  });
  it('ASK-07 a word found only in a summary is not a match (no random project)', () => {
    const l = [...list, p({ id: 'kk', title: 'KKBSK', summary: 'Handle the sales kit in one waktu window' })];
    expect(localAnswer('berapa project dia handle dalam satu waktu?', l).projectIds).toEqual([]);
  });
});

describe('ask: answer formatting', () => {
  it('ASK-09 **x** becomes bold parts and stray asterisks are dropped', () => {
    expect(boldParts('1. **HRIS** — HR system')).toEqual([{ text: '1. ', bold: false }, { text: 'HRIS', bold: true }, { text: ' — HR system', bold: false }]);
    expect(boldParts('7. **HR')).toEqual([{ text: '7. HR', bold: false }]);
  });
});

describe('ask: project mentions in an AI answer', () => {
  it('ASK-05 finds project titles as whole words, at most 4', () => {
    expect(mentionedProjects('He built HRIS and IPPE, and ran SCAL.', list)).toEqual(['hris', 'ippe', 'scal']);
    expect(mentionedProjects('No HRISX here', list)).toEqual([]);
  });
});
