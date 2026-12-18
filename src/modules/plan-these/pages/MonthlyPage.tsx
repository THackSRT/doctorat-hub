import { formatMonthLong } from '@/core/date';
import { Card, PageHeader, StatTile } from '@/core/ui/components';
import { currentContractMonth, monthStartDate } from '../domain';
import { usePlan, type MonthlyField } from '../store';
import { useSchedule } from '../useSchedule';
import '../plan.css';

const FIELDS: { key: MonthlyField; label: string; short: string }[] = [
  { key: 'meeting', label: 'Réunion de suivi tenue', short: 'Réunion' },
  { key: 'report', label: 'Compte rendu envoyé', short: 'CR' },
  { key: 'invoice', label: 'Facture du mois envoyée', short: 'Facture' },
];

export default function MonthlyPage() {
  const s = useSchedule();
  const monthly = usePlan((st) => st.monthly);
  const toggle = usePlan((st) => st.toggleMonthly);
  const current = currentContractMonth(s);
  const months = Array.from({ length: s.durationMonths }, (_, i) => i + 1);
  const elapsed = current ?? (s.elapsedMonths > s.durationMonths ? s.durationMonths : 0);
  const count = (f: MonthlyField) => months.filter((n) => monthly[n]?.[f]).length;

  return (
    <div className="stack">
      <PageHeader
        title="Suivi mensuel"
        lead="Chaque mois : réunion de suivi avec les responsables scientifiques (art. 3.2), compte rendu, et facture pour le paiement du 25 (art. 5)."
      />
      <div className="stats">
        {FIELDS.map((f) => (
          <StatTile key={f.key} label={f.label} value={`${count(f.key)} / ${elapsed}`} hint="sur les mois écoulés" />
        ))}
      </div>
      <Card>
        <table className="pt-mtable">
          <thead>
            <tr>
              <th>Mois</th>
              <th>Période</th>
              {FIELDS.map((f) => (
                <th key={f.key} className="c" title={f.label}>
                  {f.short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {months.map((n) => (
              <tr key={n} className={n === current ? 'is-current' : undefined} aria-current={n === current ? 'date' : undefined}>
                <td className="num">M{n}</td>
                <td>{formatMonthLong(monthStartDate(s.start, n - 1))}</td>
                {FIELDS.map((f) => (
                  <td key={f.key} className="c">
                    <input
                      type="checkbox"
                      checked={!!monthly[n]?.[f.key]}
                      onChange={() => toggle(n, f.key)}
                      aria-label={`${f.label} – mois ${n}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
