import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { cn } from '@/utils/cn';
import toolboxData from '@/data/toolbox-links.json';

type ToolboxLink = {
  id: string;
  title: string;
  url: string;
  description: string;
};

type ToolboxCategory = {
  id: string;
  label: string;
  description: string;
  links: ToolboxLink[];
};

function LinkList({ links }: { links: ToolboxLink[] }) {
  return (
    <ul className="space-y-2">
      {links.map((link) => (
        <li key={link.id}>
          <a
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className={cn(
              'group flex items-start justify-between gap-3 rounded-xl border border-border/70',
              'bg-card px-3 py-2.5 transition-colors hover:bg-muted/50 hover:border-border'
            )}
          >
            <div className="min-w-0">
              <div className="text-sm font-medium group-hover:text-primary transition-colors">
                {link.title}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                {link.description}
              </p>
            </div>
            <ExternalLink
              size={14}
              className="shrink-0 mt-0.5 text-muted-foreground opacity-70 group-hover:opacity-100"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function ToolboxLinksSection() {
  const categories = toolboxData.categories as ToolboxCategory[];
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState(categories[0]?.id ?? '');

  const isSearching = searchQuery.trim().length > 0;

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return categories;

    return categories
      .map((category) => ({
        ...category,
        links: category.links.filter(
          (link) =>
            link.title.toLowerCase().includes(query) ||
            link.description.toLowerCase().includes(query) ||
            link.url.toLowerCase().includes(query) ||
            category.label.toLowerCase().includes(query)
        ),
      }))
      .filter((category) => category.links.length > 0);
  }, [categories, searchQuery]);

  const activeCategory = useMemo(
    () => categories.find((category) => category.id === activeTab) ?? categories[0],
    [activeTab, categories]
  );

  const searchResultCount = useMemo(
    () => filteredCategories.reduce((sum, category) => sum + category.links.length, 0),
    [filteredCategories]
  );

  useEffect(() => {
    if (!isSearching) return;
    if (filteredCategories.length === 0) return;
    const hasActiveMatches = filteredCategories.some((c) => c.id === activeTab);
    if (!hasActiveMatches) {
      setActiveTab(filteredCategories[0].id);
    }
  }, [activeTab, filteredCategories, isSearching]);

  return (
    <div>
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search all tools…"
          className={cn(
            'w-full h-9 rounded-xl border border-border bg-background pl-9 pr-3 text-sm',
            'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30'
          )}
        />
      </div>

      {isSearching ? (
        <p className="mt-3 text-xs text-muted-foreground">
          {searchResultCount} result{searchResultCount === 1 ? '' : 's'} across all categories
        </p>
      ) : (
        <div className="mt-4 -mx-1 overflow-x-auto pb-1">
          <div className="flex min-w-max gap-1 px-1">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveTab(category.id)}
                className={cn(
                  'shrink-0 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors',
                  activeTab === category.id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4">
        {filteredCategories.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            No tools match your search.
          </p>
        ) : isSearching ? (
          <div className="space-y-4">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className="rounded-2xl border border-border bg-background/60 p-3"
              >
                <div className="text-sm font-semibold">{category.label}</div>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {category.description}
                </p>
                <div className="mt-3">
                  <LinkList links={category.links} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          activeCategory && (
            <div className="rounded-2xl border border-border bg-background/60 p-3">
              <div className="text-sm font-semibold">{activeCategory.label}</div>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {activeCategory.description}
              </p>
              <div className="mt-3">
                <LinkList links={activeCategory.links} />
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
