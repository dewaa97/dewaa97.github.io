import { BookOpen, Briefcase, FileText, Wrench, type LucideIcon } from 'lucide-react';
import { useAskStore } from '@/stores/askStore';
import { useWindowStore } from '@/stores/windowStore';
import { AskConversation, AskInput, AskSuggestions } from './AskPanel';
import { SpatialBoard } from './SpatialBoard';

const glass =
  'bg-white/70 backdrop-blur-xl border border-black/[0.06] shadow-[0_16px_40px_-20px_rgba(20,22,28,.3)]';

const DOCK_APPS: { id: string; title: string; icon: LucideIcon }[] = [
  { id: 'portfolio', title: 'Resume', icon: FileText },
  { id: 'project-portfolio', title: 'Portfolio', icon: Briefcase },
  { id: 'readme', title: 'Read Me', icon: BookOpen },
  { id: 'toolbox', title: 'Toolbox', icon: Wrench },
];

/** Design 2 "Spatial": a glass dock with app buttons and the question bar; answers rise above it. */
export function AskDock({ visibleAppIds }: { visibleAppIds: string[] }) {
  const hasChat = useAskStore((s) => s.messages.length > 0 || s.pending);
  const { panelOpen, setPanelOpen } = useAskStore();
  const openWindow = useWindowStore((s) => s.openWindow);
  // Select the stable array, then derive: a selector that maps would return a new array each time and loop.
  const windows = useWindowStore((s) => s.windows);
  const openIds = windows.map((w) => w.appId);
  return (
    <>
    <SpatialBoard />
    <div className="absolute inset-x-0 bottom-4 z-40 px-4 flex flex-col items-center gap-3 pointer-events-none">
      {hasChat && panelOpen && (
        <div className={`pointer-events-auto relative w-full max-w-[680px] max-h-[52vh] rounded-[26px] p-5 pt-4 text-[#14161c] flex flex-col ${glass}`}>
          <button type="button" onClick={() => setPanelOpen(false)} className="self-end mb-1 text-xs text-[#6b6f7b] hover:text-[#14161c]">
            Hide answers
          </button>
          <AskConversation tone="light" className="min-h-0 pr-1" />
        </div>
      )}
      {hasChat && !panelOpen && (
        <button type="button" onClick={() => setPanelOpen(true)} className={`pointer-events-auto rounded-full px-4 py-1.5 text-sm text-[#14161c] ${glass}`}>
          Show answers
        </button>
      )}
      {!hasChat && (
        <div className="pointer-events-auto hidden md:block">
          <AskSuggestions tone="light" />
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
              <span className="size-11 rounded-xl grid place-items-center text-[#14161c] bg-black/[0.04] transition-colors group-hover:bg-black/[0.08] group-focus-visible:ring-2 group-focus-visible:ring-[#14161c]">
                <a.icon size={20} strokeWidth={1.6} />
              </span>
              <span className={`mt-1 size-1 rounded-full bg-[#14161c] transition-opacity ${openIds.includes(a.id) ? 'opacity-90' : 'opacity-0'}`} />
            </button>
          ))}
        </div>
        <div className="flex-1 min-w-0">
          <AskInput tone="light" size="md" />
        </div>
      </div>
    </div>
    </>
  );
}
