import React, { useCallback, useMemo, useState } from 'react';
import {
  Briefcase,
  Sparkles,
  ExternalLink,
  Building2,
  Calendar,
  Tag,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import portfolioData from '@/data/portfolio-projects.json';
import {
  CoverflowCarousel,
  CoverflowSlide,
} from '@/components/ui/coverflow-carousel';

type PortfolioProject = {
  id: string;
  sectionId: string;
  title: string;
  subtitle: string;
  client: string;
  period: string;
  sortDate: string;
  status: string;
  url?: string;
  role: string;
  colorFrom: string;
  colorTo: string;
  accent: string;
  logo?: string;
  logoClassName?: string;
  logoBoxClassName?: string;
  summary: string;
  highlights: string[];
  features: string[];
  technologies: string[];
};

type Section = {
  id: string;
  label: string;
  description: string;
};

const statusLabels: Record<string, string> = {
  live: 'Live',
  public: 'Public',
  internal: 'Internal',
  poc: 'POC',
  'pending-launch': 'Pending Launch',
};

const statusColors: Record<string, string> = {
  live: 'bg-green-500/15 text-green-600 dark:text-green-400',
  public: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  internal: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  poc: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  'pending-launch': 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
};

function getMonogram(title: string): string {
  const words = title.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return title.slice(0, 2).toUpperCase();
}

function projectToSlide(project: PortfolioProject): CoverflowSlide {
  return {
    alt: project.title,
    title: project.title,
    subtitle: project.subtitle,
    colorFrom: project.colorFrom,
    colorTo: project.colorTo,
    accent: project.accent,
    badge: statusLabels[project.status] ?? project.status,
    client: project.client,
    period: project.period,
    monogram: project.logo ? undefined : getMonogram(project.title),
    logo: project.logo,
    logoClassName: project.logoClassName,
    logoBoxClassName: project.logoBoxClassName,
    meta: [
      { label: 'Client', value: project.client },
      { label: 'Period', value: project.period },
      { label: 'Role', value: project.role },
    ],
  };
}

export const ProjectPortfolioApp = () => {
  const sections = portfolioData.sections as Section[];
  const allProjects = portfolioData.projects as PortfolioProject[];

  const [activeSectionId, setActiveSectionId] = useState(sections[0]?.id ?? '');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const sectionProjects = useMemo(() => {
    return allProjects
      .filter((p) => p.sectionId === activeSectionId)
      .sort((a, b) => a.sortDate.localeCompare(b.sortDate));
  }, [allProjects, activeSectionId]);

  const slides = useMemo(
    () => sectionProjects.map(projectToSlide),
    [sectionProjects]
  );

  const selectedProject = sectionProjects[selectedIndex] ?? sectionProjects[0];

  const handleSectionChange = (sectionId: string) => {
    setActiveSectionId(sectionId);
    setSelectedIndex(0);
  };

  const handleSlideSelect = useCallback((index: number) => {
    setSelectedIndex(index);
  }, []);

  const activeSection = sections.find((s) => s.id === activeSectionId);

  return (
    <div className="h-full w-full bg-background overflow-y-auto">
      <div className="max-w-3xl mx-auto p-4 sm:p-6 pb-10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Briefcase size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold tracking-tight">
              {portfolioData.meta.title}
            </div>
            <div className="mt-1 text-sm text-muted-foreground">
              {portfolioData.meta.description}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => handleSectionChange(section.id)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium transition-colors',
                activeSectionId === section.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              {section.id === 'project-management' ? (
                <span className="flex items-center gap-2">
                  <Briefcase size={14} />
                  {section.label}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles size={14} />
                  {section.label}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeSection && (
          <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
            {activeSection.description}
          </p>
        )}

        {slides.length > 0 ? (
          <section className="mt-8 rounded-2xl border border-border bg-card/50 p-4 sm:p-6">
            <CoverflowCarousel
              key={activeSectionId}
              slides={slides}
              showCaption
              showNavigation
              showPagination
              label={`${activeSection?.label ?? 'Projects'} carousel`}
              onSlideSelect={handleSlideSelect}
              cardWidth="clamp(160px, 28vw, 240px)"
            />
          </section>
        ) : (
          <div className="mt-8 text-center text-sm text-muted-foreground py-12">
            No projects in this section yet.
          </div>
        )}

        {selectedProject && (
          <section className="mt-6 rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-semibold">{selectedProject.title}</h2>
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider',
                      statusColors[selectedProject.status] ?? 'bg-muted text-muted-foreground'
                    )}
                  >
                    {statusLabels[selectedProject.status] ?? selectedProject.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {selectedProject.subtitle}
                </p>
              </div>
              {selectedProject.url && (
                <a
                  href={selectedProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors shrink-0"
                >
                  <ExternalLink size={14} />
                  Visit site
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-border bg-background/60 p-3">
                <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] font-semibold uppercase tracking-wider mb-1">
                  <Building2 size={12} />
                  Client
                </div>
                <p className="text-xs font-medium">{selectedProject.client}</p>
              </div>
              <div className="rounded-xl border border-border bg-background/60 p-3">
                <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] font-semibold uppercase tracking-wider mb-1">
                  <Calendar size={12} />
                  Period
                </div>
                <p className="text-xs font-medium">{selectedProject.period}</p>
              </div>
              <div className="rounded-xl border border-border bg-background/60 p-3">
                <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] font-semibold uppercase tracking-wider mb-1">
                  <Tag size={12} />
                  Role
                </div>
                <p className="text-xs font-medium">{selectedProject.role}</p>
              </div>
            </div>

            <div>
              <div className="text-sm font-semibold mb-2">Overview</div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {selectedProject.summary}
              </p>
            </div>

            <div>
              <div className="text-sm font-semibold mb-2">Key deliverables</div>
              <ul className="space-y-1.5">
                {selectedProject.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-sm font-semibold mb-2">Features</div>
              <div className="flex flex-wrap gap-2">
                {selectedProject.features.map((feature) => (
                  <span
                    key={feature}
                    className="px-2.5 py-1 rounded-lg bg-muted text-[11px] font-medium text-muted-foreground"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>

            {selectedProject.technologies.length > 0 && (
              <div>
                <div className="text-sm font-semibold mb-2">Technologies</div>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-lg bg-primary/10 text-[11px] font-medium text-primary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
