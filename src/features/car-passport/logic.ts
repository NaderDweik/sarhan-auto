// Car passport: turns a saved garage car into a link a buyer can open, and reads that link back safely.
// Pure rules, no DOM. The link holds only the car name, year, odometer and service stops: no plate, no owner.

import { isIsoDay, type Car, type Service } from '../garage/logic';

export const MAX_STOPS = 25; // keeps the link under 2 KB
export const MAX_NOTE = 50;
export const MAX_LINK = 2048;
const MAX_KM = 999999;

export interface Stop { date: string; km: number; note: string }
export interface Passport { name: string; year: number; km: number; sample: boolean; stops: Stop[]; dropped: number }

export type Read<T> = { ok: true; value: T } | { ok: false; why: 'link' | 'data' };

// Runs of seven or more digits (with spaces, dashes or + between) look like a phone number or a plate: removed.
const PHONE_LIKE = /[\d٠-٩+()\-\s]{7,}/g;
const digitCount = (s: string) => (s.match(/[\d٠-٩]/g) ?? []).length;
const YEAR_TOKEN = /^(19|20)\d\d$/;
/** A long digit run is dropped, but a model year next to it (Corolla 2014 0791234567) stays. */
function dropRun(run: string): string {
  if (digitCount(run) < 7) return run;
  const words = run.trim().split(/\s+/);
  const head: string[] = [];
  const tail: string[] = [];
  while (words.length > 1 && YEAR_TOKEN.test(words[0]) && digitCount(words.slice(1).join('')) >= 7) head.push(words.shift()!);
  while (words.length > 1 && YEAR_TOKEN.test(words[words.length - 1]) && digitCount(words.slice(0, -1).join('')) >= 7) tail.unshift(words.pop()!);
  return ` ${[...head, ...tail].join(' ')} `;
}
export const scrub = (text: string): string => text.replace(PHONE_LIKE, dropRun).replace(/\s+/g, ' ').trim();

/** Turns a saved car into passport data. The newest stops are kept, oldest first for the timeline. */
export function toPassport(car: Car, sample = false): Passport {
  const newest: Service[] = car.services.slice(0, MAX_STOPS);
  const stops: Stop[] = newest
    .map((s) => ({ date: s.date, km: s.km, note: scrub(s.note).slice(0, MAX_NOTE) }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.km - b.km);
  return {
    name: scrub(car.name).slice(0, 40) || 'Car',
    year: car.year,
    km: car.km,
    sample,
    stops,
    dropped: car.services.length - newest.length,
  };
}

const toBase64Url = (bytes: Uint8Array): string => {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (s: string): Uint8Array => {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=');
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

/** Compact JSON, base64url of its UTF-8 bytes. Null when the result would be over 2 KB. */
export function encodePassport(p: Passport): string | null {
  const compact = {
    v: 1,
    n: p.name,
    y: p.year,
    k: p.km,
    s: p.sample ? 1 : 0,
    d: p.dropped,
    t: p.stops.map((x) => [x.date, x.km, x.note]),
  };
  const token = toBase64Url(new TextEncoder().encode(JSON.stringify(compact)));
  return token.length <= MAX_LINK ? token : null;
}

/** Trims the oldest stops until the link fits in 2 KB. The count of stops left out is kept in `dropped`. */
export function fitPassport(p: Passport): { passport: Passport; token: string } {
  const passport: Passport = { ...p, stops: [...p.stops] };
  for (;;) {
    const token = encodePassport(passport);
    if (token) return { passport, token };
    passport.stops.shift();
    passport.dropped += 1;
  }
}

const whole = (v: unknown, min: number, max: number): number | null =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : null;

/** Reads a link token. Every field is checked: a broken or edited link gives a reason, never a crash. */
export function decodePassport(token: string | null | undefined): Read<Passport> {
  if (!token || token.length > MAX_LINK || !/^[A-Za-z0-9_-]+$/.test(token)) return { ok: false, why: 'link' };
  let v: unknown;
  try {
    v = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(fromBase64Url(token)));
  } catch {
    return { ok: false, why: 'link' };
  }
  if (!v || typeof v !== 'object') return { ok: false, why: 'data' };
  const o = v as Record<string, unknown>;
  const name = typeof o.n === 'string' ? scrub(o.n) : '';
  const year = whole(o.y, 1950, 2100);
  const km = whole(o.k, 0, MAX_KM);
  const dropped = whole(o.d, 0, 9999);
  if (o.v !== 1 || name.length < 2 || name.length > 40 || year === null || km === null || dropped === null) return { ok: false, why: 'data' };
  if (!Array.isArray(o.t) || o.t.length > MAX_STOPS) return { ok: false, why: 'data' };
  const stops: Stop[] = [];
  for (const row of o.t) {
    if (!Array.isArray(row) || row.length !== 3) return { ok: false, why: 'data' };
    const [date, stopKm, note] = row;
    const k = whole(stopKm, 0, MAX_KM);
    if (typeof date !== 'string' || !isIsoDay(date) || k === null || typeof note !== 'string' || note.length > MAX_NOTE) {
      return { ok: false, why: 'data' };
    }
    stops.push({ date, km: k, note: scrub(note) });
  }
  return { ok: true, value: { name, year, km, sample: o.s === 1, stops, dropped } };
}

/** Where each stop sits on the road, as a percentage of the longest distance shown. */
export function stopPositions(p: Passport): number[] {
  const top = Math.max(p.km, 1, ...p.stops.map((s) => s.km));
  return p.stops.map((s) => Math.min(100, Math.max(0, (s.km / top) * 100)));
}

/** Reads the token from a hash such as #/car-passport?d=TOKEN. */
export const tokenFromHash = (hash: string): string | null => new URLSearchParams(hash.split('?')[1] ?? '').get('d');
