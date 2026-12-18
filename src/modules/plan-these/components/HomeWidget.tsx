import { diffDays, formatRelativeDays } from '@/core/date';
import { ProgressBar, StatusChip } from '@/core/ui/components';
import { lateTasks, nextDeliverable } from '../domain';
import { useSchedule } from '../useSchedule';
import '../plan.css';

/** Résumé affiché sur la tuile du module, dans l'accueil du hub. */
export default function HomeWidget() {
  const s = useSchedule();
  const next = nextDeliverable(s);
  const late = lateTasks(s).length;
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row small" style={{ justifyContent: 'space-between' }}>
        <span>
          <strong>{Math.round(s.progress * 100)} %</strong> <span className="muted">· {s.doneCount}/{s.total} tâches</span>
        </span>
        {late > 0 && <StatusChip status="late" label={`${late} en retard`} />}
      </div>
      <ProgressBar value={s.progress} label="Avancement du plan de thèse" />
      {next && (
        <div className="small muted">
          Prochain livrable : <strong style={{ color: 'var(--ink)' }}>{next.def.code}</strong> {next.def.short},{' '}
          {formatRelativeDays(diffDays(s.today, next.due))}
        </div>
      )}
    </div>
  );
}
