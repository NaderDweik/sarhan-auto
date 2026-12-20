// Tyre tool: size decoder, overall diameter, DOT age and pressure checks. Pure rules, no DOM.

export interface TyreSize {
  width: number; // mm
  aspect: number; // sidewall height as a percentage of width
  rim: number; // inches
  load?: number; // load index, if given
  speed?: string; // speed symbol, if given
}

export interface Dimensions {
  widthMm: number;
  sidewallMm: number;
  diameterMm: number;
  circumferenceMm: number;
  revsPerKm: number;
}

// Standard load index table (kg per tyre) for the usual passenger range.
const LOAD_KG: Record<number, number> = {
  70: 335, 71: 345, 72: 355, 73: 365, 74: 375, 75: 387, 76: 400, 77: 412, 78: 425, 79: 437,
  80: 450, 81: 462, 82: 475, 83: 487, 84: 500, 85: 515, 86: 530, 87: 545, 88: 560, 89: 580,
  90: 600, 91: 615, 92: 630, 93: 650, 94: 670, 95: 690, 96: 710, 97: 730, 98: 750, 99: 775, 100: 800,
  101: 825, 102: 850, 103: 875, 104: 900, 105: 925, 106: 950, 107: 975, 108: 1000, 109: 1030, 110: 1060,
  111: 1090, 112: 1120, 113: 1150, 114: 1180,
};

const SPEED_KMH: Record<string, number> = { L: 120, M: 130, N: 140, P: 150, Q: 160, R: 170, S: 180, T: 190, H: 210, V: 240, W: 270, Y: 300 };

export const loadKg = (index: number): number | null => (Object.prototype.hasOwnProperty.call(LOAD_KG, index) ? LOAD_KG[index] : null);

export const speedKmh = (symbol: string): number | null =>
  Object.prototype.hasOwnProperty.call(SPEED_KMH, symbol) ? SPEED_KMH[symbol] : null;

// Accepts "205/55 R16 91V", "205/55R16", "205/55ZR16", "205/55 16". Returns null for anything else.
export const parseSize = (raw: string): TyreSize | null => {
  const m = /^\s*(\d{3})\s*\/\s*(\d{2})\s*(?:Z?R)?\s*(\d{2})(?:\s+(\d{2,3})\s*([A-Za-z]))?\s*$/i.exec(raw);
  if (!m) return null;
  const width = Number(m[1]);
  const aspect = Number(m[2]);
  const rim = Number(m[3]);
  if (width < 115 || width > 355 || aspect < 25 || aspect > 90 || rim < 10 || rim > 24) return null;
  const size: TyreSize = { width, aspect, rim };
  if (m[4] !== undefined) {
    const load = Number(m[4]);
    const speed = m[5].toUpperCase();
    if (loadKg(load) === null || speedKmh(speed) === null) return null;
    size.load = load;
    size.speed = speed;
  }
  return size;
};

export const dimensions = (t: TyreSize): Dimensions => {
  const sidewallMm = (t.width * t.aspect) / 100;
  const diameterMm = t.rim * 25.4 + 2 * sidewallMm;
  const circumferenceMm = Math.PI * diameterMm;
  return {
    widthMm: t.width,
    sidewallMm,
    diameterMm,
    circumferenceMm,
    revsPerKm: 1_000_000 / circumferenceMm,
  };
};

// How much the overall diameter changes from one size to another, in percent.
export const diameterChangePct = (from: Dimensions, to: Dimensions): number =>
  ((to.diameterMm - from.diameterMm) / from.diameterMm) * 100;

// Speedometer and gearing stay close within about 3 percent of the original diameter.
export const sizeFit = (pct: number): 'close' | 'different' => (Math.abs(pct) <= 3 ? 'close' : 'different');

// DOT date code: the last four digits are week (01-53) and year (two digits). Example: 1218 is week 12 of 2018.
export const parseDot = (raw: string): { week: number; year: number } | null => {
  const m = /^\s*(\d{2})(\d{2})\s*$/.exec(raw);
  if (!m) return null;
  const week = Number(m[1]);
  if (week < 1 || week > 53) return null;
  return { week, year: 2000 + Number(m[2]) };
};

export type AgeVerdict = 'ok' | 'inspect' | 'replace';

// Whole years since manufacture, judged against the year today. Returns null for a future or unreadable code.
export const tyreAge = (raw: string, todayYear: number): { year: number; years: number; verdict: AgeVerdict } | null => {
  const dot = parseDot(raw);
  if (!dot || dot.year > todayYear) return null;
  const years = todayYear - dot.year;
  const verdict: AgeVerdict = years >= 10 ? 'replace' : years >= 6 ? 'inspect' : 'ok';
  return { year: dot.year, years, verdict };
};

export const barToPsi = (bar: number): number => bar * 14.5038;
export const psiToBar = (psi: number): number => psi / 14.5038;

export const parseBar = (raw: string): number | null => {
  const v = raw.trim().replace(',', '.');
  if (!/^\d{1,2}(\.\d{1,2})?$/.test(v)) return null;
  const n = Number(v);
  return n >= 0.5 && n <= 6 ? n : null;
};

export const parsePsi = (raw: string): number | null => {
  const v = raw.trim().replace(',', '.');
  if (!/^\d{1,3}(\.\d{1,1})?$/.test(v)) return null;
  const n = Number(v);
  return n >= 7 && n <= 90 ? n : null;
};

// Measured pressure against the door-sticker target, with a 0.2 bar tolerance.
export const pressureVerdict = (targetBar: number, measuredBar: number): 'ok' | 'low' | 'high' => {
  if (measuredBar < targetBar - 0.2) return 'low';
  if (measuredBar > targetBar + 0.2) return 'high';
  return 'ok';
};
