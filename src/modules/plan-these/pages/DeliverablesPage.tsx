import { useState, type FormEvent } from 'react';
import { diffDays, formatDateShort, formatRelativeDays, isValidISODate, toISODate } from '@/core/date';
import { PageHeader, ProgressBar, Segmented, StatusChip } from '@/core/ui/components';
import { Icon } from '@/core/ui/Icon';
import { toast } from '@/core/ui/toast';
import type { ScheduledDeliverable, ScheduledTask } from '../domain';
import { usePlan } from '../store';
import { useSchedule } from '../useSchedule';
import { TaskList } from '../components/TaskRow';
import { deliverableChip } from '../components/status';
import '../plan.css';

type Filter = 'all' | 'open' | 'late' | 'done';

const FILTERS: Record<Filter, (t: ScheduledTask) => boolean> = {
  all: () => true,
  open: (t) => !t.done,
  late: (t) => t.status === 'late',
  done: (t) => t.done,
};

export default function DeliverablesPage() {
  const s = useSchedule();
  const [filter, setFilter] = useState<Filter>('open');
  const [open, setOpen] = useState<Set<string>>(() => {
    const active = s.deliverables.find((d) => d.status === 'active' || d.status === 'late');
    return new Set([active?.def.id ?? s.deliverables[0]?.def.id ?? '']);
  });

  const toggleOpen = (id: string, isOpen: boolean) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (isOpen) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <div className="stack">
      <PageHeader title="Livrables" lead="Chaque livrable du contrat, découpé en tâches datées. Cochez au fur et à mesure." />

      <div className="pt-toolbar">
        <Segmented<Filter>
          label="Filtrer les tâches"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'open', label: 'À faire' },
            { value: 'late', label: 'En retard' },
            { value: 'done', label: 'Faites' },
            { value: 'all', label: 'Toutes' },
          ]}
        />
        <div className="row">
          <button type="button" className="btn btn--ghost" onClick={() => setOpen(new Set(s.deliverables.map((d) => d.def.id)))}>
            Tout déplier
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setOpen(new Set())}>
            Tout replier
          </button>
        </div>
      </div>

      <div>
        {s.deliverables.map((d) => (
          <DeliverableBlock
            key={d.def.id}
            d={d}
            today={s.today}
            tasks={d.tasks.filter(FILTERS[filter])}
            filter={filter}
            open={open.has(d.def.id)}
            onToggle={(v) => toggleOpen(d.def.id, v)}
          />
        ))}
      </div>
    </div>
  );
}

function DeliverableBlock({ d, today, tasks, filter, open, onToggle }: {
  d: ScheduledDeliverable;
  today: Date;
  tasks: ScheduledTask[];
  filter: Filter;
  open: boolean;
  onToggle: (open: boolean) => void;
}) {
  const chip = deliverableChip[d.status];
  const days = diffDays(today, d.due);
  return (
    <details className="pt-deliv" open={open} onToggle={(e) => onToggle(e.currentTarget.open)}>
      <summary>
        <span className="pt-deliv__title">
          <span className="pt-code">{d.def.code}</span>
          {d.def.title}
        </span>
        <Icon name="chevronDown" className="pt-deliv__chevron" />
        <span className="pt-deliv__meta">
          <StatusChip status={chip.kind} label={chip.label} />
          <span className="tabular">
            Échéance {formatDateShort(d.due)}
            {d.status !== 'done' && ` · ${formatRelativeDays(days)}`}
          </span>
          <span className="tabular">
            {d.doneCount}/{d.total} tâches
          </span>
        </span>
        <span className="pt-deliv__bar">
          <ProgressBar value={d.progress} label={`Avancement ${d.def.code}`} />
        </span>
      </summary>
      <div className="pt-deliv__body">
        <p className="pt-deliv__summary">{d.def.summary}</p>
        <TaskList
          tasks={tasks}
          today={today}
          empty={filter === 'open' ? 'Toutes les tâches de ce livrable sont faites.' : 'Aucune tâche pour ce filtre.'}
        />
        <AddTaskForm deliverableId={d.def.id} defaultDue={d.due} />
      </div>
    </details>
  );
}

function AddTaskForm({ deliverableId, defaultDue }: { deliverableId: string; defaultDue: Date }) {
  const addCustom = usePlan((s) => s.addCustom);
  const [text, setText] = useState('');
  const [due, setDue] = useState(() => toISODate(defaultDue));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !isValidISODate(due)) return;
    addCustom(deliverableId, text, due);
    setText('');
    toast('Tâche ajoutée');
  };

  return (
    <form className="pt-addform" onSubmit={submit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ajouter une tâche…"
        aria-label="Nouvelle tâche"
      />
      <input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Échéance" required />
      <button type="submit" className="btn" disabled={!text.trim()}>
        <Icon name="plus" size={16} /> Ajouter
      </button>
    </form>
  );
}
