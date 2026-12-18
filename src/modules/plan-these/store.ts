import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storageKey } from '@/core/storage';
import { toISODate } from '@/core/date';
import type { CustomTask } from './domain';

export const MODULE_ID = 'plan-these';

export interface MonthlyEntry {
  meeting?: boolean;
  report?: boolean;
  invoice?: boolean;
}
export type MonthlyField = keyof MonthlyEntry;

export interface PlanSettings {
  /** Date de prise d'effet du contrat (AAAA-MM-JJ). */
  startISO: string;
  durationMonths: number;
}

interface PlanState {
  settings: PlanSettings;
  /** id de tâche → date ISO à laquelle elle a été cochée. */
  done: Record<string, string>;
  notes: Record<string, string>;
  custom: CustomTask[];
  monthly: Record<number, MonthlyEntry>;

  toggleTask: (id: string) => void;
  setNote: (id: string, note: string) => void;
  addCustom: (deliverableId: string, text: string, dueISO: string) => void;
  removeCustom: (id: string) => void;
  toggleMonthly: (month: number, field: MonthlyField) => void;
  updateSettings: (patch: Partial<PlanSettings>) => void;
  reset: () => void;
}

export const DEFAULT_SETTINGS: PlanSettings = { startISO: '2027-01-01', durationMonths: 36 };

const initial = () => ({
  settings: { ...DEFAULT_SETTINGS },
  done: {} as Record<string, string>,
  notes: {} as Record<string, string>,
  custom: [] as CustomTask[],
  monthly: {} as Record<number, MonthlyEntry>,
});

const newId = () =>
  `c-${typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Date.now().toString(36)}`;

/**
 * État du module, persisté sous `dhub:plan-these`.
 * Toute évolution du format incrémente `version` et ajoute une étape dans `migrate`.
 */
export const usePlan = create<PlanState>()(
  persist(
    (set) => ({
      ...initial(),
      toggleTask: (id) =>
        set((s) => {
          const done = { ...s.done };
          if (done[id]) delete done[id];
          else done[id] = toISODate(new Date());
          return { done };
        }),
      setNote: (id, note) =>
        set((s) => {
          const notes = { ...s.notes };
          if (note.trim()) notes[id] = note;
          else delete notes[id];
          return { notes };
        }),
      addCustom: (deliverableId, text, dueISO) =>
        set((s) => ({ custom: [...s.custom, { id: newId(), deliverableId, text: text.trim(), dueISO }] })),
      removeCustom: (id) =>
        set((s) => {
          const done = { ...s.done };
          const notes = { ...s.notes };
          delete done[id];
          delete notes[id];
          return { custom: s.custom.filter((c) => c.id !== id), done, notes };
        }),
      toggleMonthly: (month, field) =>
        set((s) => ({
          monthly: { ...s.monthly, [month]: { ...s.monthly[month], [field]: !s.monthly[month]?.[field] } },
        })),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      reset: () => set(initial()),
    }),
    {
      name: storageKey(MODULE_ID),
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ settings, done, notes, custom, monthly }) => ({ settings, done, notes, custom, monthly }),
      migrate: (persisted) => persisted as PlanState,
    },
  ),
);
