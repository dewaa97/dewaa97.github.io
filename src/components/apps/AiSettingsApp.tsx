import { useEffect, useState, type FormEvent } from 'react';
import { cn } from '@/utils/cn';
import { askAi, getAiSettings, getFreeModels, saveAiSettings, type AiSettingsView, type ModelOption } from '@/lib/askApi';
import { useAdminStore } from '@/stores/adminStore';
import { Listbox, type ListboxOption } from '@/components/ui/Listbox';

const field = 'w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#14161c] focus:ring-2 focus:ring-[#14161c]/10';

const contextLabel = (n: number) => (n >= 1_000_000 ? `${Math.round(n / 1_000_000)}M` : `${Math.round(n / 1000)}K`);
export const modelOption = (m: ModelOption): ListboxOption =>
  m.id === 'openrouter/free'
    ? { value: m.id, label: 'Free Models Router', badge: 'Recommended', hint: contextLabel(m.context) }
    : { value: m.id, label: m.name.replace(/\s*\(free\)\s*$/i, ''), hint: contextLabel(m.context) };

/** Admin only: the OpenRouter key and model the "Ask" bar uses. */
export const AiSettingsApp = () => {
  const isAdmin = useAdminStore((s) => s.isAdmin);
  const [saved, setSaved] = useState<AiSettingsView | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [extraPrompt, setExtraPrompt] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [trial, setTrial] = useState<string | null>(null);
  const [models, setModels] = useState<ModelOption[] | null>(null);
  const [modelsError, setModelsError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    getAiSettings()
      .then((s) => {
        setSaved(s);
        setModel(s.model);
        setExtraPrompt(s.extraPrompt);
        setEnabled(s.enabled);
      })
      .catch((e: Error) => setNote({ kind: 'error', text: e.message }));
    getFreeModels()
      .then(setModels)
      .catch((e: Error) => setModelsError(e.message));
  }, [isAdmin]);

  if (!isAdmin) return <p className="p-8 text-sm text-muted-foreground">Sign in as admin to change the AI settings.</p>;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      const s = await saveAiSettings({ apiKey: apiKey || undefined, model, enabled, extraPrompt });
      setSaved(s);
      setApiKey('');
      setNote({ kind: 'ok', text: 'Saved.' });
    } catch (err) {
      setNote({ kind: 'error', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const tryIt = async () => {
    setTrial('Asking…');
    const r = await askAi([{ role: 'user', content: 'In one sentence, what does Dewa do?' }]);
    setTrial('answer' in r ? r.answer : `No AI answer, the site will use local search. ${r.reason ?? 'AI is off or not set up.'}`);
  };

  return (
    <div className="h-full overflow-y-auto bg-transparent">
      <form onSubmit={save} className="p-6 sm:p-8 grid gap-5 max-w-2xl">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.03em]">AI settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            The Ask bar answers with an OpenRouter model. Without these settings it answers from the project list.
          </p>
        </div>

        <label className="grid gap-1.5 text-sm font-medium">
          OpenRouter API key
          <input
            type="password"
            autoComplete="off"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={saved?.hasKey ? `Saved (${saved.keyHint}). Leave empty to keep it.` : 'sk-or-v1-…'}
            className={field}
          />
        </label>

        <div className="grid gap-1.5 text-sm font-medium">
          <label htmlFor="ai-model">Model</label>
          {models ? (
            <Listbox
              id="ai-model"
              value={model}
              onChange={setModel}
              placeholder="Choose a free model"
              options={[
                ...(model && !models.some((m) => m.id === model) ? [{ value: model, label: model, hint: 'no longer free' }] : []),
                ...models.map(modelOption),
              ]}
            />
          ) : (
            <input id="ai-model" value={model} onChange={(e) => setModel(e.target.value)} placeholder={modelsError ? 'Paste a model id ending in :free' : 'Loading free models…'} className={field} />
          )}
          <span className="text-xs font-normal text-muted-foreground">
            {modelsError
              ? `Could not load the list (${modelsError}). Paste a model id instead.`
              : 'Live list of free text models on OpenRouter. "Free Models Router" picks a working one for you, so it keeps answering when a free model is removed.'}
          </span>
        </div>

        <label className="grid gap-1.5 text-sm font-medium">
          Extra instructions (optional)
          <textarea value={extraPrompt} onChange={(e) => setExtraPrompt(e.target.value)} rows={4} maxLength={2000} className={field} placeholder="e.g. Mention that Dewa is open to new roles." />
        </label>

        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label="Answer with AI"
            onClick={() => setEnabled((v) => !v)}
            className={cn('relative h-7 w-12 rounded-full transition-colors', enabled ? 'bg-[#14161c]' : 'bg-black/15')}
          >
            <span className={cn('absolute top-1 size-5 rounded-full bg-white transition-all', enabled ? 'left-6' : 'left-1')} />
          </button>
          <span className="text-sm">Answer with AI</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy} className="rounded-xl bg-[#14161c] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
            {busy ? 'Saving…' : 'Save'}
          </button>
          <button type="button" onClick={tryIt} className="rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 ring-black/10 hover:bg-black/5">
            Try a question
          </button>
          {note && <span className={cn('text-sm', note.kind === 'ok' ? 'text-green-700' : 'text-red-700')}>{note.text}</span>}
        </div>
        {trial && <p className="rounded-xl bg-black/[0.04] p-4 text-sm leading-relaxed">{trial}</p>}
      </form>
    </div>
  );
};
