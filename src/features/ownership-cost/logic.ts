// Yearly ownership cost: fuel, service, insurance, licence, repairs and value lost. Money in fils, pure rules, no DOM.
import { parseKm } from '../fuel-log/logic';
import { SERVICE_KM, toLatinDigits } from '../garage/logic';
import { carJod } from '../repair-or-replace/logic';

export type Category = 'fuel' | 'service' | 'insurance' | 'licence' | 'repairs' | 'value';
export const CATEGORIES: Category[] = ['fuel', 'service', 'insurance', 'licence', 'repairs', 'value'];
export type Field = 'km' | 'lPer100' | 'price' | 'service' | 'insurance' | 'licence' | 'repairs' | 'valueNow' | 'valueNext';
export type Result<T> = { ok: true; value: T } | { ok: false; field: Field };

export interface Raw {
  km: string;
  lPer100: string;
  price: string;
  service: string;
  insurance: string;
  licence: string;
  repairs: string;
  valueNow: string;
  valueNext: string;
}

export interface Plan {
  km: number;
  lPer100: number;
  priceFils: number;
  serviceFils: number;
  insuranceFils: number;
  licenceFils: number;
  repairsFils: number;
  valueLostFils: number | null; // null when the value of the car was not given
}

export interface Breakdown {
  items: { category: Category; fils: number; pct: number }[];
  totalFils: number;
  monthlyFils: number;
  filsPerKm: number;
  services: number;
  litres: number;
}

// Fuel price per litre: below 10 JOD, so a comma is always a decimal comma ("1,050" is 1.050).
const litrePrice = (raw: string): number | null => {
  const m = /^(\d)(?:\.(\d{1,3}))?$/.exec(toLatinDigits(raw.trim()).replace(/[,\u066b]/, '.'));
  const f = m ? Number(m[1]) * 1000 + Number((m[2] ?? '').padEnd(3, '0')) : 0;
  return f > 0 ? f : null;
};

// Optional amounts: blank is zero; anything else must be a valid amount.
const money = (raw: string): number | null => (raw.trim() === '' ? 0 : carJod(raw));
// Required amounts: blank or zero is not allowed.
const needed = (raw: string): number | null => {
  const f = carJod(raw);
  return f !== null && f > 0 ? f : null;
};

const litres = (raw: string): number | null => {
  const v = toLatinDigits(raw.trim()).replace(/[,٫]/, '.');
  if (!/^\d{1,2}(?:\.\d)?$/.test(v)) return null;
  const n = Number(v);
  return n >= 1 && n <= 40 ? n : null;
};

export const makePlan = (raw: Raw): Result<Plan> => {
  const km = parseKm(raw.km);
  if (km === null) return { ok: false, field: 'km' };
  const lPer100 = litres(raw.lPer100);
  if (lPer100 === null) return { ok: false, field: 'lPer100' };
  const priceFils = litrePrice(raw.price);
  if (priceFils === null) return { ok: false, field: 'price' };
  const serviceFils = money(raw.service);
  if (serviceFils === null) return { ok: false, field: 'service' };
  const insuranceFils = money(raw.insurance);
  if (insuranceFils === null) return { ok: false, field: 'insurance' };
  const licenceFils = money(raw.licence);
  if (licenceFils === null) return { ok: false, field: 'licence' };
  const repairsFils = money(raw.repairs);
  if (repairsFils === null) return { ok: false, field: 'repairs' };
  // The value lost needs both the value now and the value in a year, or neither.
  const now = raw.valueNow.trim() === '' ? null : needed(raw.valueNow);
  const next = raw.valueNext.trim() === '' ? null : carJod(raw.valueNext);
  if (raw.valueNow.trim() !== '' && now === null) return { ok: false, field: 'valueNow' };
  if (raw.valueNext.trim() !== '' && next === null) return { ok: false, field: 'valueNext' };
  if ((now === null) !== (next === null)) return { ok: false, field: 'valueNext' };
  if (now !== null && next !== null && next > now) return { ok: false, field: 'valueNext' };
  const valueLostFils = now !== null && next !== null ? now - next : null;
  return { ok: true, value: { km, lPer100, priceFils, serviceFils, insuranceFils, licenceFils, repairsFils, valueLostFils } };
};

export const breakdown = (p: Plan): Breakdown => {
  const litresUsed = (p.km * p.lPer100) / 100;
  const services = Math.round((p.km / SERVICE_KM) * 10) / 10; // average a year, so 8,000 km is 0.8 of a service
  const amounts: Record<Category, number> = {
    fuel: Math.round(litresUsed * p.priceFils),
    service: Math.round((p.km * p.serviceFils) / SERVICE_KM),
    insurance: p.insuranceFils,
    licence: p.licenceFils,
    repairs: p.repairsFils,
    value: p.valueLostFils ?? 0,
  };
  const totalFils = CATEGORIES.reduce((n, c) => n + amounts[c], 0);
  const items = CATEGORIES.filter((c) => c !== 'value' || p.valueLostFils !== null).map((category) => ({
    category,
    fils: amounts[category],
    pct: totalFils > 0 ? Math.round((100 * amounts[category]) / totalFils) : 0,
  }));
  return {
    items,
    totalFils,
    monthlyFils: Math.round(totalFils / 12),
    filsPerKm: Math.round(totalFils / p.km),
    services,
    litres: Math.round(litresUsed * 10) / 10,
  };
};
