import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ArrowUp, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { projectById, useAskStore, type AskMessage } from '@/stores/askStore';
import { boldParts } from '@/lib/ask';
import { useWindowStore } from '@/stores/windowStore';

const STATUS: Record<string, string> = {
  live: 'Live', public: 'Public', internal: 'Internal', poc: 'Proof of concept',
  'pending-launch': 'Pending go-live', 'in-development': 'In development', ongoing: 'Ongoing', delivered: 'Delivered',
};

const SUGGESTIONS = [
  'Which projects did you build with AI?',
  'Have you run CRM projects?',
  'What is live right now?',
  'What did you do at Xylo?',
];

type Tone = 'light' | 'glass';

function ProjectChip({ id, tone }: { id: string; tone: Tone }) {
  const p = projectById(id);
  const openProject = useAskStore((s) => s.openProject);
  if (!p) return null;
  return (
    <button
      type="button"
      onClick={() => openProject(id)}
      className={cn(
        'group text-left rounded-2xl p-3 pr-4 flex gap-3 items-start transition-transform hover:-translate-y-0.5 min-w-0',
        tone === 'light' ? 'bg-white shadow-[0_1px_0_rgba(0,0,0,.04),0_8px_20px_-10px_rgba(20,20,40,.35)]' : 'bg-white/80 text-[#14161c]'
      )}
    >
      <span className="mt-0.5 size-9 shrink-0 rounded-xl grid place-items-center text-white text-xs font-bold" style={{ background: p.color }}>
        {p.title.slice(0, 2).toUpperCase()}
      </span>
      <span className="min-w-0">
        <span className="block font-semibold leading-tight">{p.title}</span>
        <span className="block text-xs text-[#5b5f6b] leading-snug">{p.subtitle}</span>
        <span className="block mt-1 text-[11px] text-[#5b5f6b]">
          {STATUS[p.status] ?? p.status}
          {p.builtWithAi && <span className="text-[#c2410c]"> · built with AI</span>}
        </span>
      </span>
    </button>
  );
}

function Message({ m, tone }: { m: AskMessage; tone: Tone }) {
  if (m.role === 'user') {
    return (
      <p className={cn('self-end max-w-[80%] rounded-2xl rounded-br-md px-4 py-2', tone === 'light' ? 'bg-[#14161c] text-white' : 'bg-white/90 text-[#14161c]')}>
        {m.content}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="whitespace-pre-line leading-relaxed">
        {boldParts(m.content).map((part, i) => (part.bold ? <strong key={i} className="font-semibold">{part.text}</strong> : part.text))}
      </p>
      {m.projectIds && m.projectIds.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {m.projectIds.slice(0, 6).map((id) => (
            <ProjectChip key={id} id={id} tone={tone} />
          ))}
        </div>
      )}
      {m.local && <p className={cn('text-xs', tone === 'light' ? 'text-[#6b6f7b]' : 'text-white/70')}>The AI could not answer just now, so this is a keyword search of the project list.</p>}
    </div>
  );
}

/** The question bar and the conversation. `tone` picks the light (Ask) or glass (Spatial) look. */
export function AskConversation({ tone, className }: { tone: Tone; className?: string }) {
  const { messages, pending } = useAskStore();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [messages.length, pending]);
  if (messages.length === 0 && !pending) return null;
  return (
    <div className={cn('flex flex-col gap-5 overflow-y-auto', className)} aria-live="polite">
      {messages.map((m, i) => (
        <Message key={i} m={m} tone={tone} />
      ))}
      {pending && <p className={tone === 'light' ? 'text-[#6b6f7b]' : 'text-white/80'}>Looking through Dewa's projects…</p>}
      <div ref={end} />
    </div>
  );
}

export function AskInput({ tone, size = 'lg', autoFocus }: { tone: Tone; size?: 'lg' | 'md'; autoFocus?: boolean }) {
  const { ask, pending, messages, reset } = useAskStore();
  const [value, setValue] = useState('');
  const [hint, setHint] = useState(0);
  const input = useRef<HTMLTextAreaElement>(null);

  // Grow with the question, up to about five lines, then scroll inside.
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  useEffect(() => {
    const t = window.setInterval(() => setHint((h) => (h + 1) % SUGGESTIONS.length), 3500);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(t);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const send = () => {
    if (!value.trim()) return;
    void ask(value);
    setValue('');
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    send();
  };
  const onKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  return (
    <form onSubmit={submit} className="relative w-full">
      <label htmlFor={`ask-${tone}`} className="sr-only">Ask about Dewa's work</label>
      <textarea
        id={`ask-${tone}`}
        ref={input}
        rows={1}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={SUGGESTIONS[hint]}
        autoComplete="off"
        maxLength={500}
        className={cn(
          'block w-full resize-none outline-none transition-shadow leading-6',
          size === 'lg' ? 'min-h-16 rounded-[20px] py-5 pl-6 pr-28 text-lg' : 'min-h-12 rounded-2xl py-3 pl-4 pr-24 text-[15px]',
          tone === 'light'
            ? 'bg-white text-[#14161c] placeholder:text-[#8a8e99] shadow-[0_2px_0_rgba(0,0,0,.03),0_18px_40px_-18px_rgba(20,20,60,.45)] focus:shadow-[0_0_0_3px_#14161c]'
            : 'bg-white/15 text-white placeholder:text-white/65 focus:bg-white/25'
        )}
      />
      <div className={cn('absolute right-2 flex items-center gap-1', size === 'lg' ? 'bottom-2' : 'bottom-1.5')}>
        {messages.length > 0 && (
          <button type="button" onClick={reset} aria-label="Clear conversation" className={cn('size-9 grid place-items-center rounded-xl', tone === 'light' ? 'text-[#6b6f7b] hover:bg-black/5' : 'text-white/80 hover:bg-white/15')}>
            <X size={16} />
          </button>
        )}
        <button
          type="submit"
          disabled={pending || !value.trim()}
          aria-label="Ask"
          className={cn(
            'grid place-items-center rounded-xl transition-opacity disabled:opacity-40',
            size === 'lg' ? 'size-12' : 'size-9',
            tone === 'light' ? 'bg-[#14161c] text-white' : 'bg-white text-[#14161c]'
          )}
        >
          <ArrowUp size={18} />
        </button>
      </div>
    </form>
  );
}

export function AskSuggestions({ tone }: { tone: Tone }) {
  const ask = useAskStore((s) => s.ask);
  const openWindow = useWindowStore((s) => s.openWindow);
  const chip = cn('rounded-full px-3.5 py-1.5 text-sm transition-colors', tone === 'light' ? 'bg-white/70 hover:bg-white text-[#14161c] ring-1 ring-black/5' : 'bg-white/15 hover:bg-white/25 text-white');
  return (
    <div className="flex flex-wrap gap-2">
      {SUGGESTIONS.slice(0, 3).map((s) => (
        <button key={s} type="button" className={chip} onClick={() => void ask(s)}>{s}</button>
      ))}
      <button type="button" className={chip} onClick={() => openWindow('portfolio', 'Resume')}>Open the résumé</button>
    </div>
  );
}
