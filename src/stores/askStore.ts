import { create } from 'zustand';
import portfolioData from '@/data/portfolio-projects.json';
import type { Project } from '@/lib/portfolio';
import { localAnswer, mentionedProjects } from '@/lib/ask';
import { askAi } from '@/lib/askApi';
import { useWindowStore } from '@/stores/windowStore';

export type AskMessage = { role: 'user' | 'assistant'; content: string; projectIds?: string[]; local?: boolean };

const projects = portfolioData.projects as Project[];

interface AskState {
  messages: AskMessage[];
  pending: boolean;
  /** Spatial dock: whether the answer panel is shown. Opening a project hides it so the window is not covered. */
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  focus: { id: string; at: number } | null;
  ask: (question: string) => Promise<void>;
  reset: () => void;
  openProject: (id: string) => void;
}

export const useAskStore = create<AskState>((set, get) => ({
  messages: [],
  pending: false,
  panelOpen: false,
  setPanelOpen: (panelOpen) => set({ panelOpen }),
  focus: null,
  ask: async (question) => {
    const q = question.trim();
    if (!q || get().pending) return;
    const history = [...get().messages, { role: 'user' as const, content: q }];
    set({ messages: history, pending: true, panelOpen: true });
    // A keyword-search answer is only "These projects match:" on its own; add the titles so a follow-up has context.
    const reply = await askAi(
      history.map(({ role, content, local, projectIds }) => ({
        role,
        content: local && projectIds?.length ? `${content} ${projectIds.map((id) => projectById(id)?.title).join(', ')}` : content,
      }))
    );
    const msg: AskMessage =
      'answer' in reply
        ? { role: 'assistant', content: reply.answer, projectIds: mentionedProjects(reply.answer, projects) }
        : (() => {
            const a = localAnswer(q, projects);
            return { role: 'assistant', content: a.text, projectIds: a.projectIds, local: true };
          })();
    set({ messages: [...history, msg], pending: false });
  },
  reset: () => set({ messages: [] }),
  openProject: (id) => {
    set({ focus: { id, at: Date.now() }, panelOpen: false });
    useWindowStore.getState().openWindow('project-portfolio', 'Portfolio');
  },
}));

export const projectById = (id: string) => projects.find((p) => p.id === id);
