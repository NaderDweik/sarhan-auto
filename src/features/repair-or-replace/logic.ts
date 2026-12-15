// Repair or replace: a rule-based guide for an older car. Pure rules, no DOM. Money in fils.
import { parseKm } from '../fuel-log/logic';
import { toLatinDigits } from '../garage/logic';

export const MIN_YEAR = 1950;
export const OLD_AGE = 15; // years
export const HIGH_KM = 250_000;

export type Field = 'year' | 'km' | 'value' | 'work' | 'other' | 'replace' | 'sale';
export type Result<T> = { ok: true; value: T } | { ok: false; field: Field };
export type Verdict = 'safety' | 'repair' | 'check' | 'replace';

export interface Raw {
  year: string;
  km: string;
  value: string;
  work: string;
  other: string;
  replace: string;
  sale: string;
  safety: boolean;
}

export interface Input {
  year: number;
  km: number;
  valueFils: number;
  workFils: number;
  otherFils: number;
  safety: boolean;
  replaceFils: number | null;
  saleFils: number;
}

export interface Judgement {
  verdict: Verdict;
  age: number;
  old: boolean;
  sharePct: number;
  cash: { repair: number; replace: number } | null;
}

export const parseYear = (raw: string, now: number): number | null => {
  const v = toLatinDigits(raw.trim());
  if (!/^\d{4}$/.test(v)) return null;
  const n = Number(v);
  return n >= MIN_YEAR && n <= now ? n : null;
};

// JOD with up to three decimals -> fils. Cars cost far more than the fuel-log cap, so this has its own limit.
// "3,000" and "12,500.5" are thousands here, as car prices are written; "0,500" and "350,5" keep a decimal comma.
export const carJod = (raw: string): number | null => {
  const t = toLatinDigits(raw.trim());
  const v = (/^[1-9]\d{0,2}(?:[,\u066c]\d{3})+(?:[.\u066b]\d+)?$/.test(t) ? t.replace(/[,\u066c]/g, '') : t).replace(/[,\u066b]/, '.');
  const m = /^(\d{1,6})(?:\.(\d{1,3}))?$/.exec(v);
  if (!m) return null;
  return Number(m[1]) * 1000 + Number((m[2] ?? '').padEnd(3, '0') || '0');
};

const positiveFils = (raw: string): number | null => {
  const f = carJod(raw);
  return f !== null && f > 0 ? f : null;
};

// Optional money: blank counts as zero, zero is allowed, anything else must be a valid amount.
const optionalFils = (raw: string): number | null => (raw.trim() === '' ? 0 : carJod(raw));

export const makeInput = (raw: Raw, now: number): Result<Input> => {
  const year = parseYear(raw.year, now);
  if (year === null) return { ok: false, field: 'year' };
  const km = parseKm(raw.km);
  if (km === null) return { ok: false, field: 'km' };
  const valueFils = positiveFils(raw.value);
  if (valueFils === null) return { ok: false, field: 'value' };
  const workFils = positiveFils(raw.work);
  if (workFils === null) return { ok: false, field: 'work' };
  const otherFils = optionalFils(raw.other);
  if (otherFils === null) return { ok: false, field: 'other' };
  const replaceFils = raw.replace.trim() === '' ? null : positiveFils(raw.replace);
  if (replaceFils === null && raw.replace.trim() !== '') return { ok: false, field: 'replace' };
  const saleFils = optionalFils(raw.sale);
  if (saleFils === null) return { ok: false, field: 'sale' };
  return { ok: true, value: { year, km, valueFils, workFils, otherFils, safety: raw.safety, replaceFils, saleFils } };
};

// Rules: a safety item is always fixed first. Otherwise the share of the car's value that the work
// would use decides, and an old or high-mileage car tips the balance towards replacing it.
export const judge = (i: Input, now: number): Judgement => {
  const age = Math.max(0, now - i.year);
  const old = age >= OLD_AGE || i.km >= HIGH_KM;
  const ratio = (i.workFils + i.otherFils) / i.valueFils;
  let verdict: Verdict;
  if (i.safety) verdict = 'safety';
  else if (ratio >= 1) verdict = 'replace';
  else if (ratio >= 0.5) verdict = old ? 'replace' : 'check';
  else if (ratio >= 0.25 && old) verdict = 'check';
  else verdict = 'repair';
  const cash = i.replaceFils === null ? null : { repair: i.workFils + i.otherFils, replace: i.replaceFils - i.saleFils };
  return { verdict, age, old, sharePct: Math.round(ratio * 100), cash };
};

// 12345 fils -> "12.345"
export const fmtJod = (fils: number): string =>
  (fils / 1000).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
