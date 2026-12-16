// My garage: pure data rules for saved cars and their service history. No DOM, no storage.

export const MAX_CARS = 10;
export const MAX_SERVICES = 200;
export const MAX_KM = 999999;
export const MIN_YEAR = 1950;
export const SERVICE_KM = 10000;
export const SERVICE_MONTHS = 12;

export interface Service {
  id: string;
  date: string; // YYYY-MM-DD, local calendar day
  km: number;
  note: string;
}

export interface Car {
  id: string;
  name: string;
  year: number;
  km: number;
  services: Service[]; // newest first
}

export type Result<T> = { ok: true; value: T } | { ok: false; field: string };

// Arabic-Indic and Persian digits become ASCII, so typed numbers work in both languages.
export const toLatinDigits = (v: string): string =>
  v.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

const wholeNumber = (v: unknown, min: number, max: number): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(toLatinDigits(v.trim())) : NaN;
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

export const isIsoDay = (v: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};

// Calendar day in local time. Never use toISOString() for a day: it shifts to UTC.
export const localDay = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const newestFirst = (a: Service, b: Service) => b.date.localeCompare(a.date) || b.km - a.km;
export const sortServices = (list: readonly Service[]): Service[] => [...list].sort(newestFirst);

export const cleanName = (raw: string): string => raw.trim().replace(/\s+/g, ' ');

export const makeCar = (input: { name: string; year: string; km: string }, id: string, maxYear: number): Result<Car> => {
  const name = cleanName(input.name);
  if (name.length < 2 || name.length > 40) return { ok: false, field: 'name' };
  const year = wholeNumber(input.year, MIN_YEAR, maxYear);
  if (year === null) return { ok: false, field: 'year' };
  const km = wholeNumber(input.km, 0, MAX_KM);
  if (km === null) return { ok: false, field: 'km' };
  return { ok: true, value: { id, name, year, km, services: [] } };
};

export const updateKm = (car: Car, raw: string): Result<Car> => {
  const km = wholeNumber(raw, 0, MAX_KM);
  if (km === null || km < car.km) return { ok: false, field: 'km' };
  return { ok: true, value: { ...car, km } };
};

export const addService = (
  car: Car,
  input: { date: string; km: string; note: string },
  id: string
): Result<Car> => {
  if (!isIsoDay(input.date)) return { ok: false, field: 'date' };
  const km = wholeNumber(input.km, 0, MAX_KM);
  if (km === null) return { ok: false, field: 'km' };
  const note = cleanName(input.note);
  if (note.length > 200) return { ok: false, field: 'note' };
  if (car.services.length >= MAX_SERVICES) return { ok: false, field: 'full' };
  const services = sortServices([...car.services, { id, date: input.date, km, note }]);
  return { ok: true, value: { ...car, km: Math.max(car.km, km), services } };
};

// Whole calendar months from one YYYY-MM-DD day to another, never negative.
export const monthsBetween = (from: string, to: string): number => {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  const months = (ty - fy) * 12 + (tm - fm) - (td < fd ? 1 : 0);
  return Math.max(0, months);
};

export type ServiceState =
  | { state: 'none' }
  | { state: 'ok'; kmSince: number; months: number }
  | { state: 'due'; reason: 'km' | 'time'; kmSince: number; months: number };

export const serviceState = (car: Car, today: string): ServiceState => {
  const last = car.services[0];
  if (!last) return { state: 'none' };
  const kmSince = Math.max(0, car.km - last.km);
  const months = monthsBetween(last.date, today);
  if (kmSince >= SERVICE_KM) return { state: 'due', reason: 'km', kmSince, months };
  if (months >= SERVICE_MONTHS) return { state: 'due', reason: 'time', kmSince, months };
  return { state: 'ok', kmSince, months };
};

const isId = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);

// Loads whatever is in storage. Bad entries are dropped, never thrown on.
export const readGarage = (raw: unknown, maxYear = 2100): Car[] => {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const cars: Car[] = [];
  for (const item of raw) {
    if (cars.length >= MAX_CARS) break;
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const name = typeof o.name === 'string' ? cleanName(o.name) : '';
    const year = wholeNumber(o.year, MIN_YEAR, maxYear);
    const km = wholeNumber(o.km, 0, MAX_KM);
    if (!isId(o.id) || seen.has(o.id) || name.length < 2 || name.length > 40 || year === null || km === null) continue;
    seen.add(o.id);
    const services: Service[] = [];
    if (Array.isArray(o.services)) {
      for (const s of o.services) {
        if (services.length >= MAX_SERVICES) break;
        if (!s || typeof s !== 'object') continue;
        const v = s as Record<string, unknown>;
        const sKm = wholeNumber(v.km, 0, MAX_KM);
        const note = typeof v.note === 'string' ? cleanName(v.note) : '';
        if (!isId(v.id) || typeof v.date !== 'string' || !isIsoDay(v.date) || sKm === null || note.length > 200) continue;
        services.push({ id: v.id, date: v.date, km: sKm, note });
      }
    }
    const sorted = sortServices(services);
    const topKm = sorted.reduce((m, s) => Math.max(m, s.km), 0);
    cars.push({ id: o.id, name, year, km: Math.max(km, topKm), services: sorted });
  }
  return cars;
};
