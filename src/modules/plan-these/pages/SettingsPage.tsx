import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDate, isValidISODate, toISODate } from '@/core/date';
import { downloadFile } from '@/core/storage';
import { Card, PageHeader } from '@/core/ui/components';
import { Icon } from '@/core/ui/Icon';
import { toast } from '@/core/ui/toast';
import { buildIcs } from '../ics';
import { DEFAULT_SETTINGS, usePlan } from '../store';
import { useSchedule } from '../useSchedule';
import '../plan.css';

export default function SettingsPage() {
  const settings = usePlan((s) => s.settings);
  const updateSettings = usePlan((s) => s.updateSettings);
  const reset = usePlan((s) => s.reset);
  const schedule = useSchedule();
  const [start, setStart] = useState(settings.startISO);
  const [duration, setDuration] = useState(String(settings.durationMonths));

  const durationN = Number(duration);
  const valid = isValidISODate(start) && Number.isInteger(durationN) && durationN >= 6 && durationN <= 96;
  const dirty = start !== settings.startISO || durationN !== settings.durationMonths;

  return (
    <div className="stack">
      <PageHeader title="Réglages du plan" />

      <Card title="Contrat">
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid) return;
            updateSettings({ startISO: start, durationMonths: durationN });
            toast('Dates recalculées');
          }}
        >
          <div className="grid-2">
            <label className="field">
              <span>Date de prise d'effet</span>
              <input type="date" value={start} onChange={(e) => setStart(e.target.value)} required />
            </label>
            <label className="field">
              <span>Durée (mois)</span>
              <input
                type="number"
                min={6}
                max={96}
                step={1}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
              />
            </label>
          </div>
          <p className="muted small" style={{ margin: 0 }}>
            Toutes les échéances sont recalculées à partir de ces deux valeurs. Fin actuelle du contrat :{' '}
            {formatDate(schedule.end)}.
          </p>
          <div className="row">
            <button type="submit" className="btn" disabled={!valid || !dirty}>
              Enregistrer
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setStart(DEFAULT_SETTINGS.startISO);
                setDuration(String(DEFAULT_SETTINGS.durationMonths));
              }}
            >
              Valeurs par défaut (1er janv. 2027, 36 mois)
            </button>
          </div>
        </form>
      </Card>

      <Card title="Agenda">
        <p className="muted small" style={{ marginTop: 0 }}>
          Exportez les échéances des livrables et des tâches non faites dans votre agenda (Google Agenda, Outlook,
          Apple Calendrier). Réexportez après des changements.
        </p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            downloadFile(`plan-these-${toISODate(new Date())}.ics`, buildIcs(schedule), 'text/calendar');
            toast('Fichier agenda téléchargé');
          }}
        >
          <Icon name="calendar" size={16} /> Exporter vers l'agenda (.ics)
        </button>
      </Card>

      <Card title="Données">
        <p className="muted small" style={{ marginTop: 0 }}>
          La sauvegarde et la restauration de toutes vos données se font dans les{' '}
          <Link to="/reglages">réglages du hub</Link>.
        </p>
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => {
            if (!confirm('Réinitialiser le plan ? Les tâches cochées, notes, tâches ajoutées et le suivi mensuel seront effacés.')) return;
            reset();
            setStart(DEFAULT_SETTINGS.startISO);
            setDuration(String(DEFAULT_SETTINGS.durationMonths));
            toast('Plan réinitialisé');
          }}
        >
          <Icon name="trash" size={16} /> Réinitialiser le plan
        </button>
      </Card>
    </div>
  );
}
