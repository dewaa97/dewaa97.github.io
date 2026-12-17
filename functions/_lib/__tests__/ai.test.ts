import { describe, expect, it } from 'vitest';
import { buildSystemPrompt, publicSettings, trimHistory, freeTextModels } from '../ai';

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
    expect(s).toMatch(/no markdown/i);
    expect(s).toContain('Status: Live.');
  });
});

describe('system prompt: work history', () => {
  it('AI-06 includes every job with its dates, and today, so durations can be worked out', () => {
    const s = buildSystemPrompt(
      { name: 'Dewa', title: 'PM', experience: [{ position: 'Project Manager', company: 'PT Jari Solusi International', startDate: 'Jul 2021', endDate: 'May 2022', description: 'Led teams.' }] },
      [], '', 'December 2026'
    );
    expect(s).toContain('- Project Manager at PT Jari Solusi International, Jul 2021 to May 2022. Led teams.');
    expect(s).toContain('Today is December 2026.');
  });
});

describe('free model list', () => {
  const m = (id: string, name: string, out: string[], pricing: Record<string, string>, context = 1000) => ({
    id, name, context_length: context, pricing, architecture: { input_modalities: ['text'], output_modalities: out },
  });
  it('AI-04 keeps free text models only, router first, then by name', () => {
    const out = freeTextModels([
      m('z/glm:free', 'Z: GLM (free)', ['text'], { prompt: '0', completion: '0' }, 1048576),
      m('google/lyria', 'Lyria', ['text', 'audio'], { prompt: '0', completion: '0', request: '0.1' }),
      m('paid/model', 'Paid', ['text'], { prompt: '0.000001', completion: '0.000002' }),
      m('a/gemma:free', 'A: Gemma (free)', ['text'], { prompt: '0', completion: '0', request: '0' }),
      m('openrouter/free', 'Free Models Router', ['text'], { prompt: '0', completion: '0' }),
      { id: 'broken' },
    ]);
    expect(out).toEqual([
      { id: 'openrouter/free', name: 'Free Models Router', context: 1000 },
      { id: 'a/gemma:free', name: 'A: Gemma (free)', context: 1000 },
      { id: 'z/glm:free', name: 'Z: GLM (free)', context: 1048576 },
    ]);
  });
});
