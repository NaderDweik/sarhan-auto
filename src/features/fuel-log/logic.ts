// Fuel log: pure rules for full-tank fill-ups, consumption and cost per km. No DOM, no storage.
// Money is kept in fils (1 JOD = 1000 fils) as whole numbers, so no float rounding creeps in.

import { isIsoDay } from '../garage/logic';

export const MAX_FILLS = 300;
export const MAX_KM = 999999;

export interface Fill {
  id: string;
  date: string; // YYYY-MM-DD, local day
  km: number; // odometer reading at the fill
  litres: number; // two decimals at most
  fils: number; // total paid, whole fils
}

export interface Segment {
  id: string; // id of the fill that ends the segment
  date: string;
  distance: number; // km since the previous fill
  litres: number;
  lPer100: number;
  filsPerKm: number;
}

export type Result<T> = { ok: true; value: T } | { ok: false; field: string };

const toLatin = (v: string): string =>
  v.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

// "12", "12.5", "12,500" -> fils. Up to three decimals (fils are thousandths of a dinar).
export const parseJod = (raw: string): number | null => {
  const v = toLatin(raw.trim()).replace(/[,\u066b]/, '.');
  const m = /^(\d{1,4})(?:\.(\d{1,3}))?$/.exec(v);
  if (!m) return null;
  const fils = Number(m[1]) * 1000 + Number((m[2] ?? '').padEnd(3, '0') || '0');
  return fils > 0 && fils <= 5_000_000 ? fils : null;
};

export const parseLitres = (raw: string): number | null => {
  const v = toLatin(raw.trim()).replace(/[,\u066b]/, '.');
  if (!/^\d{1,3}(?:\.\d{1,2})?$/.test(v)) return null;
  const n = Number(v);
  return n >= 0.5 && n <= 200 ? Math.round(n * 100) / 100 : null;
};

export const parseKm = (raw: string): number | null => {
  const v = toLatin(raw.trim());
  if (!/^\d{1,6}$/.test(v)) return null;
  const n = Number(v);
  return n >= 1 && n <= MAX_KM ? n : null;
};

export const sortFills = (fills: readonly Fill[]): Fill[] => [...fills].sort((a, b) => a.km - b.km);

export const addFill = (
  fills: readonly Fill[],
  input: { date: string; km: string; litres: string; cost: string },
  id: string
): Result<Fill[]> => {
  if (!isIsoDay(input.date)) return { ok: false, field: 'date' };
  const km = parseKm(input.km);
  if (km === null) return { ok: false, field: 'km' };
  if (fills.some((f) => f.km === km)) return { ok: false, field: 'km-dup' };
  const litres = parseLitres(input.litres);
  if (litres === null) return { ok: false, field: 'litres' };
  const fils = parseJod(input.cost);
  if (fils === null) return { ok: false, field: 'cost' };
  if (fills.length >= MAX_FILLS) return { ok: false, field: 'full' };
  return { ok: true, value: sortFills([...fills, { id, date: input.date, km, litres, fils }]) };
};

// Each fill closes the stretch since the fill before it (full tank to full tank).
export const segments = (fills: readonly Fill[]): Segment[] => {
  const sorted = sortFills(fills);
  const out: Segment[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const cur = sorted[i];
    const distance = cur.km - prev.km;
    if (distance <= 0) continue;
    out.push({
      id: cur.id,
      date: cur.date,
      distance,
      litres: cur.litres,
      lPer100: (cur.litres / distance) * 100,
      filsPerKm: cur.fils / distance,
    });
  }
  return out;
};

export interface Summary {
  distance: number; // km covered by the log
  spentFils: number; // all fuel paid, including the first fill
  litres: number; // litres used across the covered distance
  lPer100: number | null; // average consumption
  filsPerKm: number | null; // average fuel cost per km
}

export const summarise = (fills: readonly Fill[]): Summary => {
  const sorted = sortFills(fills);
  const spentFils = sorted.reduce((a, f) => a + f.fils, 0);
  if (sorted.length < 2) return { distance: 0, spentFils, litres: 0, lPer100: null, filsPerKm: null };
  const distance = sorted[sorted.length - 1].km - sorted[0].km;
  // The first fill only starts the count; its fuel was used before the log began.
  const rest = sorted.slice(1);
  const litres = rest.reduce((a, f) => a + f.litres, 0);
  const fils = rest.reduce((a, f) => a + f.fils, 0);
  if (distance <= 0) return { distance: 0, spentFils, litres, lPer100: null, filsPerKm: null };
  return {
    distance,
    spentFils,
    litres: Math.round(litres * 100) / 100,
    lPer100: (litres / distance) * 100,
    filsPerKm: fils / distance,
  };
};

export const rollingAverage = (values: readonly number[], window = 3): number[] =>
  values.map((_, i) => {
    const slice = values.slice(Math.max(0, i - window + 1), i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });

// Last stretch compared with the average: 'better', 'worse' or 'same' (within 5 percent).
export const latestVsAverage = (segs: readonly Segment[], avg: number | null): 'better' | 'worse' | 'same' | null => {
  if (!segs.length || avg === null || avg <= 0) return null;
  const last = segs[segs.length - 1].lPer100;
  if (last < avg * 0.95) return 'better';
  if (last > avg * 1.05) return 'worse';
  return 'same';
};

// Points for an SVG polyline, y grows downwards. Flat data sits in the middle.
export const linePoints = (values: readonly number[], width: number, height: number, pad = 12): { x: number; y: number }[] => {
  if (!values.length) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  return values.map((v, i) => ({
    x: values.length === 1 ? width / 2 : pad + (innerW * i) / (values.length - 1),
    y: span === 0 ? height / 2 : pad + innerH * (1 - (v - min) / span),
  }));
};

// Two series (raw and smoothed) on one shared vertical scale, each on its own x positions.
export const twoLines = (
  raw: readonly number[],
  smooth: readonly number[],
  width: number,
  height: number,
  pad = 12
): { raw: { x: number; y: number }[]; smooth: { x: number; y: number }[] } => {
  const own = linePoints(raw, width, height, pad);
  const all = linePoints([...raw, ...smooth], width, height, pad);
  return {
    raw: own.map((p, i) => ({ x: p.x, y: all[i].y })),
    smooth: own.map((p, i) => ({ x: p.x, y: all[raw.length + i].y })),
  };
};

const isId = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);
const whole = (v: unknown, min: number, max: number): number | null =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : null;

// Loads stored fill-ups. Anything malformed is dropped; duplicate odometer readings keep the first.
export const readFuel = (raw: unknown): Fill[] => {
  if (!Array.isArray(raw)) return [];
  const seenIds = new Set<string>();
  const seenKm = new Set<number>();
  const out: Fill[] = [];
  for (const item of raw) {
    if (out.length >= MAX_FILLS) break;
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const km = whole(o.km, 1, MAX_KM);
    const fils = whole(o.fils, 1, 5_000_000);
    const litres = typeof o.litres === 'number' && o.litres >= 0.5 && o.litres <= 200 ? Math.round(o.litres * 100) / 100 : null;
    if (!isId(o.id) || seenIds.has(o.id) || typeof o.date !== 'string' || !isIsoDay(o.date)) continue;
    if (km === null || fils === null || litres === null || seenKm.has(km)) continue;
    seenIds.add(o.id);
    seenKm.add(km);
    out.push({ id: o.id, date: o.date, km, litres, fils });
  }
  return sortFills(out);
};
