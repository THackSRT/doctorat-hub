/**
 * Logique métier du plan de thèse — fonctions pures, sans React ni stockage,
 * pour être testées isolément (voir domain.test.ts).
 */
import { AVG_MONTH_DAYS, addDays, addMonths, diffDays, parseISODate, toISODate } from '@/core/date';

/** Mois relatif au début du contrat, ou à sa fin (« E » = fin, « E-3 » = 3 mois avant la fin). */
export type MonthRef = number | 'E' | `E-${number}`;

export interface PlanTask {
  id: string;
  m: MonthRef;
  t: string;
  tip?: string;
}

export interface Deliverable {
  id: string;
  code: string;
  short: string;
  title: string;
  window: [MonthRef, MonthRef];
  due: MonthRef;
  summary: string;
  tasks: PlanTask[];
}

export interface CustomTask {
  id: string;
  deliverableId: string;
  text: string;
  dueISO: string;
}

export type TaskStatus = 'done' | 'late' | 'soon' | 'todo';
export type DeliverableStatus = 'done' | 'late' | 'active' | 'todo';

export interface ScheduledTask {
  id: string;
  deliverableId: string;
  code: string;
  text: string;
  tip?: string;
  due: Date;
  dueISO: string;
  custom: boolean;
  done: boolean;
  doneAt?: string;
  status: TaskStatus;
}

export interface ScheduledDeliverable {
  def: Deliverable;
  windowStartM: number;
  windowEndM: number;
  start: Date;
  due: Date;
  tasks: ScheduledTask[];
  doneCount: number;
  total: number;
  progress: number;
  status: DeliverableStatus;
}

export interface Schedule {
  start: Date;
  end: Date;
  durationMonths: number;
  today: Date;
  /** Mois écoulés depuis le début (peut être négatif avant le démarrage). */
  elapsedMonths: number;
  deliverables: ScheduledDeliverable[];
  /** Toutes les tâches, triées par échéance. */
  tasks: ScheduledTask[];
  doneCount: number;
  total: number;
  progress: number;
}

export interface ScheduleInput {
  startISO: string;
  durationMonths: number;
  done: Record<string, string>;
  custom: CustomTask[];
  today: Date;
  plan: Deliverable[];
}

export const SOON_DAYS = 14;

export function resolveMonth(ref: MonthRef, durationMonths: number): number {
  if (typeof ref === 'number') return ref;
  if (ref === 'E') return durationMonths;
  const n = Number(ref.slice(2));
  if (Number.isNaN(n)) throw new Error(`Référence de mois invalide : ${ref}`);
  return durationMonths - n;
}

/** Date d'échéance « fin du mois m » : m = 6 depuis le 1er janv. 2027 → 30 juin 2027. */
export function monthEndDate(start: Date, m: number): Date {
  const whole = Math.floor(m);
  const frac = m - whole;
  return addDays(addMonths(start, whole), Math.round(frac * 30) - 1);
}

/** Premier jour du mois m (m = 0 → date de début). */
export function monthStartDate(start: Date, m: number): Date {
  const whole = Math.floor(m);
  return addDays(addMonths(start, whole), Math.round((m - whole) * 30));
}

export function taskStatus(due: Date, done: boolean, today: Date): TaskStatus {
  if (done) return 'done';
  const days = diffDays(today, due);
  if (days < 0) return 'late';
  if (days <= SOON_DAYS) return 'soon';
  return 'todo';
}

export function deliverableStatus(
  allDone: boolean,
  start: Date,
  due: Date,
  today: Date,
): DeliverableStatus {
  if (allDone) return 'done';
  if (diffDays(today, due) < 0) return 'late';
  if (diffDays(start, today) >= 0) return 'active';
  return 'todo';
}

export function buildSchedule(input: ScheduleInput): Schedule {
  const { startISO, durationMonths, done, custom, today, plan } = input;
  const start = parseISODate(startISO);
  const end = monthEndDate(start, durationMonths);

  const deliverables = plan.map((def): ScheduledDeliverable => {
    const windowStartM = resolveMonth(def.window[0], durationMonths);
    const windowEndM = resolveMonth(def.window[1], durationMonths);
    const dueDate = monthEndDate(start, resolveMonth(def.due, durationMonths));

    const planned: ScheduledTask[] = def.tasks.map((t) => {
      const due = monthEndDate(start, resolveMonth(t.m, durationMonths));
      const isDone = done[t.id] !== undefined;
      return {
        id: t.id,
        deliverableId: def.id,
        code: def.code,
        text: t.t,
        tip: t.tip,
        due,
        dueISO: toISODate(due),
        custom: false,
        done: isDone,
        doneAt: done[t.id],
        status: taskStatus(due, isDone, today),
      };
    });

    const extra: ScheduledTask[] = custom
      .filter((c) => c.deliverableId === def.id)
      .map((c) => {
        const due = parseISODate(c.dueISO);
        const isDone = done[c.id] !== undefined;
        return {
          id: c.id,
          deliverableId: def.id,
          code: def.code,
          text: c.text,
          due,
          dueISO: c.dueISO,
          custom: true,
          done: isDone,
          doneAt: done[c.id],
          status: taskStatus(due, isDone, today),
        };
      });

    const tasks = [...planned, ...extra].sort((a, b) => a.due.getTime() - b.due.getTime());
    const doneCount = tasks.filter((t) => t.done).length;
    const total = tasks.length;
    const winStart = monthStartDate(start, windowStartM);
    return {
      def,
      windowStartM,
      windowEndM,
      start: winStart,
      due: dueDate,
      tasks,
      doneCount,
      total,
      progress: total ? doneCount / total : 0,
      status: deliverableStatus(total > 0 && doneCount === total, winStart, dueDate, today),
    };
  });

  const tasks = deliverables.flatMap((d) => d.tasks).sort((a, b) => a.due.getTime() - b.due.getTime());
  const doneCount = tasks.filter((t) => t.done).length;

  return {
    start,
    end,
    durationMonths,
    today,
    elapsedMonths: diffDays(start, today) / AVG_MONTH_DAYS,
    deliverables,
    tasks,
    doneCount,
    total: tasks.length,
    progress: tasks.length ? doneCount / tasks.length : 0,
  };
}

/** Tâches non faites dont l'échéance tombe dans les `days` prochains jours. */
export function upcomingTasks(s: Schedule, days: number): ScheduledTask[] {
  return s.tasks.filter((t) => {
    if (t.done) return false;
    const d = diffDays(s.today, t.due);
    return d >= 0 && d <= days;
  });
}

export function lateTasks(s: Schedule): ScheduledTask[] {
  return s.tasks.filter((t) => t.status === 'late');
}

/** Prochain livrable non terminé (par date d'échéance). */
export function nextDeliverable(s: Schedule): ScheduledDeliverable | undefined {
  return [...s.deliverables]
    .filter((d) => d.status !== 'done' && d.def.id !== 'D')
    .sort((a, b) => a.due.getTime() - b.due.getTime())
    .find((d) => diffDays(s.today, d.due) >= 0);
}

/** Mois du contrat en cours (1 à durée), ou null hors période. */
export function currentContractMonth(s: Schedule): number | null {
  if (diffDays(s.start, s.today) < 0 || diffDays(s.today, s.end) < 0) return null;
  for (let n = 1; n <= s.durationMonths; n++) {
    if (diffDays(s.today, monthEndDate(s.start, n)) >= 0) return n;
  }
  return null;
}
