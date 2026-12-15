// Warning light guide: pure data and helpers, no DOM.

export type Severity = 'stop' | 'soon' | 'note';

export const SEVERITIES: readonly Severity[] = ['stop', 'soon', 'note'];

export interface Light {
  id: string;
  severity: Severity;
}

// Ordered from most to least urgent; the page shows them in this order.
export const LIGHTS: readonly Light[] = [
  { id: 'oil', severity: 'stop' },
  { id: 'coolant', severity: 'stop' },
  { id: 'brake', severity: 'stop' },
  { id: 'battery', severity: 'stop' },
  { id: 'engine', severity: 'soon' },
  { id: 'abs', severity: 'soon' },
  { id: 'airbag', severity: 'soon' },
  { id: 'tyre', severity: 'soon' },
  { id: 'fuel', severity: 'note' },
  { id: 'seatbelt', severity: 'note' },
  { id: 'bulb', severity: 'note' },
];

export const isSeverity = (v: unknown): v is Severity =>
  typeof v === 'string' && (SEVERITIES as readonly string[]).includes(v);

// Look up by walking the array, so names like "constructor" never match an object prototype.
export const lightById = (id: string | null | undefined): Light | undefined =>
  id ? LIGHTS.find((l) => l.id === id) : undefined;

export const filterBySeverity = (lights: readonly Light[], sev: Severity | 'all'): Light[] =>
  sev === 'all' ? [...lights] : lights.filter((l) => l.severity === sev);

// Stable sort: most urgent first, original order kept inside each group.
export const sortByUrgency = (lights: readonly Light[]): Light[] =>
  [...lights].sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity));

// Reads the "l" parameter from a hash such as "#/warning-lights?l=oil".
// Anything that is not a known light id returns null, so junk in the URL never reaches the page.
export const parseLightParam = (hash: string): string | null => {
  const q = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '';
  const raw = new URLSearchParams(q).get('l');
  return raw && lightById(raw) ? raw : null;
};

// Maps a severity to the site's shared urgency badge (.sa-urg[data-urg]).
export const badgeFor = (sev: Severity): 'safety' | 'soon' | 'later' =>
  sev === 'stop' ? 'safety' : sev === 'soon' ? 'soon' : 'later';
