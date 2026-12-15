// Road-trip check list: which items apply, from the season of the trip and how long it is. Pure rules, no DOM.
import { isIsoDay } from '../garage/logic';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';
export type Length = 'short' | 'medium' | 'long';
export type Group = 'before' | 'load' | 'road' | 'season';

export interface Item {
  id: string;
  group: Group;
  season?: Season[];
  length?: Length[];
}

export const GROUPS: Group[] = ['before', 'load', 'road', 'season'];
export const SHORT_MAX_KM = 150;
export const LONG_MIN_KM = 600;

// Season from a calendar day ("YYYY-MM-DD"), read from the digits so no time zone can shift it.
export const seasonOf = (iso: string): Season | null => {
  if (!isIsoDay(iso)) return null;
  const m = Number(iso.slice(5, 7));
  if (m === 12 || m <= 2) return 'winter';
  if (m <= 5) return 'spring';
  if (m <= 8) return 'summer';
  return 'autumn';
};

export const lengthOf = (km: number): Length => (km <= SHORT_MAX_KM ? 'short' : km >= LONG_MIN_KM ? 'long' : 'medium');

const ALL: Length[] = ['short', 'medium', 'long'];
const TRIP: Length[] = ['medium', 'long'];

export const ITEMS: Item[] = [
  { id: 'tyres', group: 'before' },
  { id: 'fluids', group: 'before' },
  { id: 'lights', group: 'before' },
  { id: 'warning', group: 'before' },
  { id: 'route', group: 'before' },
  { id: 'load', group: 'load' },
  { id: 'weight', group: 'load' },
  { id: 'kit', group: 'road' },
  { id: 'water', group: 'road', length: TRIP },
  { id: 'breaks', group: 'road', length: TRIP },
  { id: 'phone', group: 'road', length: TRIP },
  { id: 'brakes', group: 'road', length: TRIP },
  { id: 'service', group: 'road', length: ['long'] },
  { id: 'spare', group: 'road', length: ['long'] },
  { id: 'garage', group: 'road', length: ['long'] },
  { id: 'summerCool', group: 'season', season: ['summer'] },
  { id: 'summerChild', group: 'season', season: ['summer'], length: ALL },
  { id: 'winterBattery', group: 'season', season: ['winter'] },
  { id: 'winterKit', group: 'season', season: ['winter'] },
  { id: 'winterTread', group: 'season', season: ['winter'] },
  { id: 'springDust', group: 'season', season: ['spring'] },
  { id: 'autumnRain', group: 'season', season: ['autumn'] },
  { id: 'autumnLight', group: 'season', season: ['autumn'] },
];

export const applies = (item: Item, season: Season, length: Length): boolean =>
  (!item.season || item.season.includes(season)) && (!item.length || item.length.includes(length));

export const buildList = (season: Season, length: Length): { group: Group; items: Item[] }[] =>
  GROUPS.map((group) => ({ group, items: ITEMS.filter((i) => i.group === group && applies(i, season, length)) }))
    .filter((g) => g.items.length > 0);
