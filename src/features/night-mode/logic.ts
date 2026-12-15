// Night mode: which theme to show. Pure rules only; no DOM, no storage.

export type Theme = 'light' | 'dark';

export const STORE_KEY = 'sarhan:theme';

// Only the two known values count. Anything else in storage means "no choice made".
export const parseStored = (raw: unknown): Theme | null => (raw === 'light' || raw === 'dark' ? raw : null);

// A saved choice wins. With no choice the page follows the device setting.
export const resolveTheme = (stored: Theme | null, systemDark: boolean): Theme => stored ?? (systemDark ? 'dark' : 'light');

export const toggled = (current: Theme): Theme => (current === 'dark' ? 'light' : 'dark');
