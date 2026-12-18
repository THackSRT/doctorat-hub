import { useState, type FocusEvent, type PointerEvent } from 'react';
import { formatDateShort, formatMonth } from '@/core/date';
import { monthStartDate, type Schedule, type ScheduledDeliverable } from '../domain';
import { deliverableChip } from './status';

const W = 920;
const LABEL_W = 210;
const PAD_R = 18;
const TOP = 50;
const ROW_H = 32;
const BAR_H = 12;

interface Tip {
  x: number;
  y: number;
  d: ScheduledDeliverable;
}

/**
 * Frise des livrables : une seule teinte (piste claire = période de travail,
 * plein = part des tâches faites). L'identité est portée par le libellé de ligne,
 * l'état par une icône + un mot ; l'infobulle donne le détail.
 */
export function Timeline({ schedule }: { schedule: Schedule }) {
  const [tip, setTip] = useState<Tip | null>(null);
  const D = schedule.durationMonths;
  const rows = schedule.deliverables;
  const H = TOP + rows.length * ROW_H + 8;
  const x = (m: number) => LABEL_W + (Math.max(0, Math.min(D, m)) / D) * (W - LABEL_W - PAD_R);

  const ticks: number[] = [];
  for (let m = 0; m <= D; m += 6) ticks.push(m);
  if (ticks[ticks.length - 1] !== D) ticks.push(D);

  const todayM = schedule.elapsedMonths;
  const showToday = todayM >= 0 && todayM <= D;

  const showAtPointer = (e: PointerEvent, d: ScheduledDeliverable) => setTip({ x: e.clientX, y: e.clientY, d });
  const showAtElement = (e: FocusEvent<SVGGElement>, d: ScheduledDeliverable) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ x: r.left + LABEL_W * (r.width / W), y: r.top + r.height, d });
  };

  return (
    <>
    <p className="pt-scroll-hint">Faites glisser la frise horizontalement →</p>
    <div className="pt-timeline-wrap">
      <svg
        className="pt-timeline"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Frise des livrables du contrat, avec la date du jour"
        onPointerLeave={() => setTip(null)}
      >
        <desc>
          {rows
            .map((d) => `${d.def.code} ${d.def.title} : échéance ${formatDateShort(d.due)}, ${d.doneCount} tâches faites sur ${d.total}.`)
            .join(' ')}
        </desc>

        {ticks.map((m) => (
          <g key={m}>
            <line className="grid" x1={x(m)} x2={x(m)} y1={TOP - 6} y2={H - 6} />
            <text className="tick-strong" x={x(m)} y={TOP - 22} textAnchor={m === D ? 'end' : m === 0 ? 'start' : 'middle'}>
              M+{m}
            </text>
            <text className="tick" x={x(m)} y={TOP - 9} textAnchor={m === D ? 'end' : m === 0 ? 'start' : 'middle'}>
              {formatMonth(monthStartDate(schedule.start, m))}
            </text>
          </g>
        ))}

        {rows.map((d, i) => {
          const y = TOP + i * ROW_H;
          const cy = y + ROW_H / 2;
          const x0 = x(d.windowStartM);
          const x1 = Math.max(x0 + 4, x(d.windowEndM));
          const fillW = (x1 - x0) * d.progress;
          const chip = deliverableChip[d.status];
          return (
            <g
              key={d.def.id}
              className="row"
              tabIndex={0}
              aria-label={`${d.def.code} ${d.def.title}, ${chip.label}, échéance ${formatDateShort(d.due)}, ${d.doneCount} sur ${d.total}`}
              onPointerMove={(e) => showAtPointer(e, d)}
              onPointerDown={(e) => showAtPointer(e, d)}
              onFocus={(e) => showAtElement(e, d)}
              onBlur={() => setTip(null)}
            >
              <rect className="row-hit" x={0} y={y} width={W} height={ROW_H} rx={6} />
              <text className="code" x={8} y={cy + 4}>{d.def.code}</text>
              <text className="name" x={46} y={cy + 4}>{d.def.short}</text>
              {(d.status === 'late' || d.status === 'done') && (
                <text className={`status ${d.status}`} x={LABEL_W - 10} y={cy + 4} textAnchor="end">
                  {d.status === 'late' ? '⚠ retard' : '✓ fait'}
                </text>
              )}
              <rect className="track" x={x0} y={cy - BAR_H / 2} width={x1 - x0} height={BAR_H} rx={4} />
              {fillW > 0 && (
                <rect className="fill" x={x0} y={cy - BAR_H / 2} width={Math.max(4, fillW)} height={BAR_H} rx={4} />
              )}
            </g>
          );
        })}

        {showToday && (
          <g pointerEvents="none">
            <line className="today" x1={x(todayM)} x2={x(todayM)} y1={TOP - 4} y2={H - 6} />
            <text
              className="today-label"
              x={x(todayM)}
              y={12}
              textAnchor={x(todayM) > W - 80 ? 'end' : x(todayM) < LABEL_W + 40 ? 'start' : 'middle'}
            >
              Aujourd'hui
            </text>
          </g>
        )}
      </svg>

      {tip && <TimelineTooltip tip={tip} />}
    </div>
    </>
  );
}

function TimelineTooltip({ tip }: { tip: Tip }) {
  const { d } = tip;
  const chip = deliverableChip[d.status];
  const left = Math.min(tip.x + 14, window.innerWidth - 296);
  const top = Math.min(tip.y + 14, window.innerHeight - 130);
  return (
    <div className="pt-tooltip" role="tooltip" style={{ left: Math.max(8, left), top }}>
      <strong>
        {d.def.code} · {d.def.title}
      </strong>
      <div>Échéance : {formatDateShort(d.due)}</div>
      <div>
        Tâches : {d.doneCount} / {d.total} ({Math.round(d.progress * 100)} %)
      </div>
      <div>État : {chip.label}</div>
    </div>
  );
}
