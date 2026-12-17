import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Listbox } from '@/components/ui/Listbox';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' },
];

describe('Listbox', () => {
  Element.prototype.scrollIntoView = vi.fn();
  it('UI-01 picks an option with the keyboard and closes', () => {
    const onChange = vi.fn();
    render(<Listbox options={options} value="a" onChange={onChange} placeholder="Choose" />);
    const box = screen.getByRole('combobox');
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    expect(screen.getByRole('listbox')).toBeTruthy();
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('c');
    expect(screen.queryByRole('listbox')).toBeNull();
  });
  it('UI-02 picks with a click, Escape closes without changing', () => {
    const onChange = vi.fn();
    render(<Listbox options={options} value="" onChange={onChange} placeholder="Choose" />);
    expect(screen.getByRole('combobox').textContent).toContain('Choose');
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: /Beta/ }));
    expect(onChange).toHaveBeenCalledWith('b');
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
