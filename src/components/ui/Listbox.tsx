import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export type ListboxOption = { value: string; label: string; hint?: string; badge?: string };

/** A dropdown that matches the site instead of the OS menu. Keyboard: arrows, Home/End, Enter, Escape. */
export function Listbox({
  options,
  value,
  onChange,
  placeholder,
  id,
}: {
  options: ListboxOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    const last = options.length - 1;
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive((i) => Math.min(last, i + 1)),
      ArrowUp: () => setActive((i) => Math.max(0, i - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => pick(active),
      ' ': () => pick(active),
      Escape: () => setOpen(false),
      Tab: () => setOpen(false),
    };
    if (moves[e.key]) {
      if (e.key !== 'Tab') e.preventDefault();
      moves[e.key]();
    }
  };

  return (
    <div ref={root} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={cn(
          'flex w-full items-center gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm font-normal outline-none transition-colors',
          open ? 'border-[#14161c] ring-2 ring-[#14161c]/10' : 'border-black/10 hover:border-black/20 focus-visible:border-[#14161c] focus-visible:ring-2 focus-visible:ring-[#14161c]/10'
        )}
      >
        <span className={cn('min-w-0 flex-1 truncate', !selected && 'text-[#8a8e99]')}>{selected?.label ?? placeholder}</span>
        {selected?.hint && <span className="shrink-0 text-xs text-[#6b6f7b]">{selected.hint}</span>}
        <ChevronDown size={16} className={cn('shrink-0 text-[#6b6f7b] transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul
          ref={list}
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-black/10 bg-white p-1 shadow-[0_16px_40px_-12px_rgba(20,22,28,.3)]"
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              data-index={i}
              role="option"
              aria-selected={o.value === value}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
              className={cn('flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-normal', i === active && 'bg-black/[0.05]')}
            >
              <Check size={14} className={cn('shrink-0', o.value === value ? 'text-[#14161c]' : 'invisible')} />
              <span className="min-w-0 flex-1 truncate text-[#14161c]">{o.label}</span>
              {o.badge && <span className="shrink-0 rounded-full bg-[#14161c] px-2 py-0.5 text-[10px] font-medium text-white">{o.badge}</span>}
              {o.hint && <span className="shrink-0 text-xs tabular-nums text-[#6b6f7b]">{o.hint}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
