import type { StatusKind } from '@/core/ui/components';
import type { DeliverableStatus, TaskStatus } from '../domain';

export const taskChip: Record<TaskStatus, { kind: StatusKind; label: string }> = {
  done: { kind: 'done', label: 'Fait' },
  late: { kind: 'late', label: 'En retard' },
  soon: { kind: 'soon', label: 'Bientôt' },
  todo: { kind: 'todo', label: 'À faire' },
};

export const deliverableChip: Record<DeliverableStatus, { kind: StatusKind; label: string }> = {
  done: { kind: 'done', label: 'Terminé' },
  late: { kind: 'late', label: 'En retard' },
  active: { kind: 'active', label: 'En cours' },
  todo: { kind: 'todo', label: 'À venir' },
};
