// Used-car inspection: a score from the answers, a verdict and the points to raise with the seller. Pure rules, no DOM.

export type Answer = 'good' | 'check' | 'bad';
export type Section = 'papers' | 'body' | 'underneath' | 'engine' | 'drive';
export type Verdict = 'walk' | 'negotiate' | 'good';

export interface Check {
  id: string;
  section: Section;
  weight: number;
  critical?: boolean; // a clear problem here is a reason to walk away, whatever the score
}

export const SECTIONS: Section[] = ['papers', 'body', 'underneath', 'engine', 'drive'];

export const CHECKS: Check[] = [
  { id: 'papers', section: 'papers', weight: 2, critical: true },
  { id: 'history', section: 'papers', weight: 2 },
  { id: 'accident', section: 'papers', weight: 2 },
  { id: 'paint', section: 'body', weight: 1 },
  { id: 'gaps', section: 'body', weight: 1 },
  { id: 'rust', section: 'body', weight: 2 },
  { id: 'frame', section: 'underneath', weight: 3, critical: true },
  { id: 'leaks', section: 'underneath', weight: 2 },
  { id: 'cold', section: 'engine', weight: 2 },
  { id: 'smoke', section: 'engine', weight: 2, critical: true },
  { id: 'oil', section: 'engine', weight: 2 },
  { id: 'idle', section: 'engine', weight: 1 },
  { id: 'lights', section: 'engine', weight: 2 },
  { id: 'tyres', section: 'drive', weight: 2 },
  { id: 'brakes', section: 'drive', weight: 3, critical: true },
  { id: 'steering', section: 'drive', weight: 2, critical: true },
  { id: 'gears', section: 'drive', weight: 2 },
  { id: 'aircon', section: 'drive', weight: 1 },
  { id: 'noise', section: 'drive', weight: 2 },
];

export interface Result {
  answered: number;
  total: number;
  score: number | null; // only once every item is answered
  verdict: Verdict | null;
  points: string[]; // ids marked check or bad, in checklist order: things to raise with the seller
  redFlags: string[]; // ids marked bad on a critical item
}

// Good earns the full weight, check earns half, bad earns nothing. Score is over the items answered so far.
export const evaluate = (answers: Partial<Record<string, Answer>>, checks: Check[] = CHECKS): Result => {
  let answered = 0;
  let earned = 0;
  let max = 0;
  const points: string[] = [];
  const redFlags: string[] = [];
  for (const c of checks) {
    const a = answers[c.id];
    if (a === undefined) continue;
    answered += 1;
    max += c.weight;
    if (a === 'good') earned += c.weight;
    else {
      points.push(c.id);
      if (a === 'check') earned += c.weight / 2;
      else if (c.critical) redFlags.push(c.id);
    }
  }
  const total = checks.length;
  const score = answered === total && max > 0 ? Math.round((100 * earned) / max) : null;
  let verdict: Verdict | null = null;
  if (redFlags.length > 0) verdict = 'walk';
  else if (score !== null) verdict = score < 55 ? 'walk' : score >= 80 ? 'good' : 'negotiate';
  return { answered, total, score, verdict, points, redFlags };
};
