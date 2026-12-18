/** Export des échéances au format iCalendar (.ics), importable dans Google Agenda, Outlook, Apple Calendrier. */
import { addDays } from '@/core/date';
import type { Schedule } from './domain';

const CRLF = '\r\n';

export function escapeText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Replie les lignes à 75 octets (RFC 5545 §3.1). */
export function foldLine(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let limit = 75;
  for (const ch of line) {
    if (enc.encode(current + ch).length > limit) {
      parts.push(current);
      current = ch;
      limit = 74; // les lignes de continuation commencent par une espace
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts.join(`${CRLF} `);
}

const ymd = (d: Date) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

function stamp(now: Date): string {
  return now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function event(uid: string, date: Date, summary: string, description: string | undefined, now: Date): string[] {
  const lines = [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART;VALUE=DATE:${ymd(date)}`,
    `DTEND;VALUE=DATE:${ymd(addDays(date, 1))}`,
    `SUMMARY:${escapeText(summary)}`,
  ];
  if (description) lines.push(`DESCRIPTION:${escapeText(description)}`);
  lines.push('END:VEVENT');
  return lines;
}

/** Une entrée par échéance de livrable et par tâche non terminée. */
export function buildIcs(schedule: Schedule, now: Date = new Date()): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Doctorat Hub//Plan de these//FR',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Plan de thèse',
  ];
  for (const d of schedule.deliverables) {
    if (d.def.id !== 'D') {
      lines.push(...event(`deliv-${d.def.id}@doctorat-hub`, d.due, `Échéance ${d.def.code} – ${d.def.title}`, d.def.summary, now));
    }
    for (const t of d.tasks) {
      if (t.done) continue;
      lines.push(...event(`task-${t.id}@doctorat-hub`, t.due, `[${t.code}] ${t.text}`, t.tip, now));
    }
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join(CRLF) + CRLF;
}
