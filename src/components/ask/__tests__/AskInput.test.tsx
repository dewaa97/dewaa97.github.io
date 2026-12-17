import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AskInput } from '@/components/ask/AskPanel';
import { useAskStore } from '@/stores/askStore';

describe('AskInput', () => {
  it('ASK-10 long questions wrap in a text area: Enter sends, Shift+Enter adds a line', () => {
    const ask = vi.fn().mockResolvedValue(undefined);
    useAskStore.setState({ ask, messages: [], pending: false });
    render(<AskInput tone="light" size="md" />);
    const box = screen.getByRole('textbox', { name: /ask about dewa/i });
    expect(box.tagName).toBe('TEXTAREA');
    fireEvent.change(box, { target: { value: 'Dari itu sampai sekarang udah berapa lama?' } });
    fireEvent.keyDown(box, { key: 'Enter', shiftKey: true });
    expect(ask).not.toHaveBeenCalled();
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(ask).toHaveBeenCalledWith('Dari itu sampai sekarang udah berapa lama?');
    expect((box as HTMLTextAreaElement).value).toBe('');
  });
});
