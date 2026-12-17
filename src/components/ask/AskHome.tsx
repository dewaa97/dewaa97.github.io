import portfolioData from '@/data/portfolio-projects.json';
import { yearRange, type Project } from '@/lib/portfolio';
import { useAskStore } from '@/stores/askStore';
import { AskConversation, AskInput, AskSuggestions } from './AskPanel';

const projects = (portfolioData.projects as Project[]).slice().sort((a, b) => b.sortDate.localeCompare(a.sortDate));
const years = projects.map((p) => p.sortDate.slice(0, 4)).sort();

/** Design 1 "Ask": the desktop's centre is a question bar; the project ribbon runs along the bottom. */
export function AskHome() {
  const hasChat = useAskStore((s) => s.messages.length > 0 || s.pending);
  const openProject = useAskStore((s) => s.openProject);
  const aiCount = projects.filter((p) => p.builtWithAi).length;

  return (
    <div className="absolute inset-0 top-8 z-[15] pointer-events-none flex flex-col">
      <section className="pointer-events-auto mx-auto w-full max-w-[760px] px-6 pt-[9vh] has-[[aria-live]]:pt-[5vh] flex flex-col gap-6 min-h-0 flex-1">
        <div className={hasChat ? 'hidden' : ''}>
          <p className="text-sm text-[#5b5f6b]">Dewa Fakha Shiva · Project manager at Flying Cape Technologies</p>
          <h1 className="mt-2 font-display font-bold tracking-[-0.035em] leading-[0.92] text-[#14161c] text-[clamp(44px,6.4vw,92px)]">
            Ask me about
            <br />
            <span className="text-[#c2410c]">my work.</span>
          </h1>
          <p className="mt-4 max-w-[52ch] text-[#3d414c]">
            {projects.length} projects from {years[0]} to {years[years.length - 1]}. The latest {aiCount} I also built myself, with AI doing the typing.
          </p>
        </div>
        {hasChat && <p className="text-sm text-[#5b5f6b]">Dewa Fakha Shiva · Project manager at Flying Cape Technologies</p>}
        <AskInput tone="light" />
        {!hasChat && <AskSuggestions tone="light" />}
        <AskConversation tone="light" className="min-h-0 flex-1 pb-6 pr-1 text-[#14161c]" />
      </section>

      <div className="pointer-events-auto relative overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <div className="flex w-max gap-3 animate-[ribbon_70s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[...projects, ...projects].map((p, i) => (
            <button
              key={`${p.id}-${i}`}
              type="button"
              tabIndex={i < projects.length ? 0 : -1}
              aria-hidden={i >= projects.length}
              onClick={() => openProject(p.id)}
              className="shrink-0 w-56 rounded-2xl p-4 text-left text-white transition-transform hover:-translate-y-1"
              style={{ background: p.color }}
            >
              <span className="block text-xs text-white/75">{yearRange(p)} · {p.employer.replace(/^PT /, '')}</span>
              <span className="mt-1 block font-display text-xl font-bold tracking-[-0.02em] leading-tight">{p.title}</span>
              <span className="mt-0.5 block text-sm text-white/85 leading-snug line-clamp-2">{p.subtitle}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
