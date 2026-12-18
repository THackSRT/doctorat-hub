import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export function Card({ title, actions, children, className }: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card${className ? ` ${className}` : ''}`}>
      {(title || actions) && (
        <div className="card__head">
          {title && <h2 className="card__title">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatTile({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="stat">
      <div className="stat__label">{label}</div>
      <div className="stat__value">{value}</div>
      {hint && <div className="stat__hint">{hint}</div>}
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

export type StatusKind = 'done' | 'late' | 'active' | 'soon' | 'todo';

const STATUS: Record<StatusKind, { icon: IconName; label: string }> = {
  done: { icon: 'check', label: 'Terminé' },
  late: { icon: 'alert', label: 'En retard' },
  active: { icon: 'dot', label: 'En cours' },
  soon: { icon: 'clock', label: 'Bientôt' },
  todo: { icon: 'circle', label: 'À venir' },
};

/** Statut toujours affiché avec icône + libellé (jamais la couleur seule). */
export function StatusChip({ status, label }: { status: StatusKind; label?: string }) {
  const s = STATUS[status];
  return (
    <span className={`chip chip--${status}`}>
      <Icon name={s.icon} size={12} />
      {label ?? s.label}
    </span>
  );
}

export function PageHeader({ title, lead, actions }: { title: string; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <h1 className="page-title">{title}</h1>
        {lead && <p className="page-lead">{lead}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
