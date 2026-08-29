import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  Layers,
  Loader2,
  Maximize2,
  Play,
  Search,
  Star,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import collectionData from '@/data/landing-page-collection.json';

const LandingPageShelfViewer = lazy(() =>
  import('@/components/apps/landing-page/LandingPageShelfViewer').then((module) => ({
    default: module.LandingPageShelfViewer,
  }))
);
const LandingPageBestsellersViewer = lazy(() =>
  import('@/components/apps/landing-page/LandingPageBestsellersViewer').then((module) => ({
    default: module.LandingPageBestsellersViewer,
  }))
);
const LandingPageKageViewer = lazy(() =>
  import('@/components/apps/landing-page/LandingPageKageViewer').then((module) => ({
    default: module.LandingPageKageViewer,
  }))
);

type CollectionItem = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  type: string;
  sourcePath: string;
  featured: boolean;
  tags: string[];
  projectIds?: string[];
};

type LandingPageViewerProps = {
  item: CollectionItem;
  className?: string;
};

function ViewerFallback() {
  return (
    <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-muted/30 p-6 text-center">
      <Loader2 className="size-6 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">Loading interactive preview…</p>
    </div>
  );
}

function LandingPageViewer({ item, className }: LandingPageViewerProps) {
  return (
    <div
      className={cn(
        'shader-frame relative h-full min-h-0 w-full overflow-hidden rounded-2xl border border-border bg-[#080808]',
        className
      )}
    >
      <Suspense fallback={<ViewerFallback />}>
        {item.type === 'complete-shelf' ? (
          <LandingPageShelfViewer />
        ) : item.type === 'bestsellers-showcase' ? (
          <LandingPageBestsellersViewer src={item.sourcePath} />
        ) : item.type === 'kage-showcase' ? (
          <LandingPageKageViewer src={item.sourcePath} />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">
            Viewer for this landing page type is not configured yet.
          </div>
        )}
      </Suspense>
    </div>
  );
}

function PreviewPlaceholder({
  item,
  onLoad,
}: {
  item: CollectionItem;
  onLoad: () => void;
}) {
  return (
    <div className="flex h-full min-h-[280px] flex-1 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-muted/20 p-6 text-center">
      <div
        className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"
        aria-hidden
      >
        <Play size={24} />
      </div>
      <div className="max-w-sm space-y-2">
        <p className="font-medium">Interactive preview is ready on demand</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {item.type === 'complete-shelf'
            ? '3D bookshelf with WebGL — loads Three.js and a large scene. Click below to start.'
            : item.type === 'kage-showcase'
              ? 'Full-page WebGL scroll experience — Three.js temple scene with heavy assets. Click below to start.'
              : 'Editorial book showcase with motion — click below to load inside the app.'}
        </p>
      </div>
      <button
        type="button"
        onClick={onLoad}
        className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
      >
        <Play size={16} />
        Load interactive preview
      </button>
    </div>
  );
}

function LandingPageActions({
  item,
  onOpenFullscreen,
  previewLoaded,
  onLoadPreview,
}: {
  item: CollectionItem;
  onOpenFullscreen: () => void;
  previewLoaded: boolean;
  onLoadPreview: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {!previewLoaded ? (
        <button
          type="button"
          onClick={onLoadPreview}
          className="inline-flex items-center gap-2 rounded-2xl border border-primary/30 bg-primary/5 px-3 py-2 text-sm font-medium text-primary shadow-sm transition-colors hover:bg-primary/10"
        >
          <Play size={16} />
          Load preview
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenFullscreen}
          className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-muted"
        >
          <Maximize2 size={16} />
          View full screen
        </button>
      )}
      <a
        href={item.sourcePath}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-muted"
      >
        <ExternalLink size={16} />
        Open in browser
      </a>
    </div>
  );
}

export const LandingPageCollectionApp = () => {
  const items = collectionData.items as CollectionItem[];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? '');
  const [loadedPreviewIds, setLoadedPreviewIds] = useState<Record<string, boolean>>(
    {}
  );
  const [fullscreenItem, setFullscreenItem] = useState<CollectionItem | null>(null);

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

  useEffect(() => {
    if (!fullscreenItem) return;
    setLoadedPreviewIds((current) => ({
      ...current,
      [fullscreenItem.id]: true,
    }));
  }, [fullscreenItem]);

  const markPreviewLoaded = (id: string) => {
    setLoadedPreviewIds((current) => ({ ...current, [id]: true }));
  };

  const openFullscreen = () => {
    if (!selectedItem) return;
    markPreviewLoaded(selectedItem.id);
    setFullscreenItem(selectedItem);
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-background text-foreground lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-border lg:w-80 lg:border-b-0 lg:border-r">
        <div className="border-b border-border p-4">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Layers size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-semibold sm:text-2xl">
                {collectionData.meta.title}
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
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
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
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

      {!fullscreenItem ? (
        <section className="flex min-h-0 min-w-0 flex-1 flex-col p-3 sm:p-4">
          {selectedItem ? (
            <>
              <div className="mb-3 shrink-0 space-y-3">
                <div>
                  <h2 className="text-lg font-medium">{selectedItem.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {selectedItem.subtitle}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {selectedItem.description}
                  </p>
                </div>
                <LandingPageActions
                  item={selectedItem}
                  previewLoaded={Boolean(loadedPreviewIds[selectedItem.id])}
                  onLoadPreview={() => markPreviewLoaded(selectedItem.id)}
                  onOpenFullscreen={openFullscreen}
                />
              </div>
              {loadedPreviewIds[selectedItem.id] ? (
                <LandingPageViewer item={selectedItem} className="flex-1" />
              ) : (
                <PreviewPlaceholder
                  item={selectedItem}
                  onLoad={() => markPreviewLoaded(selectedItem.id)}
                />
              )}
            </>
          ) : null}
        </section>
      ) : null}

      {fullscreenItem ? (
        <div className="absolute inset-0 z-50 flex flex-col bg-background">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="min-w-0">
              <p className="font-medium">{fullscreenItem.title}</p>
              <p className="truncate text-sm text-muted-foreground">
                {fullscreenItem.subtitle}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <a
                href={fullscreenItem.sourcePath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-muted"
              >
                <ExternalLink size={16} />
                Open in browser
              </a>
              <button
                type="button"
                onClick={() => setFullscreenItem(null)}
                className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-muted"
                aria-label="Close full screen view"
              >
                <X size={16} />
                Close
              </button>
            </div>
          </div>
          <LandingPageViewer
            item={fullscreenItem}
            className="flex-1 rounded-none border-0"
          />
        </div>
      ) : null}
    </div>
  );
};
