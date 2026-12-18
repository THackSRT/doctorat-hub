import { useEffect, useMemo, useState } from 'react';
import { startOfDay } from '@/core/date';
import { PLAN } from './data/plan';
import { buildSchedule, type Schedule } from './domain';
import { usePlan } from './store';

/** Date du jour, rafraîchie à minuit et au retour sur l'onglet (app restée ouverte). */
function useToday(): Date {
  const [today, setToday] = useState(() => startOfDay());
  useEffect(() => {
    const refresh = () => {
      const now = startOfDay();
      setToday((prev) => (prev.getTime() === now.getTime() ? prev : now));
    };
    const id = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return today;
}

export function useSchedule(): Schedule {
  const settings = usePlan((s) => s.settings);
  const done = usePlan((s) => s.done);
  const custom = usePlan((s) => s.custom);
  const today = useToday();
  return useMemo(
    () =>
      buildSchedule({
        startISO: settings.startISO,
        durationMonths: settings.durationMonths,
        done,
        custom,
        today,
        plan: PLAN,
      }),
    [settings.startISO, settings.durationMonths, done, custom, today],
  );
}
