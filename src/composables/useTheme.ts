import { useThemeStore } from '@/stores/theme-store';

// Return the store instance so callers can access reactive properties directly.
export function useTheme() {
  return useThemeStore();
}
