import { defineStore } from 'pinia';

type Palette = { key: string; name: string; primary: string; accent: string };

const DEFAULT_PALETTES: Palette[] = [
  { key: 'violet', name: 'Violet', primary: '#6d28d9', accent: '#06b6d4' },
  { key: 'indigo', name: 'Indigo', primary: '#4f46e5', accent: '#0891b2' },
  { key: 'teal', name: 'Teal', primary: '#0ea5a4', accent: '#7c3aed' },
];

const THEME_KEY = 'app-theme';
const PALETTE_KEY = 'app-palette';
const CUSTOM_PALETTES_KEY = 'app-custom-palettes';

function applyCssVars(primary: string, accent: string) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--primary', primary);
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--q-color-primary', primary);
  root.style.setProperty('--q-color-secondary', accent);
}

function makeKey(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `p-${Date.now()}`;
}

export const useThemeStore = defineStore('theme', {
  state: () => ({
    current: (typeof window !== 'undefined' && (localStorage.getItem(THEME_KEY) as 'light' | 'dark')) || 'light',
    palettes: (() => {
      try {
        const raw = typeof window !== 'undefined' ? localStorage.getItem(CUSTOM_PALETTES_KEY) : null;
        const custom = raw ? (JSON.parse(raw) as Palette[]) : [];
        return [...DEFAULT_PALETTES, ...custom];
      } catch {
        return [...DEFAULT_PALETTES];
      }
    })(),
    currentPalette: (typeof window !== 'undefined' ? localStorage.getItem(PALETTE_KEY) : null) ?? (DEFAULT_PALETTES[0] && DEFAULT_PALETTES[0].key),
  }),

  getters: {
    isDark: (s) => s.current === 'dark',
    defaultKeys: () => DEFAULT_PALETTES.map((p) => p.key),
  },

  actions: {
    apply(t: 'light' | 'dark') {
      if (typeof document === 'undefined') return;
      if (t === 'dark') document.documentElement.classList.add('theme--dark');
      else document.documentElement.classList.remove('theme--dark');
      try { localStorage.setItem(THEME_KEY, t); } catch { void 0; }
      this.current = t;
    },

    toggle() {
      this.apply(this.current === 'dark' ? 'light' : 'dark');
    },

    setPalette(key: string) {
      const p = this.palettes.find((x) => x.key === key) ?? this.palettes[0];
      if (!p) return;
      this.currentPalette = p.key;
      try { localStorage.setItem(PALETTE_KEY, p.key); } catch { void 0; }
      applyCssVars(p.primary, p.accent);
    },

    // Returns true when added, false when rejected (duplicate name/key)
    // Accepts optional `key` to allow restoring a previously-removed palette
    addPalette(payload: { name: string; primary: string; accent: string; key?: string }) {
      const key = payload.key ?? makeKey(payload.name);
      const normalized = payload.name.trim().toLowerCase();
      // prevent duplicate by key or by name (case-insensitive)
      if (this.palettes.find((pl) => pl.key === key || pl.name.trim().toLowerCase() === normalized)) {
        return false;
      }
      const p: Palette = { key, name: payload.name.trim(), primary: payload.primary, accent: payload.accent };
      this.palettes.push(p);
      try {
        const customs = this.palettes.filter((pl) => !DEFAULT_PALETTES.find((d) => d.key === pl.key));
        localStorage.setItem(CUSTOM_PALETTES_KEY, JSON.stringify(customs));
      } catch { void 0; }
      this.setPalette(p.key);
      return true;
    },

    // Removes a custom palette and returns the removed Palette or null if not removed.
    removePalette(key: string) {
      // only remove if it's not a default palette
      if (DEFAULT_PALETTES.find((d) => d.key === key)) return null;
      const idx = this.palettes.findIndex((p) => p.key === key);
      if (idx === -1) return null;
      const removed = this.palettes.splice(idx, 1)[0];
      try {
        const customs = this.palettes.filter((pl) => !DEFAULT_PALETTES.find((d) => d.key === pl.key));
        localStorage.setItem(CUSTOM_PALETTES_KEY, JSON.stringify(customs));
      } catch { void 0; }
      if (this.currentPalette === key) {
        const fallback = this.palettes[0];
        if (fallback) this.setPalette(fallback.key);
      }
      return removed;
    },

    isCustom(key: string) {
      return !DEFAULT_PALETTES.find((d) => d.key === key);
    },
  },
});
