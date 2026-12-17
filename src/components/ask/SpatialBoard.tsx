import portfolioData from '@/data/portfolio-projects.json';
import profile from '@/data/portfolio.json';
import { careerSpans, filterProjects, statusColor, statusLabels, yearRange, type Project } from '@/lib/portfolio';
import { useAskStore } from '@/stores/askStore';
import { useWindowStore } from '@/stores/windowStore';

const card = 'rounded-[22px] bg-white/70 border border-black/[0.06] p-4 shadow-[0_16px_40px_-24px_rgba(20,22,28,.3)]';
const label = 'text-[11px] font-medium uppercase tracking-[0.08em] text-[#6b6f7b]';

/** Design 2 "Spatial": name and real work laid out as desktop widgets, behind the windows. */
export function SpatialBoard() {
  const openProject = useAskStore((s) => s.openProject);
  const openWindow = useWindowStore((s) => s.openWindow);
  const all = filterProjects(portfolioData.projects as Project[], { employer: null, aiOnly: false });
  const now = all[0];
  const live = all.filter((p) => p.status === 'live');
  // Same relay address the Resume and Read Me apps show; the real inbox stays private.
  const email = 'dewafakhashiva@duck.com';

  return (
    <section className="absolute inset-x-0 top-[248px] bottom-[96px] z-[11] flex flex-col gap-6 overflow-hidden px-6 pointer-events-none lg:top-8 lg:bottom-[150px] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)] lg:items-center lg:gap-12 lg:overflow-visible lg:pl-36 lg:pr-6 [@media(min-width:1024px)_and_(max-height:719px)]:hidden">
      <div className="pointer-events-auto max-w-[40rem]">
        <p className="text-sm text-[#6b6f7b]">Project manager · Flying Cape Technologies</p>
        <h1 className="mt-3 text-[clamp(44px,6.2vw,100px)] font-semibold leading-[0.92] tracking-[-0.04em] text-[#14161c]">
          Dewa
          <br />
          Fakha Shiva
        </h1>
        <p className="mt-4 max-w-[32rem] text-base leading-relaxed lg:mt-6 lg:text-lg text-[#3d414b]">{portfolioData.meta.description}</p>
      </div>

      <div className="pointer-events-auto grid grid-cols-2 gap-3 text-[#14161c]">
        <button type="button" onClick={() => openProject(now.id)} className={`${card} col-span-2 text-left transition-colors hover:bg-white lg:col-span-1`}>
          <p className={label}>Now</p>
          <p className="mt-3 text-2xl font-semibold tracking-[-0.02em]">{now.title}</p>
          <p className="mt-0.5 text-sm text-[#3d414b]">{now.subtitle}</p>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-[#3d414b]">
            <span className="size-1.5 rounded-full" style={{ background: statusColor[now.status] }} />
            {statusLabels[now.status] ?? now.status}
          </p>
        </button>

        <div className={`${card} max-lg:hidden`}>
          <p className={label}>In numbers</p>
          <dl className="mt-2 space-y-1.5">
            {[
              [all.length, 'projects since 2018'],
              [live.length, 'live right now'],
              [all.filter((p) => p.builtWithAi).length, 'built with AI'],
            ].map(([n, l]) => (
              <div key={l} className="flex items-baseline gap-2">
                <dd className="w-8 text-xl font-semibold tabular-nums">{n}</dd>
                <dt className="text-sm text-[#3d414b]">{l}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className={`${card} col-span-2 max-lg:hidden`}>
          <p className={label}>Live</p>
          <ul className="mt-2 grid grid-cols-2 gap-x-4">
            {live.slice(0, 8).map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => openProject(p.id)}
                  className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-black/[0.04]"
                >
                  <span className="size-1.5 shrink-0 rounded-full bg-[#16A34A]" />
                  <span className="min-w-0 flex-1 font-medium">{p.title}</span>
                  <span className="text-xs tabular-nums text-[#6b6f7b]">{yearRange(p)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${card} max-lg:hidden`}>
          <p className={label}>Career</p>
          <ul className="mt-2 space-y-2 text-sm">
            {careerSpans(all).map((c) => (
              <li key={c.employer}>
                <p className="font-medium leading-snug">{c.employer}</p>
                <p className="text-xs tabular-nums text-[#6b6f7b]">{c.years}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${card} flex flex-col max-lg:hidden`}>
          <p className={label}>Contact</p>
          <a href={`mailto:${email}`} className="mt-2 break-all text-sm font-medium underline-offset-4 hover:underline">
            {email}
          </a>
          <a href={profile.personalInfo.contact.linkedin} target="_blank" rel="noreferrer" className="mt-1.5 text-sm font-medium underline-offset-4 hover:underline">
            LinkedIn
          </a>
          <button
            type="button"
            onClick={() => openWindow('portfolio', 'Resume')}
            className="mt-auto self-start rounded-full bg-[#14161c] px-3.5 py-1.5 text-sm text-white hover:bg-black"
          >
            Open the résumé
          </button>
        </div>
      </div>
    </section>
  );
}
