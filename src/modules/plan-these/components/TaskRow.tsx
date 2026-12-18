import { useState } from 'react';
import { diffDays, formatDateShort, formatRelativeDays } from '@/core/date';
import { StatusChip } from '@/core/ui/components';
import { Icon } from '@/core/ui/Icon';
import type { ScheduledTask } from '../domain';
import { usePlan } from '../store';
import { taskChip } from './status';

export function TaskRow({ task, today, showCode = false }: { task: ScheduledTask; today: Date; showCode?: boolean }) {
  const toggle = usePlan((s) => s.toggleTask);
  const note = usePlan((s) => s.notes[task.id] ?? '');
  const setNote = usePlan((s) => s.setNote);
  const removeCustom = usePlan((s) => s.removeCustom);
  const [editing, setEditing] = useState(false);
  const chip = taskChip[task.status];
  const inputId = `task-${task.id}`;

  return (
    <div className={`pt-task${task.done ? ' is-done' : ''}`}>
      <input id={inputId} type="checkbox" checked={task.done} onChange={() => toggle(task.id)} />
      <div className="pt-task__body">
        <label htmlFor={inputId} className="pt-task__text">
          {showCode && <span className="pt-code">{task.code}</span>}
          {task.text}
        </label>
        <div className="pt-task__meta">
          <span>
            {formatDateShort(task.due)}
            {!task.done && ` · ${formatRelativeDays(diffDays(today, task.due))}`}
          </span>
          {task.status !== 'todo' && <StatusChip status={chip.kind} label={chip.label} />}
          {task.custom && <span className="chip chip--todo">perso</span>}
          <button type="button" className="pt-link" onClick={() => setEditing((v) => !v)}>
            {note ? 'Note' : 'Ajouter une note'}
          </button>
          {task.custom && (
            <button
              type="button"
              className="pt-link pt-link--danger"
              onClick={() => confirm('Supprimer cette tâche ?') && removeCustom(task.id)}
            >
              Supprimer
            </button>
          )}
        </div>
        {task.tip && (
          <div className="pt-task__tip">
            <Icon name="info" size={14} />
            <span>{task.tip}</span>
          </div>
        )}
        {(editing || note) && (
          <textarea
            className="pt-task__note"
            aria-label={`Note pour : ${task.text}`}
            placeholder="Note, lien, décision…"
            value={note}
            onChange={(e) => setNote(task.id, e.target.value)}
          />
        )}
      </div>
    </div>
  );
}

export function TaskList({ tasks, today, showCode = false, empty }: {
  tasks: ScheduledTask[];
  today: Date;
  showCode?: boolean;
  empty: string;
}) {
  if (!tasks.length) return <p className="empty">{empty}</p>;
  return (
    <ul className="list">
      {tasks.map((t) => (
        <li key={t.id}>
          <TaskRow task={t} today={today} showCode={showCode} />
        </li>
      ))}
    </ul>
  );
}
