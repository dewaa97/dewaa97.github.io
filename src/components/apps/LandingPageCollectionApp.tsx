import React, { useMemo, useState } from 'react';
import { CompleteShelfLandingPage } from '@designcodeio/threeui';
import '@designcodeio/threeui/style.css';
import { Layers, Search, Star, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import collectionData from '@/data/landing-page-collection.json';

type CollectionItem = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  type: string;
  featured: boolean;
  tags: string[];
  projectIds?: string[];
};

function PortfolioShelfViewer() {
  return (
    <div className="shader-frame relative h-full min-h-0 w-full flex-1 overflow-hidden rounded-2xl border border-border bg-[#080808]">
      <CompleteShelfLandingPage
        className="h-full w-full"
        headingFont="iowan-old-style"
        bodyFont="inter"
        headingWeight="400"
        bodyWeight="400"
        primaryColor="#c87046"
        headingSize={60}
        bodySize={12}
        headingLetterSpacing={-0.055}
      />
    </div>
  );
}

export const LandingPageCollectionApp = () => {
  const items = collectionData.items as CollectionItem[];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? '');

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) => {
      return (
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    });
  }, [items, searchQuery]);

  const selectedItem =
    items.find((item) => item.id === selectedId) ?? filteredItems[0] ?? items[0];

  return (
    <div className="flex h-full w-full flex-col bg-background text-foreground lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-border lg:w-80 lg:border-b-0 lg:border-r">
        <div className="border-b border-border p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Layers size={20} />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold sm:text-2xl">
                {collectionData.meta.title}
              </h1>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {collectionData.meta.description}
              </p>
            </div>
          </div>

          <div className="relative mt-4">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search landing pages..."
              className="w-full rounded-2xl border border-transparent bg-muted py-2.5 pl-9 pr-9 text-sm outline-none transition-colors focus:border-primary"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            ) : null}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {filteredItems.length === 0 ? (
            <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
              No landing pages match your search.
            </p>
          ) : (
            <ul className="space-y-2">
              {filteredItems.map((item) => {
                const isActive = selectedItem?.id === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={cn(
                        'w-full rounded-2xl border p-4 text-left shadow-sm transition-colors',
                        isActive
                          ? 'border-primary/40 bg-primary/5'
                          : 'border-border bg-card hover:bg-muted/50'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium">{item.title}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {item.subtitle}
                          </p>
                        </div>
                        {item.featured ? (
                          <Star
                            size={16}
                            className="shrink-0 text-amber-500"
                            fill="currentColor"
                          />
                        ) : null}
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>

      <section className="flex min-h-0 min-w-0 flex-1 flex-col p-3 sm:p-4">
        {selectedItem ? (
          <>
            <div className="mb-3 shrink-0">
              <h2 className="text-lg font-medium">{selectedItem.title}</h2>
              <p className="text-sm text-muted-foreground">
                {selectedItem.subtitle}
              </p>
            </div>
            {selectedItem.type === 'complete-shelf' ? (
              <PortfolioShelfViewer />
            ) : (
              <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground">
                Viewer for this landing page type is not configured yet.
              </div>
            )}
          </>
        ) : null}
      </section>
    </div>
  );
};
