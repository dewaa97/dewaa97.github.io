import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { AskConversation } from '@/components/ask/AskPanel';
import { useAskStore } from '@/stores/askStore';

describe('AskConversation', () => {
  it('ASK-06 survives new messages when scrollIntoView returns a Promise (newer Chromium)', () => {
    Element.prototype.scrollIntoView = () => Promise.resolve() as unknown as void;
    useAskStore.setState({ messages: [{ role: 'user', content: 'first' }], pending: false });
    render(<AskConversation tone="light" />);
    act(() => useAskStore.setState({ messages: [{ role: 'user', content: 'first' }, { role: 'assistant', content: 'second', projectIds: ['hris'] }] }));
    expect(screen.getByText('second')).toBeTruthy();
    expect(screen.getByText('HRIS')).toBeTruthy();
  });
});
