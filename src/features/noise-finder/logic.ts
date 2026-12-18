// Noise finder: ranks likely causes of a noise from where it is, when it happens and how it sounds.
// These are guesses to narrow things down, never a diagnosis. No DOM.

export type Sound = 'squeal' | 'grind' | 'knock' | 'hum' | 'rattle' | 'whine' | 'hiss' | 'tick';
export type Where = 'front' | 'rear' | 'engine' | 'underside' | 'interior' | 'unsure';
export type When = 'braking' | 'turning' | 'bumps' | 'accelerating' | 'speed' | 'idle' | 'unsure';
export type Urgency = 'safety' | 'soon' | 'later';

export const SOUNDS: readonly Sound[] = ['squeal', 'grind', 'knock', 'hum', 'rattle', 'whine', 'hiss', 'tick'];
export const WHERES: readonly Where[] = ['front', 'rear', 'engine', 'underside', 'interior', 'unsure'];
export const WHENS: readonly When[] = ['braking', 'turning', 'bumps', 'accelerating', 'speed', 'idle', 'unsure'];

export interface Cause {
  id: string;
  sounds: readonly Sound[];
  where: readonly Where[];
  when: readonly When[];
  urgency: Urgency;
}

export const CAUSES: readonly Cause[] = [
  { id: 'brake-pads', sounds: ['squeal', 'grind'], where: ['front', 'rear'], when: ['braking'], urgency: 'safety' },
  { id: 'brake-discs', sounds: ['grind', 'knock'], where: ['front', 'rear'], when: ['braking'], urgency: 'safety' },
  { id: 'wheel-bearing', sounds: ['hum'], where: ['front', 'rear'], when: ['turning', 'speed'], urgency: 'soon' },
  { id: 'cv-joint', sounds: ['knock', 'tick'], where: ['front'], when: ['turning', 'accelerating'], urgency: 'soon' },
  { id: 'suspension', sounds: ['knock'], where: ['front', 'rear'], when: ['bumps'], urgency: 'soon' },
  { id: 'anti-roll-link', sounds: ['rattle', 'knock'], where: ['front', 'rear'], when: ['bumps'], urgency: 'later' },
  { id: 'exhaust', sounds: ['rattle', 'hiss'], where: ['underside', 'rear', 'engine'], when: ['idle', 'accelerating'], urgency: 'soon' },
  { id: 'drive-belt', sounds: ['squeal', 'whine'], where: ['engine'], when: ['idle', 'accelerating'], urgency: 'soon' },
  { id: 'engine-mount', sounds: ['knock'], where: ['engine'], when: ['accelerating', 'idle'], urgency: 'soon' },
  { id: 'vacuum-leak', sounds: ['hiss'], where: ['engine'], when: ['idle'], urgency: 'soon' },
  { id: 'valve-tick', sounds: ['tick'], where: ['engine'], when: ['idle'], urgency: 'later' },
  { id: 'power-steering', sounds: ['whine'], where: ['engine'], when: ['turning'], urgency: 'later' },
  { id: 'tyre-noise', sounds: ['hum'], where: ['front', 'rear'], when: ['speed'], urgency: 'later' },
  { id: 'interior-rattle', sounds: ['rattle'], where: ['interior'], when: ['bumps', 'speed'], urgency: 'later' },
];

const URGENCY_RANK: Record<Urgency, number> = { safety: 0, soon: 1, later: 2 };

export interface Answers {
  sound: Sound;
  where: Where;
  when: When;
}

export interface Ranked {
  cause: Cause;
  score: number;
}

// The sound must match. A specific place or moment must match too, but "unsure" never excludes anything.
// Scores: sound 4, place 2, moment 2. Safety causes come first among equal scores.
export const rankCauses = (a: Answers, limit = 3): Ranked[] => {
  const out: Ranked[] = [];
  for (const cause of CAUSES) {
    if (!cause.sounds.includes(a.sound)) continue;
    if (a.where !== 'unsure' && !cause.where.includes(a.where)) continue;
    if (a.when !== 'unsure' && !cause.when.includes(a.when)) continue;
    const score = 4 + (a.where !== 'unsure' ? 2 : 0) + (a.when !== 'unsure' ? 2 : 0);
    out.push({ cause, score });
  }
  out.sort((x, y) => y.score - x.score || URGENCY_RANK[x.cause.urgency] - URGENCY_RANK[y.cause.urgency]);
  return out.slice(0, limit);
};

// A noise that grinds or hisses from the brakes is always treated as a safety check.
export const needsStopCheck = (a: Answers): boolean => a.sound === 'grind' && (a.when === 'braking' || a.when === 'unsure');
