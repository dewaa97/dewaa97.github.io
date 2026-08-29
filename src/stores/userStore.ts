import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type VisitorType = 'recruiter' | 'general';

interface UserState {
  visitorType: VisitorType | null;
  setVisitorType: (type: VisitorType) => void;
  clearVisitorType: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      visitorType: null,
      setVisitorType: (type) => set({ visitorType: type }),
      clearVisitorType: () => set({ visitorType: null }),
    }),
    {
      name: 'user-storage',
    }
  )
);
