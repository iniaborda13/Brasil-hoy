export type AppTab = 'cambio' | 'playas' | 'clima';

export type MascotCharacter = 'neymar' | 'messi' | 'paredes';

export type BeachStatus = 'propria' | 'impropria' | 'indisponivel';

export interface BeachPoint {
  id: string;
  name: string;
  city: string;
  state: string;
  stateName: string;
  locationRef: string;
  status: BeachStatus;
  lat: number | null;
  lng: number | null;
  updatedAt: string;
  agency: string;
  officialUrl: string;
  coordPrecision?: 'exact' | 'city';
}

export interface BeachCitySummary {
  name: string;
  total: number;
  proprias: number;
  improprias: number;
  indisponiveis: number;
  lat?: number | null;
  lng?: number | null;
  beaches: BeachPoint[];
}

export interface BeachStateSummary {
  uf: string;
  name: string;
  slug: string;
  agency: string;
  officialUrl: string;
  hasExactGps: boolean;
  hubLat: number | null;
  hubLng: number | null;
  updatedAt: string;
  total: number;
  proprias: number;
  improprias: number;
  indisponiveis: number;
  cities: BeachCitySummary[];
}

export interface BeachesResponse {
  fetchedAt: number;
  states: BeachStateSummary[];
  exactPoints: BeachPoint[];
  totals: {
    states: number;
    points: number;
    proprias: number;
    improprias: number;
    indisponiveis: number;
  };
  sourcesFailed: string[];
}

export interface WeatherCurrent {
  time: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  uvIndex: number;
  precipitation: number;
  weatherCode: number;
  isDay: boolean;
}

export interface WeatherHourlyItem {
  time: string;
  hourLabel: string;
  temperature: number;
  uvIndex: number;
  precipitationProbability: number;
  weatherCode: number;
}

export interface WeatherDailyItem {
  date: string;
  dayLabel: string;
  tempMax: number;
  tempMin: number;
  uvIndexMax: number;
  precipitationProbabilityMax: number;
  sunrise: string;
  sunset: string;
  weatherCode: number;
}

export interface WeatherResponse {
  locationName: string;
  regionLabel: string;
  lat: number;
  lng: number;
  timezone: string;
  fetchedAt: number;
  current: WeatherCurrent;
  hourly: WeatherHourlyItem[];
  daily: WeatherDailyItem[];
}

export interface GeocodeResult {
  id: number;
  name: string;
  admin1?: string;
  country?: string;
  countryCode?: string;
  lat: number;
  lng: number;
}

export type TipSeverity = 'info' | 'caution' | 'alert' | 'good';

export interface TravelTip {
  id: string;
  icon: 'sun' | 'jacket' | 'rain' | 'water' | 'wind' | 'beach' | 'moon';
  severity: TipSeverity;
  title: string;
  detail: string;
}
