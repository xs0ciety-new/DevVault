import { create } from 'zustand';
import type { UserPreferences, WorkspaceTab } from '../types';
import {
  applyThemeTokens,
  clearLocalStorageData,
  DEFAULT_PREFS,
  loadFavorites,
  loadPrefs,
  loadRecents,
  loadTabs,
  saveFavorites,
  savePrefs,
  saveRecents,
  saveTabs,
} from '../services/storage';
import { clearAllDB } from '../services/db';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error';
}

interface AppState {
  prefs: UserPreferences;
  favorites: string[];
  recents: string[];
  openTabIds: string[];
  tabDrafts: Record<string, WorkspaceTab>;
  commandPaletteOpen: boolean;
  mobileDrawerOpen: boolean;
  isOffline: boolean;
  toasts: ToastMessage[];

  updatePrefs: (patch: Partial<UserPreferences>) => void;
  resetPrefs: () => void;
  toggleFavorite: (toolId: string) => void;
  recordRecent: (toolId: string) => void;
  openTab: (toolId: string) => void;
  closeTab: (toolId: string) => void;
  saveTabDraft: (toolId: string, draft: WorkspaceTab) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setMobileDrawerOpen: (open: boolean) => void;
  setOffline: (offline: boolean) => void;
  pushToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  clearAllData: () => Promise<void>;
}

const initialPrefs = loadPrefs();
if (typeof document !== 'undefined') {
  applyThemeTokens(initialPrefs);
}

export const useAppStore = create<AppState>((set, get) => ({
  prefs: initialPrefs,
  favorites: loadFavorites(),
  recents: loadRecents(),
  openTabIds: loadTabs(),
  tabDrafts: {},
  commandPaletteOpen: false,
  mobileDrawerOpen: false,
  isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
  toasts: [],

  updatePrefs: (patch) => {
    const next = { ...get().prefs, ...patch };
    savePrefs(next);
    applyThemeTokens(next);
    set({ prefs: next });
  },

  resetPrefs: () => {
    savePrefs(DEFAULT_PREFS);
    applyThemeTokens(DEFAULT_PREFS);
    set({ prefs: DEFAULT_PREFS });
  },

  toggleFavorite: (toolId) => {
    const current = get().favorites;
    const exists = current.includes(toolId);
    const next = exists ? current.filter((id) => id !== toolId) : [toolId, ...current];
    saveFavorites(next);
    set({ favorites: next });
    get().pushToast(exists ? 'Removed from favorites' : 'Added to favorites', 'info');
  },

  recordRecent: (toolId) => {
    const next = [toolId, ...get().recents.filter((id) => id !== toolId)].slice(0, 12);
    saveRecents(next);
    set({ recents: next });
  },

  openTab: (toolId) => {
    const current = get().openTabIds;
    if (!current.includes(toolId)) {
      const next = [...current, toolId].slice(-8);
      saveTabs(next);
      set({ openTabIds: next });
    }
  },

  closeTab: (toolId) => {
    const next = get().openTabIds.filter((id) => id !== toolId);
    saveTabs(next);
    set((state) => {
      const nextDrafts = { ...state.tabDrafts };
      delete nextDrafts[toolId];
      return { openTabIds: next, tabDrafts: nextDrafts };
    });
  },

  saveTabDraft: (toolId, draft) => {
    set((state) => ({
      tabDrafts: { ...state.tabDrafts, [toolId]: draft },
    }));
  },

  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  setMobileDrawerOpen: (open) => set({ mobileDrawerOpen: open }),
  setOffline: (offline) => set({ isOffline: offline }),

  pushToast: (message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts.slice(-3), { id, message, type }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 2800);
  },

  dismissToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  clearAllData: async () => {
    clearLocalStorageData();
    await clearAllDB();
    applyThemeTokens(DEFAULT_PREFS);
    set({
      prefs: DEFAULT_PREFS,
      favorites: [],
      recents: [],
      openTabIds: [],
      tabDrafts: {},
    });
    get().pushToast('All local DevVault data cleared', 'info');
  },
}));
