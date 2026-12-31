import type { BeachesResponse, GeocodeResult, MascotCharacter, WeatherResponse } from '../types/travel';

const BEACH_CACHE_KEY = 'realhoy_beaches_cache_v2';
const WEATHER_CACHE_KEY = 'realhoy_weather_cache_v1';
const LAST_LOCATION_KEY = 'realhoy_weather_location_v1';
const MASCOT_KEY = 'realhoy_mascot_v1';

export interface SavedWeatherLocation {
  lat: number;
  lng: number;
  name: string;
  region: string;
}

export function loadCachedBeaches(): BeachesResponse | null {
  try {
    const raw = localStorage.getItem(BEACH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BeachesResponse;
    if (!parsed || !Array.isArray(parsed.states)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCachedBeaches(data: BeachesResponse): void {
  try {
    localStorage.setItem(BEACH_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchBeaches(forceRefresh = false): Promise<BeachesResponse> {
  const url = forceRefresh ? '/api/beaches?refresh=1' : '/api/beaches';
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as BeachesResponse;
  if (!Array.isArray(data.states) || data.states.length === 0) {
    throw new Error('Sin datos de playas');
  }
  saveCachedBeaches(data);
  return data;
}

export function loadCachedWeather(): WeatherResponse | null {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherResponse;
    if (!parsed || !parsed.current || !Number.isFinite(parsed.current.temperature)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCachedWeather(data: WeatherResponse): void {
  try {
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedWeatherLocation(): SavedWeatherLocation | null {
  try {
    const raw = localStorage.getItem(LAST_LOCATION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedWeatherLocation;
    if (parsed && Number.isFinite(parsed.lat) && Number.isFinite(parsed.lng) && parsed.name) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveWeatherLocation(loc: SavedWeatherLocation): void {
  try {
    localStorage.setItem(LAST_LOCATION_KEY, JSON.stringify(loc));
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedMascot(): MascotCharacter {
  try {
    const raw = localStorage.getItem(MASCOT_KEY);
    if (raw === 'messi' || raw === 'neymar' || raw === 'paredes') return raw;
    return 'neymar';
  } catch {
    return 'neymar';
  }
}

export function saveMascot(character: MascotCharacter): void {
  try {
    localStorage.setItem(MASCOT_KEY, character);
  } catch {
    // Ignore storage errors
  }
}

export async function fetchWeather(
  lat: number,
  lng: number,
  name?: string,
  region?: string,
): Promise<WeatherResponse> {
  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
  });
  if (name) params.set('name', name);
  if (region) params.set('region', region);

  const res = await fetch(`/api/weather?${params.toString()}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as WeatherResponse;
  if (!data.current || !Number.isFinite(data.current.temperature)) {
    throw new Error('Datos de clima inválidos');
  }
  saveCachedWeather(data);
  return data;
}

export async function searchCities(query: string): Promise<GeocodeResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const res = await fetch(`/api/geocode?q=${encodeURIComponent(trimmed)}`, {
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) return [];
  const json = (await res.json()) as { results?: GeocodeResult[] };
  return Array.isArray(json.results) ? json.results : [];
}
