import { useEffect } from 'react';
import { create } from 'zustand';

interface ToastState {
  message: string | null;
  id: number;
  show: (message: string) => void;
  clear: () => void;
}

/** Notifications éphémères, utilisables depuis n'importe quel module. */
export const useToast = create<ToastState>((set) => ({
  message: null,
  id: 0,
  show: (message) => set((s) => ({ message, id: s.id + 1 })),
  clear: () => set({ message: null }),
}));

export const toast = (message: string) => useToast.getState().show(message);

export function Toaster() {
  const { message, id, clear } = useToast();
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(clear, 2800);
    return () => clearTimeout(t);
  }, [message, id, clear]);
  if (!message) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      {message}
    </div>
  );
}
