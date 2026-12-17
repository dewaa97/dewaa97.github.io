import { describe, expect, it } from 'vitest';
import { modelOption } from '@/components/apps/AiSettingsApp';

describe('model dropdown option', () => {
  it('AI-05 shows name without "(free)" with context as hint, and marks the router as recommended', () => {
    expect(modelOption({ id: 'z-ai/glm-5.3:free', name: 'Z.ai: GLM 5.3 (free)', context: 1048576 })).toEqual({ value: 'z-ai/glm-5.3:free', label: 'Z.ai: GLM 5.3', hint: '1M' });
    expect(modelOption({ id: 'g/gemma:free', name: 'Google: Gemma 4 31B (free)', context: 262144 })).toEqual({ value: 'g/gemma:free', label: 'Google: Gemma 4 31B', hint: '262K' });
    expect(modelOption({ id: 'openrouter/free', name: 'Free Models Router', context: 200000 })).toEqual({ value: 'openrouter/free', label: 'Free Models Router', badge: 'Recommended', hint: '200K' });
  });
});
