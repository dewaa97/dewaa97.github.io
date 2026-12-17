import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AskDock } from '@/components/ask/AskDock';

describe('AskDock', () => {
  it('ASK-07 renders the dock apps without a render loop', () => {
    render(<AskDock visibleAppIds={['portfolio', 'project-portfolio']} />);
    expect(screen.getByRole('button', { name: 'Resume' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Portfolio' })).toBeTruthy();
  });
});
