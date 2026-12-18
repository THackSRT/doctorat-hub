import { Link } from 'react-router-dom';
import { diffDays, formatDate, formatRelativeDays } from '@/core/date';
import { Card, PageHeader, ProgressBar, StatTile } from '@/core/ui/components';
import { currentContractMonth, lateTasks, nextDeliverable, upcomingTasks } from '../domain';
import { useSchedule } from '../useSchedule';
import { Timeline } from '../components/Timeline';
import { TaskList } from '../components/TaskRow';
import '../plan.css';

export default function DashboardPage() {
  const s = useSchedule();
  const next = nextDeliverable(s);
  const late = lateTasks(s);
  const month = currentContractMonth(s);
  const untilStart = diffDays(s.today, s.start);
  let soon = upcomingTasks(s, 30);
  const soonTitle = soon.length ? 'Dans les 30 prochains jours' : 'Prochaines tâches';
  if (!soon.length) soon = s.tasks.filter((t) => !t.done && t.status !== 'late').slice(0, 5);

  return (
    <div className="stack">
      <PageHeader
        title="Tableau de bord"
        lead={`Contrat du ${formatDate(s.start)} au ${formatDate(s.end)} · ${s.durationMonths} mois`}
      />

      <div className="stats">
        <StatTile
          label="Avancement"
          value={`${Math.round(s.progress * 100)} %`}
          hint={`${s.doneCount} tâches sur ${s.total}`}
        />
        <StatTile
          label="Mois du contrat"
          value={month ? `M${month}` : untilStart > 0 ? `J−${untilStart}` : 'Terminé'}
          hint={month ? `sur ${s.durationMonths}` : untilStart > 0 ? 'avant le démarrage' : undefined}
        />
        <StatTile
          label="Prochain livrable"
          value={next ? next.def.code : '—'}
          hint={next ? `${next.def.short} · ${formatRelativeDays(diffDays(s.today, next.due))}` : 'Tous terminés'}
        />
        <StatTile
          label="En retard"
          value={late.length}
          hint={late.length ? 'tâches à rattraper' : 'rien en retard'}
        />
      </div>

      <Card title="Frise des livrables" actions={<Link to="livrables" className="small">Voir le détail</Link>}>
        <ProgressBar value={s.progress} label="Avancement global" />
        <div style={{ height: 12 }} />
        <Timeline schedule={s} />
      </Card>

      <div className="grid-2">
        {late.length > 0 && (
          <Card title={`En retard (${late.length})`}>
            <TaskList tasks={late} today={s.today} showCode empty="Rien en retard." />
          </Card>
        )}
        <Card title={soonTitle}>
          <TaskList tasks={soon} today={s.today} showCode empty="Aucune tâche à venir." />
        </Card>
      </div>
    </div>
  );
}
