import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storageKey } from '@/core/storage';

export type ThemePref = 'auto' | 'light' | 'dark';

interface HubState {
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
}

/** Préférences globales du hub (partagées par toutes les applications). */
export const useHub = create<HubState>()(
  persist(
    (set) => ({
      theme: 'auto',
      setTheme: (theme) => set({ theme }),
    }),
    { name: storageKey('hub'), version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);
