import { describe, expect, it } from 'vitest';
import { parseISODate, toISODate } from '@/core/date';
import {
  buildSchedule,
  currentContractMonth,
  monthEndDate,
  nextDeliverable,
  resolveMonth,
  taskStatus,
  type Deliverable,
} from './domain';
import { PLAN } from './data/plan';
import { buildIcs, foldLine } from './ics';

const start = parseISODate('2027-01-01');

describe('resolveMonth', () => {
  it('résout les références relatives à la fin', () => {
    expect(resolveMonth(6, 36)).toBe(6);
    expect(resolveMonth('E', 36)).toBe(36);
    expect(resolveMonth('E-3', 36)).toBe(33);
  });
});

describe('monthEndDate', () => {
  it('donne la fin du mois m', () => {
    expect(toISODate(monthEndDate(start, 0))).toBe('2026-12-31');
    expect(toISODate(monthEndDate(start, 6))).toBe('2027-06-30');
    expect(toISODate(monthEndDate(start, 4.5))).toBe('2027-05-15');
    expect(toISODate(monthEndDate(start, 36))).toBe('2029-12-31');
    expect(toISODate(monthEndDate(start, 33))).toBe('2029-09-30');
  });
  it('gère un début en fin de mois', () => {
    expect(toISODate(monthEndDate(parseISODate('2027-01-31'), 1))).toBe('2027-02-27');
  });
});

describe('taskStatus', () => {
  const today = parseISODate('2027-03-10');
  it('classe les tâches', () => {
    expect(taskStatus(parseISODate('2027-03-01'), false, today)).toBe('late');
    expect(taskStatus(parseISODate('2027-03-01'), true, today)).toBe('done');
    expect(taskStatus(parseISODate('2027-03-20'), false, today)).toBe('soon');
    expect(taskStatus(parseISODate('2027-06-30'), false, today)).toBe('todo');
  });
});

describe('buildSchedule', () => {
  const plan: Deliverable[] = [
    {
      id: 'L1', code: 'L1', short: 'Revue', title: 'Revue', window: [0, 6], due: 6, summary: '',
      tasks: [
        { id: 'a', m: 2, t: 'A' },
        { id: 'b', m: 6, t: 'B' },
      ],
    },
    {
      id: 'L7', code: 'L7', short: 'Final', title: 'Final', window: ['E-3', 'E'], due: 'E', summary: '',
      tasks: [{ id: 'c', m: 'E', t: 'C' }],
    },
  ];

  it('calcule échéances, avancement et statuts', () => {
    const s = buildSchedule({
      startISO: '2027-01-01',
      durationMonths: 36,
      done: { a: '2027-02-15' },
      custom: [{ id: 'x', deliverableId: 'L1', text: 'Perso', dueISO: '2027-04-01' }],
      today: parseISODate('2027-05-01'),
      plan,
    });
    expect(toISODate(s.end)).toBe('2029-12-31');
    const l1 = s.deliverables[0];
    expect(toISODate(l1.due)).toBe('2027-06-30');
    expect(l1.total).toBe(3);
    expect(l1.doneCount).toBe(1);
    expect(l1.status).toBe('active');
    expect(l1.tasks.find((t) => t.id === 'x')?.status).toBe('late');
    expect(toISODate(s.deliverables[1].due)).toBe('2029-12-31');
    expect(nextDeliverable(s)?.def.id).toBe('L1');
    expect(currentContractMonth(s)).toBe(5);
  });

  it('suit la durée du contrat pour les références « E »', () => {
    const s = buildSchedule({ startISO: '2027-01-01', durationMonths: 48, done: {}, custom: [], today: start, plan });
    expect(toISODate(s.deliverables[1].due)).toBe('2030-12-31');
  });

  it('le plan réel a des identifiants de tâche uniques', () => {
    const ids = PLAN.flatMap((d) => d.tasks.map((t) => t.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('le plan réel respecte la séquence du contrat (36 mois)', () => {
    const s = buildSchedule({ startISO: '2027-01-01', durationMonths: 36, done: {}, custom: [], today: start, plan: PLAN });
    const due = Object.fromEntries(s.deliverables.map((d) => [d.def.id, toISODate(d.due)]));
    expect(due).toMatchObject({
      L1: '2027-06-30',
      L2: '2027-12-31',
      L3: '2028-06-30',
      L4: '2028-12-31',
      L5: '2029-06-30',
      L6: '2029-09-30',
      L7: '2029-12-31',
    });
    // Aucune tâche ne dépasse l'échéance de son livrable.
    for (const d of s.deliverables) {
      for (const t of d.tasks) expect(t.due.getTime()).toBeLessThanOrEqual(d.due.getTime());
    }
  });
});

describe('ics', () => {
  it('replie les lignes longues à 75 octets', () => {
    const folded = foldLine(`SUMMARY:${'é'.repeat(60)}`);
    for (const part of folded.split('\r\n')) expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
  });
  it('produit un calendrier valide', () => {
    const s = buildSchedule({ startISO: '2027-01-01', durationMonths: 36, done: {}, custom: [], today: start, plan: PLAN });
    const ics = buildIcs(s, new Date('2026-12-18T10:00:00Z'));
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
    expect(ics).toContain('DTSTART;VALUE=DATE:20270630');
    expect(ics).toContain('DTSTAMP:20261218T100000Z');
  });
});
