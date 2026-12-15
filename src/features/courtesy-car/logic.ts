// Courtesy car: a request for a loan car on a booked visit, and the handover check made with the car in front of you.
// Pure rules, no DOM. Requests stay on this device; nothing is sent.

import { isIsoDay } from '../garage/logic';

export const CLASSES = ['small', 'sedan', 'suv'] as const;
export type CarClass = (typeof CLASSES)[number];
export const ZONES = ['front', 'rear', 'left', 'right', 'roof'] as const;
export type Zone = (typeof ZONES)[number];
export const CHECKS = ['spare', 'jack', 'papers', 'keys', 'lights'] as const;
export type Check = (typeof CHECKS)[number];
export const FUEL_STEPS = [0, 2, 4, 6, 8] as const; // eighths of a tank
export const MAX_MARKS = 20; // per zone
export const MAX_REQUESTS = 20;
const MAX_KM = 999999;

export type Marks = Record<Zone, number>;
export const noMarks = (): Marks => ({ front: 0, rear: 0, left: 0, right: 0, roof: 0 });

/** One more scratch or dent in a zone. A zone can hold up to MAX_MARKS. */
export const addMark = (m: Marks, zone: Zone): Marks => (m[zone] >= MAX_MARKS ? m : { ...m, [zone]: m[zone] + 1 });
export const removeMark = (m: Marks, zone: Zone): Marks => (m[zone] <= 0 ? m : { ...m, [zone]: m[zone] - 1 });
export const totalMarks = (m: Marks): number => ZONES.reduce((n, z) => n + m[z], 0);

export interface Request {
  id: string;
  booking: string; // booking code, or 'sample'
  carClass: CarClass;
  day: string; // YYYY-MM-DD, the day the visitor needs the car
  fuel: number; // eighths, from FUEL_STEPS
  km: number | null;
  marks: Marks;
  checks: Check[];
}

export interface Input {
  id: string;
  booking: string;
  carClass: string;
  day: string;
  fuel: number;
  km: string;
  marks: Marks;
  checks: Check[];
}

export type Result<T> = { ok: true; value: T } | { ok: false; field: 'booking' | 'day' | 'class' | 'fuel' | 'km' };

const BOOKING = /^[A-Za-z0-9]{3,12}$/;

/** Checks the form. `today` is the local calendar day, passed in so the rule is read when used. */
export function makeRequest(input: Input, today: string): Result<Request> {
  if (input.booking !== 'sample' && !BOOKING.test(input.booking)) return { ok: false, field: 'booking' };
  if (!isIsoDay(input.day) || input.day < today) return { ok: false, field: 'day' };
  if (!(CLASSES as readonly string[]).includes(input.carClass)) return { ok: false, field: 'class' };
  if (!(FUEL_STEPS as readonly number[]).includes(input.fuel)) return { ok: false, field: 'fuel' };
  let km: number | null = null;
  if (input.km.trim() !== '') {
    const n = Number(input.km.trim());
    if (!Number.isInteger(n) || n < 0 || n > MAX_KM) return { ok: false, field: 'km' };
    km = n;
  }
  const marks = ZONES.reduce((m, z) => ({ ...m, [z]: Math.min(MAX_MARKS, Math.max(0, Math.trunc(input.marks[z]))) }), noMarks());
  const checks = CHECKS.filter((c) => input.checks.includes(c));
  return {
    ok: true,
    value: { id: input.id, booking: input.booking, carClass: input.carClass as CarClass, day: input.day, fuel: input.fuel, km, marks, checks },
  };
}

const isId = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);

/** Loads saved requests. Anything malformed is dropped. */
export function readRequests(raw: unknown): Request[] {
  if (!Array.isArray(raw)) return [];
  const out: Request[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (out.length >= MAX_REQUESTS) break;
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const booking = typeof o.booking === 'string' && (o.booking === 'sample' || BOOKING.test(o.booking)) ? o.booking : null;
    const carClass = (CLASSES as readonly unknown[]).includes(o.carClass) ? (o.carClass as CarClass) : null;
    const fuel = (FUEL_STEPS as readonly unknown[]).includes(o.fuel) ? (o.fuel as number) : null;
    const km = o.km === null ? null : typeof o.km === 'number' && Number.isInteger(o.km) && o.km >= 0 && o.km <= MAX_KM ? o.km : undefined;
    const m = o.marks as Record<string, unknown> | undefined;
    const marks = m && typeof m === 'object' ? noMarks() : null;
    const counts = marks && m ? ZONES.map((z) => m[z]) : [];
    const good = counts.length === ZONES.length && counts.every((n) => typeof n === 'number' && Number.isInteger(n) && n >= 0);
    if (!marks || !good || !m) continue;
    ZONES.forEach((z, i) => (marks[z] = Math.min(MAX_MARKS, counts[i] as number)));
    if (seen.has(o.id as string) || !isId(o.id) || !booking || !carClass || fuel === null || km === undefined || typeof o.day !== 'string' || !isIsoDay(o.day)) continue;
    seen.add(o.id);
    const checks = Array.isArray(o.checks) ? CHECKS.filter((c) => (o.checks as unknown[]).includes(c)) : [];
    out.push({ id: o.id, booking, carClass, day: o.day, fuel, km, marks, checks });
  }
  return out;
}

export const fuelIndex = (fuel: number): number => FUEL_STEPS.indexOf(fuel as (typeof FUEL_STEPS)[number]);
