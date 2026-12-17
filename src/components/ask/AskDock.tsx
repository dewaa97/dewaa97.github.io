import { BookOpen, Briefcase, FileText, Wrench, type LucideIcon } from 'lucide-react';
import portfolioData from '@/data/portfolio-projects.json';
import { useAskStore } from '@/stores/askStore';
import { useWindowStore } from '@/stores/windowStore';
import { AskConversation, AskInput, AskSuggestions } from './AskPanel';

const glass =
  'bg-white/[0.14] backdrop-blur-2xl backdrop-saturate-150 border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,.45),0_24px_60px_-18px_rgba(0,0,20,.7)]';

// App-icon tiles: a light-to-base fill and inner highlight give the familiar raised dock-icon depth.
const DOCK_APPS: { id: string; title: string; icon: LucideIcon; from: string; to: string }[] = [
  { id: 'portfolio', title: 'Resume', icon: FileText, from: '#FDBA74', to: '#EA580C' },
  { id: 'project-portfolio', title: 'Portfolio', icon: Briefcase, from: '#93C5FD', to: '#2563EB' },
  { id: 'readme', title: 'Read Me', icon: BookOpen, from: '#86EFAC', to: '#16A34A' },
  { id: 'toolbox', title: 'Toolbox', icon: Wrench, from: '#F9A8D4', to: '#DB2777' },
];

/** Design 2 "Spatial": a glass dock with app buttons and the question bar; answers rise above it. */
export function AskDock({ visibleAppIds }: { visibleAppIds: string[] }) {
  const hasChat = useAskStore((s) => s.messages.length > 0 || s.pending);
  const { panelOpen, setPanelOpen } = useAskStore();
  const openWindow = useWindowStore((s) => s.openWindow);
  // Select the stable array, then derive: a selector that maps would return a new array each time and loop.
  const windows = useWindowStore((s) => s.windows);
  const openIds = windows.map((w) => w.appId);
  const all = portfolioData.projects;
  const live = all.filter((p) => p.status === 'live').length;
  const ai = all.filter((p) => p.builtWithAi).length;
  return (
    <>
    <aside className={`absolute right-5 top-12 z-[15] hidden lg:block w-[300px] rounded-[26px] p-5 text-white ${glass}`}>
      <p className="text-xs text-white/70">Project manager · Flying Cape Technologies</p>
      <h2 className="mt-1 font-display text-[34px] font-bold leading-[0.95] tracking-[-0.03em]">Dewa Fakha Shiva</h2>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[[all.length, 'projects'], [live, 'live now'], [ai, 'built with AI']].map(([n, l]) => (
          <div key={l} className="rounded-2xl bg-white/10 py-2.5">
            <dt className="sr-only">{l}</dt>
            <dd className="font-display text-2xl font-bold leading-none">{n}</dd>
            <dd className="mt-1 text-[11px] text-white/75">{l}</dd>
          </div>
        ))}
      </dl>
    </aside>
    <div className="absolute inset-x-0 bottom-4 z-40 px-4 flex flex-col items-center gap-3 pointer-events-none">
      {hasChat && panelOpen && (
        <div className={`pointer-events-auto relative w-full max-w-[680px] max-h-[52vh] rounded-[26px] p-5 pt-4 text-white flex flex-col ${glass}`}>
          <button type="button" onClick={() => setPanelOpen(false)} className="self-end mb-1 text-xs text-white/75 hover:text-white">
            Hide answers
          </button>
          <AskConversation tone="glass" className="min-h-0 pr-1" />
        </div>
      )}
      {hasChat && !panelOpen && (
        <button type="button" onClick={() => setPanelOpen(true)} className={`pointer-events-auto rounded-full px-4 py-1.5 text-sm text-white ${glass}`}>
          Show answers
        </button>
      )}
      {!hasChat && (
        <div className="pointer-events-auto hidden md:block">
          <AskSuggestions tone="glass" />
        </div>
      )}
      <div className={`pointer-events-auto w-full max-w-[680px] rounded-[24px] p-2 flex items-center gap-2 ${glass}`}>
        <div className="hidden sm:flex gap-2.5 pl-1.5 pr-1 pt-1">
          {DOCK_APPS.filter((a) => visibleAppIds.includes(a.id)).map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => openWindow(a.id, a.title)}
              aria-label={a.title}
              className="group relative flex flex-col items-center outline-none"
            >
              <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-lg bg-black/70 px-2.5 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {a.title}
              </span>
              <span
                className="size-12 rounded-[14px] grid place-items-center text-white transition-transform duration-200 ease-out group-hover:-translate-y-1.5 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-white shadow-[inset_0_1px_0_rgba(255,255,255,.55),inset_0_-3px_8px_rgba(0,0,0,.18),0_8px_16px_-8px_rgba(0,0,0,.7)]"
                style={{ background: `linear-gradient(180deg, ${a.from}, ${a.to})` }}
              >
                <a.icon size={24} strokeWidth={1.8} className="drop-shadow-[0_1px_1px_rgba(0,0,0,.25)]" />
              </span>
              <span className={`mt-1 size-1 rounded-full bg-white transition-opacity ${openIds.includes(a.id) ? 'opacity-90' : 'opacity-0'}`} />
            </button>
          ))}
        </div>
        <div className="flex-1 min-w-0">
          <AskInput tone="glass" size="md" />
        </div>
      </div>
    </div>
    </>
  );
}
