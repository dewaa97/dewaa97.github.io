import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminState {
  isAdmin: boolean;
  token: string | null;
  setAdminSession: (token: string) => void;
  clearAdminSession: () => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      isAdmin: false,
      token: null,
      setAdminSession: (token) => set({ isAdmin: true, token }),
      clearAdminSession: () => set({ isAdmin: false, token: null }),
    }),
    {
      name: 'admin-storage',
    }
  )
);
