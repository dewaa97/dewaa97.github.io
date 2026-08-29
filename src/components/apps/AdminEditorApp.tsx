import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Save,
  Send,
  Trash2,
  FileText,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAdminStore } from '@/stores/adminStore';
import {
  createArticle,
  deleteArticle,
  fetchAllArticles,
  publishArticle,
  updateArticle,
} from '@/lib/api';
import { Article, ArticleInput } from '@/types/article';
import { MarkdownContent } from '@/components/shared/MarkdownContent';

const emptyForm: ArticleInput = {
  title: '',
  category: 'web-frontend',
  type: 'note',
  summary: '',
  tags: [],
  content: '',
};

const categories = [
  { id: 'web-frontend', label: 'Web Frontend' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'backend', label: 'Backend' },
  { id: 'testing', label: 'Testing' },
  { id: 'devops', label: 'DevOps & Deploy' },
];

const types = ['note', 'comparison', 'experiment', 'article'];

export const AdminEditorApp = () => {
  const { isAdmin } = useAdminStore();
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<ArticleInput>(emptyForm);
  const [tagsInput, setTagsInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);

  const loadArticles = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAllArticles();
      setArticles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load articles');
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const selectArticle = (article: Article) => {
    setSelectedId(article.id);
    setForm({
      title: article.title,
      category: article.category,
      type: article.type,
      summary: article.summary,
      tags: article.tags,
      content: article.content,
    });
    setTagsInput(article.tags.join(', '));
    setPreview(false);
  };

  const resetForm = () => {
    setSelectedId(null);
    setForm(emptyForm);
    setTagsInput('');
    setPreview(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    const input: ArticleInput = {
      ...form,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      if (selectedId) {
        const updated = await updateArticle(selectedId, input);
        setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      } else {
        const created = await createArticle(input);
        setArticles((prev) => [created, ...prev]);
        setSelectedId(created.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save article');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!selectedId) return;
    setIsSaving(true);
    setError(null);
    try {
      const published = await publishArticle(selectedId);
      setArticles((prev) => prev.map((a) => (a.id === published.id ? published : a)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish article');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    if (!window.confirm('Delete this article?')) return;
    setIsSaving(true);
    setError(null);
    try {
      await deleteArticle(selectedId);
      setArticles((prev) => prev.filter((a) => a.id !== selectedId));
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete article');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={24} className="text-muted-foreground" />
          </div>
          <h2 className="text-lg font-semibold">Owner access required</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Sign in from the top menu to manage articles and drafts.
          </p>
        </div>
      </div>
    );
  }

  const selectedArticle = articles.find((a) => a.id === selectedId);

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="flex items-center justify-between gap-3 p-3 border-b border-border bg-muted/20">
        <div className="text-sm font-semibold flex items-center gap-2">
          <FileText size={16} />
          Article Editor
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadArticles}
            disabled={isLoading}
            className="h-8 px-3 rounded-lg text-xs font-medium bg-muted hover:bg-muted/80 flex items-center gap-1.5"
          >
            <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            onClick={resetForm}
            className="h-8 px-3 rounded-lg text-xs font-medium bg-muted hover:bg-muted/80 flex items-center gap-1.5"
          >
            <Plus size={12} />
            New
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-56 border-r border-border overflow-y-auto shrink-0 hidden sm:block">
          <div className="p-2 space-y-1">
            {articles.length === 0 ? (
              <div className="p-3 text-xs text-muted-foreground text-center">No articles yet</div>
            ) : (
              articles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => selectArticle(article)}
                  className={cn(
                    'w-full text-left p-2 rounded-lg text-xs transition-colors',
                    selectedId === article.id
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'hover:bg-muted'
                  )}
                >
                  <div className="truncate font-medium">{article.title || 'Untitled'}</div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={cn(
                        'px-1.5 py-0.5 rounded text-[9px] uppercase font-semibold',
                        article.status === 'published'
                          ? 'bg-green-500/10 text-green-600'
                          : 'bg-amber-500/10 text-amber-600'
                      )}
                    >
                      {article.status}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-4">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-destructive/10 text-destructive text-sm flex items-center gap-2">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          <div className="max-w-2xl mx-auto space-y-4">
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Article title"
              className="w-full text-xl font-semibold bg-transparent outline-none border-b border-border pb-2"
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full mt-1 h-9 rounded-lg bg-muted border border-border px-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                  className="w-full mt-1 h-9 rounded-lg bg-muted border border-border px-2 text-sm"
                >
                  {types.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Summary</label>
              <input
                value={form.summary}
                onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                placeholder="One-line summary"
                className="w-full mt-1 h-9 rounded-lg bg-muted border border-border px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">Tags (comma-separated)</label>
              <input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="react, vite, typescript"
                className="w-full mt-1 h-9 rounded-lg bg-muted border border-border px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-muted-foreground">Content (Markdown)</label>
                <button
                  type="button"
                  onClick={() => setPreview((p) => !p)}
                  className="text-xs text-primary hover:underline"
                >
                  {preview ? 'Edit' : 'Preview'}
                </button>
              </div>
              {preview ? (
                <div className="rounded-xl border border-border bg-card p-4 min-h-[200px]">
                  <MarkdownContent content={form.content || '*No content yet*'} />
                </div>
              ) : (
                <textarea
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  placeholder="Write your article in Markdown..."
                  rows={12}
                  className="w-full rounded-xl bg-muted border border-border p-3 text-sm outline-none focus:border-primary font-mono resize-y"
                />
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={handleSave}
                disabled={isSaving || !form.title.trim()}
                className="h-9 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
              >
                <Save size={14} />
                {selectedId ? 'Save changes' : 'Save draft'}
              </button>
              {selectedId && selectedArticle?.status === 'draft' && (
                <button
                  onClick={handlePublish}
                  disabled={isSaving}
                  className="h-9 px-4 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <Send size={14} />
                  Publish
                </button>
              )}
              {selectedId && (
                <button
                  onClick={handleDelete}
                  disabled={isSaving}
                  className="h-9 px-4 rounded-xl bg-destructive/10 text-destructive text-sm font-medium hover:bg-destructive/20 disabled:opacity-50 flex items-center gap-2"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
