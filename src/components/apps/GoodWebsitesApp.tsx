import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  Search,
  Sparkles,
  BookOpen,
  Star,
  Filter,
  X,
  Globe,
  FileText,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import collectionData from '@/data/good-websites.json';

type Category = {
  id: string;
  label: string;
  description: string;
};

type Resource = {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  tags: string[];
  featured: boolean;
};

type Note = {
  id: string;
  title: string;
  description: string;
  file: string;
};

const Favicon = ({ url, title }: { url: string; title: string }) => {
  const domain = useMemo(() => {
    try {
      return new URL(url).hostname;
    } catch {
      return '';
    }
  }, [url]);

  if (!domain) return <Globe size={20} className="text-muted-foreground" />;

  return (
    <img
      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
      alt={title}
      className="w-5 h-5 object-contain"
      onError={(e) => {
        (e.target as HTMLImageElement).style.display = 'none';
      }}
    />
  );
};

export const GoodWebsitesApp = () => {
  const [activeTab, setActiveTab] = useState<'resources' | 'principles'>('resources');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);

  const categories = collectionData.categories as Category[];
  const resources = collectionData.resources as Resource[];
  const notes = collectionData.notes as Note[];

  const filteredResources = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return resources.filter((r) => {
      if (showFeaturedOnly && !r.featured) return false;
      if (selectedCategory && r.category !== selectedCategory) return false;
      if (!query) return true;
      return (
        r.title.toLowerCase().includes(query) ||
        r.description.toLowerCase().includes(query) ||
        r.tags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [resources, searchQuery, selectedCategory, showFeaturedOnly]);

  const categoryLabel = (id: string) =>
    categories.find((c) => c.id === id)?.label ?? id;

  const TabButton = ({
    id,
    label,
    icon: Icon,
  }: {
    id: typeof activeTab;
    label: string;
    icon: React.ElementType;
  }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={cn(
        'flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all border-b-2',
        activeTab === id
          ? 'border-primary text-foreground bg-primary/5'
          : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
      )}
    >
      <Icon size={16} />
      {label}
    </button>
  );

  return (
    <div className="h-full w-full bg-background flex flex-col">
      <div className="flex items-center border-b border-border bg-muted/20 px-4">
        <TabButton id="resources" label="Resources" icon={Globe} />
        <TabButton id="principles" label="Principles" icon={BookOpen} />
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-4 sm:p-6 pb-10">
          <div className="text-2xl font-bold tracking-tight">
            {collectionData.meta.title}
          </div>
          <div className="mt-2 text-sm text-foreground/90">
            {activeTab === 'resources'
              ? collectionData.meta.description
              : 'Personal notes and checklists for building better websites.'}
          </div>

          {activeTab === 'resources' ? (
            <div className="mt-6 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search resources..."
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
                <button
                  onClick={() => setShowFeaturedOnly((v) => !v)}
                  className={cn(
                    'flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shrink-0',
                    showFeaturedOnly
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Star size={14} />
                  Featured
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                    !selectedCategory
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  )}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() =>
                      setSelectedCategory((prev) =>
                        prev === cat.id ? null : cat.id
                      )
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

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Filter size={12} />
                {filteredResources.length} resource
                {filteredResources.length !== 1 ? 's' : ''}
                {selectedCategory && (
                  <span>
                    in{' '}
                    <span className="font-medium text-foreground">
                      {categoryLabel(selectedCategory)}
                    </span>
                  </span>
                )}
              </div>

              <section className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center gap-2 text-sm font-semibold mb-4">
                  <Sparkles size={16} />
                  {showFeaturedOnly ? 'Featured Picks' : 'All Resources'}
                </div>

                {filteredResources.length === 0 ? (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    No resources match your filters. Try a different search or
                    category.
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {filteredResources.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-2xl border border-border bg-background/60 p-4 hover:bg-background transition-colors group"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                              <Favicon url={r.url} title={r.title} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <div className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                                  {r.title}
                                </div>
                                {r.featured && (
                                  <Star
                                    size={12}
                                    className="text-amber-500 fill-amber-500 shrink-0"
                                  />
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] font-medium text-primary/80 uppercase tracking-wider">
                                  {categoryLabel(r.category)}
                                </span>
                              </div>
                              <div className="text-xs mt-2 text-muted-foreground leading-relaxed">
                                {r.description}
                              </div>
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {r.tags.map((tag) => (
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
                          <button
                            className="h-8 px-3 rounded-lg text-[10px] font-semibold uppercase bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center gap-1.5 shrink-0"
                            onClick={() =>
                              window.open(r.url, '_blank', 'noopener,noreferrer')
                            }
                          >
                            <ExternalLink size={12} />
                            Open
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {notes.map((note) => (
                <section
                  key={note.id}
                  className="rounded-2xl border border-border bg-card p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <FileText size={18} className="text-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{note.title}</div>
                        <div className="text-xs mt-1 text-muted-foreground leading-relaxed">
                          {note.description}
                        </div>
                        <div className="text-[10px] mt-2 text-muted-foreground/70 font-mono">
                          {note.file}
                        </div>
                      </div>
                    </div>
                    <ChevronRight
                      size={16}
                      className="text-muted-foreground shrink-0 mt-1"
                    />
                  </div>

                  <div className="mt-4 p-4 rounded-xl bg-muted/30 border border-border space-y-4 text-sm text-muted-foreground leading-relaxed">
                    <div>
                      <div className="font-semibold text-foreground text-xs uppercase tracking-wider mb-2">
                        Layout & Structure
                      </div>
                      <ul className="space-y-1 text-xs list-disc list-inside">
                        <li>Use a grid — avoid arbitrary positioning</li>
                        <li>Consistent margins and padding across all cards</li>
                        <li>Limit body text to 45–75 characters per line</li>
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-foreground text-xs uppercase tracking-wider mb-2">
                        Visual Hierarchy
                      </div>
                      <ul className="space-y-1 text-xs list-disc list-inside">
                        <li>One primary action per section</li>
                        <li>Use color sparingly — primary for actions only</li>
                        <li>Headlines large, body text readable</li>
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-foreground text-xs uppercase tracking-wider mb-2">
                        Before You Ship
                      </div>
                      <ul className="space-y-1 text-xs list-disc list-inside">
                        <li>Works on mobile?</li>
                        <li>Keyboard navigable?</li>
                        <li>Loading and error states handled?</li>
                      </ul>
                    </div>
                    <p className="text-[10px] text-muted-foreground/60 pt-2 border-t border-border">
                      Full checklist in{' '}
                      <code className="font-mono">{note.file}</code>
                    </p>
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
