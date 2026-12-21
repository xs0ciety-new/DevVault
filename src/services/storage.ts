import type { UserPreferences } from '../types';
import { StringArraySchema, UserPreferencesSchema, safeJsonParse } from './validation';

const PREFS_KEY = 'devvault:prefs:v1';
const FAVORITES_KEY = 'devvault:favorites:v1';
const RECENTS_KEY = 'devvault:recents:v1';
const TABS_KEY = 'devvault:tabs:v1';

export const DEFAULT_PREFS: UserPreferences = {
  theme: 'dark',
  accent: '#C6FF4D',
  editorFontSize: 13,
  wordWrap: true,
  lineNumbers: true,
  autoSaveHistory: true,
  autoRun: true,
  maxInputChars: 500_000,
};

export function loadPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = UserPreferencesSchema.partial().safeParse(safeJsonParse(raw, 20_000));
    if (!parsed.success) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...parsed.data };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: UserPreferences): void {
  try {
    const validated = UserPreferencesSchema.safeParse(prefs);
    if (!validated.success) return;
    localStorage.setItem(PREFS_KEY, JSON.stringify(validated.data));
  } catch {
    // Ignore quota errors
  }
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return ['json-formatter', 'jwt-decoder', 'base64-encoder', 'regex-tester'];
    const parsed = StringArraySchema.safeParse(safeJsonParse(raw, 20_000));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids.slice(0, 100)));
  } catch {
    // Ignore quota errors
  }
}

export function loadRecents(): string[] {
  try {
    const raw = localStorage.getItem(RECENTS_KEY);
    if (!raw) return [];
    const parsed = StringArraySchema.safeParse(safeJsonParse(raw, 20_000));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function saveRecents(ids: string[]): void {
  try {
    localStorage.setItem(RECENTS_KEY, JSON.stringify(ids.slice(0, 12)));
  } catch {
    // Ignore quota errors
  }
}

export function loadTabs(): string[] {
  try {
    const raw = localStorage.getItem(TABS_KEY);
    if (!raw) return [];
    const parsed = StringArraySchema.safeParse(safeJsonParse(raw, 20_000));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function saveTabs(ids: string[]): void {
  try {
    localStorage.setItem(TABS_KEY, JSON.stringify(ids.slice(0, 8)));
  } catch {
    // Ignore quota errors
  }
}

export function clearLocalStorageData(): void {
  try {
    localStorage.removeItem(PREFS_KEY);
    localStorage.removeItem(FAVORITES_KEY);
    localStorage.removeItem(RECENTS_KEY);
    localStorage.removeItem(TABS_KEY);
  } catch {
    // Ignore
  }
}

export function applyThemeTokens(prefs: UserPreferences): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', prefs.theme);
  root.style.setProperty('--dv-accent', prefs.accent);
  root.style.setProperty('--dv-font-size', `${prefs.editorFontSize}px`);

  const hoverMap: Record<string, string> = {
    '#C6FF4D': '#D6FF78',
    '#4DFFC3': '#7AFFD2',
    '#FF9D4D': '#FFB578',
    '#5CE1FF': '#88EBFF',
    '#F4F5EF': '#FFFFFF',
  };
  root.style.setProperty('--dv-accent-hover', hoverMap[prefs.accent] || prefs.accent);
}
