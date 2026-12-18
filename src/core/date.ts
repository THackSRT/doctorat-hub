/**
 * Utilitaires de dates « calendaires » (sans heure), en heure locale.
 * Les dates sont échangées sous forme ISO AAAA-MM-JJ.
 */
const DAY_MS = 86_400_000;
export const AVG_MONTH_DAYS = 365.25 / 12;

export function parseISODate(iso: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new Error(`Date invalide : « ${iso} » (format attendu AAAA-MM-JJ).`);
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function isValidISODate(iso: string): boolean {
  try {
    const d = parseISODate(iso);
    return toISODate(d) === iso;
  } catch {
    return false;
  }
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function startOfDay(d: Date = new Date()): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d: Date, days: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

/** Ajoute des mois en ramenant le jour au dernier jour du mois si besoin (31 janv. + 1 = 28/29 févr.). */
export function addMonths(d: Date, months: number): Date {
  const target = new Date(d.getFullYear(), d.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), lastDay));
}

/** Nombre de jours entiers de a à b (négatif si b est avant a). */
export function diffDays(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY_MS);
}

const fmtLong = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtShort = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtMonth = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: '2-digit' });
const fmtMonthLong = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });

export const formatDate = (d: Date): string => fmtLong.format(d);
export const formatDateShort = (d: Date): string => fmtShort.format(d);
export const formatMonth = (d: Date): string => fmtMonth.format(d);
export const formatMonthLong = (d: Date): string => fmtMonthLong.format(d);

/** « dans 3 jours », « aujourd'hui », « il y a 2 jours ». */
export function formatRelativeDays(days: number): string {
  if (days === 0) return "aujourd'hui";
  if (days === 1) return 'demain';
  if (days === -1) return 'hier';
  if (days > 0) return `dans ${days} jours`;
  return `il y a ${-days} jours`;
}
