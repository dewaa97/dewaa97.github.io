import { useEffect, useMemo, useState } from 'react';
import { useAskStore } from '@/stores/askStore';
import { cn } from '@/utils/cn';
import portfolioData from '@/data/portfolio-projects.json';
import { employersOf, filterProjects, yearRange, type Project } from '@/lib/portfolio';

const statusLabels: Record<string, string> = {
  live: 'Live',
  public: 'Public',
  internal: 'Internal',
  poc: 'Proof of concept',
  'pending-launch': 'Pending go-live',
  'in-development': 'In development',
  ongoing: 'Ongoing',
  delivered: 'Delivered',
};

/** How Dewa worked on it: freelance is not a company. */
const engagement = (employer: string) => (employer === 'Freelance' ? 'Freelance, directly with the client' : `Full-time at ${employer}`);

// Tabs use the short name; full legal names stay in the rows and details.
const shortName = (name: string) => name.replace(/^PT /, '').replace(/ (Technologies|International|Indonesia)$/, '');

const statusColor: Record<string, string> = {
  live: '#16A34A',
  public: '#16A34A',
  ongoing: '#2563EB',
  'pending-launch': '#D97706',
  'in-development': '#D97706',
  poc: '#7C3AED',
  delivered: '#64748B',
  internal: '#64748B',
};

export const ProjectPortfolioApp = () => {
  const all = portfolioData.projects as Project[];
  const employers = useMemo(() => employersOf(all), [all]);
  const years = all.map((p) => p.sortDate.slice(0, 4)).sort();
  const [firstYear, lastYear] = [years[0], years[years.length - 1]];
  const [employer, setEmployer] = useState<string | null>(null);
  const [aiOnly, setAiOnly] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  // Opened from an answer card or the ribbon: show that project expanded.
  const focus = useAskStore((s) => s.focus);
  useEffect(() => {
    if (!focus) return;
    setEmployer(null);
    setAiOnly(false);
    setOpenId(focus.id);
    // Wait for the window to mount before scrolling to the row.
    const t = window.setTimeout(() => {
      document.getElementById(`pf-${focus.id}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }, 250);
    return () => window.clearTimeout(t);
  }, [focus]);

  const projects = useMemo(() => filterProjects(all, { employer, aiOnly }), [all, employer, aiOnly]);

  const tab = (label: string, count: number, value: string | null) => (
    <button
      key={label}
      type="button"
      aria-pressed={employer === value}
      onClick={() => setEmployer(value)}
      className={cn(
        'py-3 border-b-2 -mb-px transition-colors',
        employer === value ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
      )}
    >
      {label} <span className="tabular-nums opacity-60">{count}</span>
    </button>
  );

  return (
    <div className="pf h-full w-full overflow-y-auto bg-transparent text-foreground">
      <header className="px-6 sm:px-10 pt-8 pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[44px] font-semibold tracking-[-0.025em] leading-none">Portfolio</h1>
          <p className="mt-3 max-w-[60ch] text-sm text-muted-foreground">{portfolioData.meta.description}</p>
        </div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          {String(all.length).padStart(2, '0')} projects · {firstYear}–{lastYear}
        </p>
      </header>

      <nav className="px-6 sm:px-10 flex flex-wrap items-center gap-x-6 border-y border-foreground/15 text-xs uppercase tracking-wider">
        {tab('All', all.length, null)}
        {employers.map((e) => tab(shortName(e.name), e.count, e.name))}
        <button
          type="button"
          aria-pressed={aiOnly}
          onClick={() => setAiOnly((v) => !v)}
          className="ml-auto py-3 flex items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <span className={cn('size-3 border border-current', aiOnly && 'bg-primary border-primary')} />
          Built with AI only
        </button>
      </nav>

      <ol>
        {projects.map((p, i) => {
          const open = openId === p.id;
          return (
            <li key={p.id} id={`pf-${p.id}`} className="border-b border-foreground/15 scroll-mt-2">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : p.id)}
                className="pf-row group w-full text-left px-6 sm:px-10 py-5 items-start gap-x-5 hover:bg-foreground/[0.03]"
              >
                <span className="pt-1.5 flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                  <span aria-hidden className="h-5 w-1 rounded-full transition-all group-hover:h-7" style={{ background: p.color }} />
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="pf-hide-sm pt-1.5 text-xs text-muted-foreground tabular-nums leading-snug">{yearRange(p)}</span>
                <span className="min-w-0">
                  <span className="font-display text-xl sm:text-[22px] font-semibold tracking-[-0.015em]">{p.title}</span>
                  {p.builtWithAi && (
                    <span className="ml-2 align-middle text-[10px] uppercase tracking-wider text-primary">built with AI</span>
                  )}
                  <span className="mt-0.5 block text-sm text-muted-foreground text-pretty">{p.subtitle}</span>
                </span>
                <span className="pf-hide-sm text-sm leading-snug text-pretty">
                  {p.client}
                  <span className="mt-1 block text-[11px] uppercase tracking-wider leading-relaxed text-muted-foreground">
                    {p.client === p.employer ? 'Internal product' : p.employer}
                  </span>
                </span>
                <span className="pt-1.5 text-[11px] uppercase tracking-wider flex items-center gap-2 justify-end text-right">
                  <span className="size-2 rounded-full" style={{ background: statusColor[p.status] ?? '#64748B' }} />
                  <span className="pf-hide-sm">{statusLabels[p.status] ?? p.status}</span>
                </span>
              </button>

              {open && (
                <div className="px-6 sm:px-10 pb-8 pt-2 pf-detail grid gap-8">
                  <div>
                    <p className="text-base leading-relaxed max-w-[62ch]">{p.summary}</p>
                    <ul className="mt-5 space-y-2 text-sm text-muted-foreground max-w-[62ch]">
                      {p.highlights.map((h) => (
                        <li key={h} className="grid grid-cols-[1.25rem_1fr]">
                          <span aria-hidden>—</span>
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <dl className="text-xs grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 content-start [&_dd]:break-words [&_dd]:leading-relaxed">
                    <dt className="uppercase tracking-wider text-muted-foreground">Client</dt>
                    <dd>{p.client}</dd>
                    <dt className="uppercase tracking-wider text-muted-foreground">Engagement</dt>
                    <dd>{engagement(p.employer)}</dd>
                    <dt className="uppercase tracking-wider text-muted-foreground">Role</dt>
                    <dd>{p.role}</dd>
                    {p.period && (
                      <>
                        <dt className="uppercase tracking-wider text-muted-foreground">Period</dt>
                        <dd>{p.period}</dd>
                      </>
                    )}
                    <dt className="uppercase tracking-wider text-muted-foreground">Status</dt>
                    <dd>{statusLabels[p.status] ?? p.status}</dd>
                    {p.technologies.length > 0 && (
                      <>
                        <dt className="uppercase tracking-wider text-muted-foreground">Stack</dt>
                        <dd>{p.technologies.join(' / ')}</dd>
                      </>
                    )}
                    {p.url && (
                      <>
                        <dt className="uppercase tracking-wider text-muted-foreground">Site</dt>
                        <dd>
                          <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                            {p.url.replace(/^https?:\/\//, '')} ↗
                          </a>
                        </dd>
                      </>
                    )}
                  </dl>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {projects.length === 0 && (
        <p className="px-6 sm:px-10 py-12 text-sm text-muted-foreground">No AI-built projects at this company.</p>
      )}
    </div>
  );
};
