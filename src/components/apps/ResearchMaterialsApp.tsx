import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Search,
  Sparkles,
  Filter,
  X,
  FlaskConical,
  GitCompare,
  FileText,
  Beaker,
  BookOpen,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import staticData from '@/data/research-materials.json';
import { fetchPublishedArticles } from '@/lib/api';
import { Article } from '@/types/article';
import { MarkdownContent } from '@/components/shared/MarkdownContent';

type Category = {
  id: string;
  label: string;
  description: string;
};

type TabId = 'all' | 'comparisons' | 'category';

const typeIcons: Record<string, React.ElementType> = {
  comparison: GitCompare,
  note: FileText,
  experiment: Beaker,
  article: BookOpen,
};

export const ResearchMaterialsApp = () => {
  const [activeTab, setActiveTab] = useState<TabId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [apiArticles, setApiArticles] = useState<Article[]>([]);

  const categories = staticData.categories as Category[];
  const staticEntries = staticData.entries as Article[];

  useEffect(() => {
    fetchPublishedArticles().then(setApiArticles).catch(() => setApiArticles([]));
  }, []);

  const allEntries = useMemo(() => {
    const staticIds = new Set(staticEntries.map((e) => e.id));
    const fromApi = apiArticles.filter((a) => !staticIds.has(a.id));
    return [...staticEntries, ...fromApi].filter(
      (e) => e.status === 'published'
    );
  }, [staticEntries, apiArticles]);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (activeTab === 'comparisons' && entry.type !== 'comparison') return false;
      if (selectedCategory && entry.category !== selectedCategory) return false;
      if (!query) return true;
      return (
        entry.title.toLowerCase().includes(query) ||
        entry.summary.toLowerCase().includes(query) ||
        entry.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [allEntries, searchQuery, selectedCategory, activeTab]);

  const activeEntry = useMemo(
    () => allEntries.find((e) => e.id === activeEntryId),
    [allEntries, activeEntryId]
  );

  const categoryLabel = (id: string) =>
    categories.find((c) => c.id === id)?.label ?? id;

  if (activeEntry) {
    const TypeIcon = typeIcons[activeEntry.type] ?? FileText;
    return (
      <div className="h-full w-full bg-background overflow-y-auto">
        <div className="max-w-2xl mx-auto p-4 sm:p-6 pb-10">
          <button
            onClick={() => setActiveEntryId(null)}
            className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors mb-6 group"
          >
            <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
            Back to Research Lab
          </button>

          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <TypeIcon size={22} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold uppercase tracking-wider">
                  {categoryLabel(activeEntry.category)}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
                  {activeEntry.type}
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight">{activeEntry.title}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{activeEntry.summary}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-6">
            {activeEntry.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md bg-muted text-[10px] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>

          <section className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <MarkdownContent content={activeEntry.content} />
          </section>
        </div>
      </div>
    );
  }

  const TabButton = ({
    id,
    label,
  }: {
    id: TabId;
    label: string;
  }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        if (id !== 'category') setSelectedCategory(null);
      }}
      className={cn(
        'flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all border-b-2',
        activeTab === id
          ? 'border-primary text-foreground bg-primary/5'
          : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
      )}
    >
      {label}
    </button>
  );

  return (
    <div className="h-full w-full bg-background flex flex-col">
      <div className="flex items-center border-b border-border bg-muted/20 px-4 overflow-x-auto">
        <TabButton id="all" label="All Entries" />
        <TabButton id="comparisons" label="Comparisons" />
        <TabButton id="category" label="By Category" />
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-4 sm:p-6 pb-10">
          <div className="text-2xl font-bold tracking-tight">{staticData.meta.title}</div>
          <div className="mt-2 text-sm text-foreground/90">{staticData.meta.description}</div>

          <div className="mt-6 space-y-4">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search research entries..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-muted border border-transparent focus:border-primary outline-none text-sm transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {activeTab === 'category' && (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() =>
                      setSelectedCategory((prev) => (prev === cat.id ? null : cat.id))
                    }
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      selectedCategory === cat.id
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Filter size={12} />
              {filteredEntries.length} entr{filteredEntries.length === 1 ? 'y' : 'ies'}
            </div>

            <section className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-sm font-semibold mb-4">
                <Sparkles size={16} />
                <FlaskConical size={16} className="text-primary" />
                Research Entries
              </div>

              {filteredEntries.length === 0 ? (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  No entries match your filters.
                </div>
              ) : (
                <div className="grid gap-3">
                  {filteredEntries.map((entry) => {
                    const TypeIcon = typeIcons[entry.type] ?? FileText;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setActiveEntryId(entry.id)}
                        className="rounded-2xl border border-border bg-background/60 p-4 hover:bg-background transition-colors group text-left w-full"
                      >
                        <div className="flex gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                            <TypeIcon size={18} className="text-primary" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold group-hover:text-primary transition-colors">
                              {entry.title}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[10px] font-medium text-primary/80 uppercase tracking-wider">
                                {categoryLabel(entry.category)}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {entry.type}
                              </span>
                            </div>
                            <div className="text-xs mt-2 text-muted-foreground line-clamp-2">
                              {entry.summary}
                            </div>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {entry.tags.slice(0, 4).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 rounded-md bg-muted text-[10px] text-muted-foreground"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
