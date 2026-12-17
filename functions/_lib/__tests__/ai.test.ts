import { describe, expect, it } from 'vitest';
import { buildSystemPrompt, publicSettings, trimHistory } from '../ai';

describe('ai helpers', () => {
  it('AI-01 never exposes the API key, only its last 4 characters', () => {
    expect(publicSettings({ apiKey: 'sk-or-v1-abcdef1234', model: 'm:free', enabled: true, extraPrompt: '' })).toEqual({
      model: 'm:free', enabled: true, extraPrompt: '', hasKey: true, keyHint: '…1234',
    });
    expect(publicSettings(null)).toEqual({ model: '', enabled: false, extraPrompt: '', hasKey: false, keyHint: '' });
  });
  it('AI-02 keeps the last 8 messages, user/assistant only, each cut to 600 chars', () => {
    const msgs = Array.from({ length: 12 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'x'.repeat(700) }));
    const out = trimHistory([{ role: 'system', content: 'hack' }, ...msgs]);
    expect(out).toHaveLength(8);
    expect(out.every((m) => m.role !== 'system' && m.content.length === 600)).toBe(true);
  });
  it('AI-03 system prompt holds the facts and the extra prompt', () => {
    const s = buildSystemPrompt({ name: 'Dewa', title: 'PM' }, [{ title: 'HRIS', subtitle: 'HR', client: 'FC', employer: 'FC', period: '2026', status: 'live', builtWithAi: true, role: 'PM', summary: 'S', highlights: ['h'], technologies: [] }], 'Be brief.');
    expect(s).toContain('HRIS');
    expect(s).toContain('Be brief.');
    expect(s).toMatch(/only the facts/i);
  });
});
