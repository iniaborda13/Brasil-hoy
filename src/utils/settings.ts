import type { CountryCode, GlobalCurrency, RankingDisplayMode } from '../types/rates';
import type { AppTab, MascotCharacter } from '../types/travel';

export type ThemePreference = 'light' | 'dark' | 'system';
export type TemperatureUnit = 'C' | 'F';
export type MotionPreference = 'system' | 'reduced';

export interface AppSettings {
  theme: ThemePreference;
  defaultTab: AppTab;
  defaultBrlAmount: number;
  rankingDisplayMode: RankingDisplayMode;
  temperatureUnit: TemperatureUnit;
  globalCurrency: GlobalCurrency;
  motionPreference: MotionPreference;
}

export const SETTINGS_STORAGE_KEY = 'realhoy_settings_v1';

export const ALLOWED_DEFAULT_AMOUNTS = [1, 10, 50, 100, 300, 500] as const;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  defaultTab: 'cambio',
  defaultBrlAmount: 100,
  rankingDisplayMode: 'unit',
  temperatureUnit: 'C',
  globalCurrency: 'USD',
  motionPreference: 'system',
};

const VALID_THEMES: readonly ThemePreference[] = ['light', 'dark', 'system'];
const VALID_TABS: readonly AppTab[] = ['cambio', 'playas', 'clima'];
const VALID_DISPLAY_MODES: readonly RankingDisplayMode[] = ['unit', 'total'];
const VALID_TEMP_UNITS: readonly TemperatureUnit[] = ['C', 'F'];
const VALID_GLOBAL_CURRENCIES: readonly GlobalCurrency[] = ['USD', 'EUR'];
const VALID_MOTION: readonly MotionPreference[] = ['system', 'reduced'];

export function sanitizeSettings(raw: unknown): AppSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  const obj = raw as Record<string, unknown>;

  const theme: ThemePreference = VALID_THEMES.includes(obj.theme as ThemePreference)
    ? (obj.theme as ThemePreference)
    : DEFAULT_SETTINGS.theme;

  const defaultTab: AppTab = VALID_TABS.includes(obj.defaultTab as AppTab)
    ? (obj.defaultTab as AppTab)
    : DEFAULT_SETTINGS.defaultTab;

  const numAmount = typeof obj.defaultBrlAmount === 'number' ? obj.defaultBrlAmount : NaN;
  const defaultBrlAmount =
    Number.isFinite(numAmount) && numAmount >= 1 && numAmount <= 1_000_000
      ? Math.round(numAmount)
      : DEFAULT_SETTINGS.defaultBrlAmount;

  const rankingDisplayMode: RankingDisplayMode = VALID_DISPLAY_MODES.includes(
    obj.rankingDisplayMode as RankingDisplayMode,
  )
    ? (obj.rankingDisplayMode as RankingDisplayMode)
    : DEFAULT_SETTINGS.rankingDisplayMode;

  const temperatureUnit: TemperatureUnit = VALID_TEMP_UNITS.includes(
    obj.temperatureUnit as TemperatureUnit,
  )
    ? (obj.temperatureUnit as TemperatureUnit)
    : DEFAULT_SETTINGS.temperatureUnit;

  const globalCurrency: GlobalCurrency = VALID_GLOBAL_CURRENCIES.includes(
    obj.globalCurrency as GlobalCurrency,
  )
    ? (obj.globalCurrency as GlobalCurrency)
    : DEFAULT_SETTINGS.globalCurrency;

  const motionPreference: MotionPreference = VALID_MOTION.includes(
    obj.motionPreference as MotionPreference,
  )
    ? (obj.motionPreference as MotionPreference)
    : DEFAULT_SETTINGS.motionPreference;

  return {
    theme,
    defaultTab,
    defaultBrlAmount,
    rankingDisplayMode,
    temperatureUnit,
    globalCurrency,
    motionPreference,
  };
}

export function resolveIsDark(theme: ThemePreference, systemPrefersDark: boolean): boolean {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return systemPrefersDark;
}

export function convertTemperature(tempC: number, unit: TemperatureUnit): number {
  const safe = Number.isFinite(tempC) ? tempC : 0;
  if (unit === 'F') {
    return (safe * 9) / 5 + 32;
  }
  return safe;
}

export function formatTemperature(tempC: number, unit: TemperatureUnit): string {
  return `${Math.round(convertTemperature(tempC, unit))}°`;
}

export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyThemeAndMotion(settings: AppSettings): boolean {
  if (typeof document === 'undefined') return false;
  const systemPrefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = resolveIsDark(settings.theme, systemPrefersDark);
  const root = document.documentElement;
  root.classList.toggle('dark', isDark);
  root.classList.toggle('reduce-motion', settings.motionPreference === 'reduced');
  root.style.colorScheme = isDark ? 'dark' : 'light';

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', isDark ? '#0E1110' : '#006B3F');
  }
  return isDark;
}

export interface SettingsModalBindings {
  settings: AppSettings;
  country: CountryCode;
  mascot: MascotCharacter;
  manualOverrideCount: number;
}
