import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SpatialBoard } from '@/components/ask/SpatialBoard';
import { useAskStore } from '@/stores/askStore';

describe('SpatialBoard', () => {
  it('ASK-08 clicking a live project opens it in Portfolio', () => {
    render(<SpatialBoard />);
    fireEvent.click(screen.getByRole('button', { name: /IPPE/ }));
    expect(useAskStore.getState().focus?.id).toBe('ippe');
  });
});
