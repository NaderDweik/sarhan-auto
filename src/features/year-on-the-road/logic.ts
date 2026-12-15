// Year on the road: a recap of one calendar year from what the visitor saved (fuel log and My garage).
// Pure rules, no DOM. Sample figures are labelled as sample wherever they are shown.

import { segments, type Fill } from '../fuel-log/logic';
import type { Car } from '../garage/logic';

export interface Recap {
  year: number;
  km: number; // distance covered by full-tank stretches that end in this year
  litres: number; // litres for those stretches, two decimals at most
  fils: number; // money spent on fill-ups dated in this year, whole fils
  lPer100: number | null; // null when there is no distance to divide by
  fills: number; // fill-ups dated in this year
  services: number; // garage services dated in this year
  months: number[]; // km per calendar month, index 0 = January
  sample: boolean;
}

const yearOf = (day: string): number => Number(day.slice(0, 4));
const monthOf = (day: string): number => Number(day.slice(5, 7)) - 1;

export function recapFor(year: number, fills: readonly Fill[], cars: readonly Car[]): Recap {
  const months = Array.from({ length: 12 }, () => 0);
  let km = 0;
  let litres = 0;
  for (const seg of segments(fills)) {
    if (yearOf(seg.date) !== year) continue;
    km += seg.distance;
    litres += seg.litres;
    months[monthOf(seg.date)] += seg.distance;
  }
  const inYear = fills.filter((f) => yearOf(f.date) === year);
  const fils = inYear.reduce((sum, f) => sum + f.fils, 0);
  const services = cars.reduce((n, c) => n + c.services.filter((s) => yearOf(s.date) === year).length, 0);
  return {
    year,
    km,
    litres: Math.round(litres * 100) / 100,
    fils,
    lPer100: km > 0 ? Math.round((litres / km) * 1000) / 10 : null,
    fills: inYear.length,
    services,
    months,
    sample: false,
  };
}

/** Example figures for a visitor with nothing saved. Always shown as sample data. */
export function sampleRecap(year: number): Recap {
  const months = [820, 610, 940, 700, 1180, 1320, 1410, 980, 760, 640, 880, 390];
  const km = months.reduce((a, b) => a + b, 0);
  return { year, km, litres: 640, fils: 310000, lPer100: 6.0, fills: 9, services: 2, months, sample: true };
}

export const isEmpty = (r: Recap): boolean => r.km === 0 && r.fills === 0 && r.services === 0;

/** Fils to dinars with three decimals, as Jordanian prices are written. Digits stay Latin. */
export const jod = (fils: number): string => (fils / 1000).toFixed(3);

/** The year to show: a visitor can choose this year or the one before. */
export const yearChoices = (today: Date): number[] => [today.getFullYear(), today.getFullYear() - 1];
