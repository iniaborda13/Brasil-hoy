import { useState } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Loader2,
  LocateFixed,
  Moon,
  Search,
  Shirt,
  Sun,
  Sunrise,
  Sunset,
  Umbrella,
  Waves,
  Wind,
} from 'lucide-react';
import type { GeocodeResult, MascotCharacter, TravelTip, WeatherResponse } from '../types/travel';
import {
  POPULAR_BRAZIL_CITIES,
  buildTravelTips,
  describeWeatherCode,
  getUvCategory,
  getWeatherMoodMeta,
} from '../utils/weatherTips';
import { formatTemperature, type TemperatureUnit } from '../utils/settings';
import { searchCities } from '../services/travelApi';
import { NeymarCelebracion } from './NeymarCelebracion';
import { MessiCelebracion } from './MessiCelebracion';
import { ParedesCelebracion } from './ParedesCelebracion';
import { CharacterSelectorMenu } from './CharacterSelectorMenu';

interface WeatherViewProps {
  weather: WeatherResponse | null;
  loading: boolean;
  error: string;
  character: MascotCharacter;
  onCharacterChange: (next: MascotCharacter) => void;
  temperatureUnit: TemperatureUnit;
  onSelectLocation: (lat: number, lng: number, name?: string, region?: string) => void;
  onOpenPlayas?: () => void;
}

function WeatherGlyph({ code, isDay, className }: { code: number; isDay?: boolean; className?: string }) {
  const info = describeWeatherCode(code, isDay);
  if (info.kind === 'storm') return <CloudLightning className={className} aria-hidden="true" />;
  if (info.kind === 'rain') return <CloudRain className={className} aria-hidden="true" />;
  if (info.kind === 'drizzle') return <CloudDrizzle className={className} aria-hidden="true" />;
  if (info.kind === 'fog') return <CloudFog className={className} aria-hidden="true" />;
  if (info.kind === 'cloudy') return <Cloud className={className} aria-hidden="true" />;
  if (info.kind === 'partly') return <CloudSun className={className} aria-hidden="true" />;
  return isDay === false ? (
    <Moon className={className} aria-hidden="true" />
  ) : (
    <Sun className={className} aria-hidden="true" />
  );
}

function TipIcon({ icon }: { icon: TravelTip['icon'] }) {
  if (icon === 'sun') return <Sun className="h-4.5 w-4.5" aria-hidden="true" />;
  if (icon === 'jacket') return <Shirt className="h-4.5 w-4.5" aria-hidden="true" />;
  if (icon === 'rain') return <Umbrella className="h-4.5 w-4.5" aria-hidden="true" />;
  if (icon === 'water') return <Droplets className="h-4.5 w-4.5" aria-hidden="true" />;
  if (icon === 'wind') return <Wind className="h-4.5 w-4.5" aria-hidden="true" />;
  if (icon === 'moon') return <Moon className="h-4.5 w-4.5" aria-hidden="true" />;
  return <Waves className="h-4.5 w-4.5" aria-hidden="true" />;
}

function getTipClasses(severity: TravelTip['severity']) {
  if (severity === 'alert') {
    return {
      card: 'border-[#FECACA] dark:border-[#F87171]/35 bg-[#FEF2F2] dark:bg-[#2A1516]',
      iconWrap: 'bg-[#DC2626] text-white',
      title: 'text-[#991B1B] dark:text-[#FCA5A5]',
    };
  }
  if (severity === 'caution') {
    return {
      card: 'border-[#FDE68A] dark:border-[#F59E0B]/30 bg-[#FEF3C7]/65 dark:bg-[#2A2210]',
      iconWrap: 'bg-[#D97706] text-white',
      title: 'text-[#92400E] dark:text-[#FCD34D]',
    };
  }
  if (severity === 'good') {
    return {
      card: 'border-[#BBF7D0] dark:border-[#34D399]/30 bg-[#E8F3EE]/70 dark:bg-[#11251B]',
      iconWrap: 'bg-[#006B3F] text-white',
      title: 'text-[#004D2D] dark:text-[#6EE7B7]',
    };
  }
  return {
    card: 'border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622]',
    iconWrap: 'bg-[#1C1917] dark:bg-[#2A332E] text-white',
    title: 'text-[#1C1917] dark:text-[#F3F4F2]',
  };
}

export function WeatherView({
  weather,
  loading,
  error,
  character,
  onCharacterChange,
  temperatureUnit,
  onSelectLocation,
  onOpenPlayas,
}: WeatherViewProps) {
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoMsg, setGeoMsg] = useState('');
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodeResult[]>([]);
  const [searching, setSearching] = useState(false);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoMsg('Tu navegador no permite obtener la ubicación. Elegí una ciudad abajo.');
      return;
    }
    setGeoLoading(true);
    setGeoMsg('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        onSelectLocation(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        setGeoLoading(false);
        setGeoMsg('No pudimos acceder a tu ubicación. Verificá los permisos o elegí tu ciudad abajo.');
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 5 * 60_000 },
    );
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchText.trim().length < 2) return;
    setSearching(true);
    setGeoMsg('');
    try {
      const results = await searchCities(searchText);
      setSearchResults(results);
      if (results.length === 0) {
        setGeoMsg('No encontramos esa ciudad. Probá con otro nombre.');
      }
    } finally {
      setSearching(false);
    }
  };

  const tips = weather ? buildTravelTips(weather, temperatureUnit) : [];
  const uvMeta = weather ? getUvCategory(weather.current.uvIndex) : null;
  const condition = weather ? describeWeatherCode(weather.current.weatherCode, weather.current.isDay) : null;
  const moodMeta = weather
    ? getWeatherMoodMeta(weather.current.weatherCode, weather.current.isDay, character)
    : null;
  const todayDaily = weather?.daily[0];

  return (
    <div className="space-y-5">
      {/* Header + GPS CTA */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-[#006B3F] dark:text-[#34D399]">
            Pronóstico y cuidados para salir
          </p>
          <h1 className="mt-0.5 font-display text-2xl sm:text-[1.85rem] font-extrabold tracking-tight text-[#1C1917] dark:text-[#F3F4F2] [text-wrap:balance]">
            Clima en tu destino y qué llevar hoy
          </h1>
        </div>

        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={geoLoading}
          className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-2xl bg-[#006B3F] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#005230] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {geoLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{geoLoading ? 'Ubicando…' : 'Usar mi ubicación'}</span>
        </button>
      </div>

      {/* City Search + Quick Brazil Destinations */}
      <div className="rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] p-4 sm:p-5 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C] dark:text-[#8B9690]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                if (!e.target.value.trim()) setSearchResults([]);
              }}
              placeholder="Buscá tu ciudad (ej. Búzios, Bombinhas, Florianópolis)…"
              aria-label="Buscar ciudad para ver el clima"
              className="h-11 w-full rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#0E1110] pl-10 pr-4 text-sm text-[#1C1917] dark:text-[#F3F4F2] placeholder:text-[#78716C] dark:placeholder:text-[#6B756F] focus:border-[#006B3F] dark:focus:border-[#34D399] focus:bg-white dark:focus:bg-[#121714] focus:outline-none focus:ring-2 focus:ring-[#006B3F]/20"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="min-h-[44px] rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#1F2622] px-4 text-sm font-semibold text-[#1C1917] dark:text-[#F3F4F2] hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45 hover:text-[#006B3F] dark:hover:text-[#34D399] whitespace-nowrap"
          >
            {searching ? '…' : 'Buscar'}
          </button>
        </form>

        {geoMsg && (
          <p className="text-xs font-medium text-[#92400E] dark:text-[#FCD34D]" role="status">
            {geoMsg}
          </p>
        )}

        {searchResults.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {searchResults.map((res) => (
              <button
                key={`${res.id}-${res.lat}`}
                type="button"
                onClick={() => {
                  const region = [res.admin1, res.country].filter(Boolean).join(', ');
                  onSelectLocation(res.lat, res.lng, res.name, region);
                  setSearchResults([]);
                  setSearchText('');
                }}
                className="min-h-[36px] rounded-xl border border-[#006B3F]/40 dark:border-[#34D399]/40 bg-[#E8F3EE] dark:bg-[#143024] px-3 py-1 text-xs font-semibold text-[#006B3F] dark:text-[#6EE7B7] hover:bg-[#006B3F] hover:text-white transition-colors"
              >
                {res.name}
                {res.admin1 ? `, ${res.admin1}` : ''}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {POPULAR_BRAZIL_CITIES.map((city) => {
            const isSelected = weather?.locationName === city.name;
            return (
              <button
                key={city.name}
                type="button"
                onClick={() => onSelectLocation(city.lat, city.lng, city.name, `${city.state}, Brasil`)}
                className={`min-h-[32px] rounded-xl px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#006B3F] text-white'
                    : 'border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#1F2622] text-[#57534E] dark:text-[#A3ACA6] hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45 hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
                }`}
              >
                {city.name}
              </button>
            );
          })}
        </div>
      </div>

      {loading && !weather && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] px-6 py-14 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-[#1C1917] dark:text-[#F3F4F2]">Cargando pronóstico actual…</p>
        </div>
      )}

      {!loading && error && !weather && (
        <div className="rounded-3xl border border-[#FECACA] dark:border-[#7F1D1D]/60 bg-[#FEF2F2] dark:bg-[#2A1516] p-6 text-center text-sm font-semibold text-[#991B1B] dark:text-[#FCA5A5]">
          {error}
        </div>
      )}

      {weather && condition && uvMeta && (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
            {/* Hero Current Weather Card */}
            <section className="lg:col-span-5 rounded-3xl bg-[#006B3F] p-5 sm:p-6 text-white shadow-sm copacabana-pattern-dark flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#FDE68A]">{weather.regionLabel}</p>
                  <h2 className="mt-0.5 font-display text-2xl font-extrabold leading-tight">
                    {weather.locationName}
                  </h2>
                  <p className="mt-0.5 text-sm text-white/85">{condition.label}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <CharacterSelectorMenu value={character} onChange={onCharacterChange} />
                  <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                    <WeatherGlyph
                      code={weather.current.weatherCode}
                      isDay={weather.current.isDay}
                      className="h-6 w-6 text-[#FBBF24]"
                    />
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-white/15 pt-3.5">
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-5xl font-extrabold font-tabular leading-none">
                      {formatTemperature(weather.current.temperature, temperatureUnit)}
                    </p>
                    <p className="mt-1.5 text-xs text-white/85 font-tabular">
                      Sensación térmica {formatTemperature(weather.current.feelsLike, temperatureUnit)}{temperatureUnit}
                    </p>
                    {moodMeta && (
                      <p className="mt-2 inline-block text-xs font-semibold text-[#FDE68A]">
                        {moodMeta.caption}
                      </p>
                    )}
                  </div>
                  {moodMeta &&
                    (character === 'messi' ? (
                      <MessiCelebracion
                        mood={moodMeta.mood}
                        title={moodMeta.ariaLabel}
                        className="-mb-1"
                      />
                    ) : character === 'paredes' ? (
                      <ParedesCelebracion
                        mood={moodMeta.mood}
                        title={moodMeta.ariaLabel}
                        className="-mb-1"
                      />
                    ) : (
                      <NeymarCelebracion
                        mood={moodMeta.mood}
                        title={moodMeta.ariaLabel}
                        className="-mb-1"
                      />
                    ))}
                </div>

                {todayDaily && (
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-white/85 font-tabular">
                    <p>
                      Máx <strong>{formatTemperature(todayDaily.tempMax, temperatureUnit)}</strong> · Mín{' '}
                      <strong>{formatTemperature(todayDaily.tempMin, temperatureUnit)}</strong>
                    </p>
                    <p className="inline-flex items-center gap-1">
                      <Sunrise className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                      {todayDaily.sunrise} ·{' '}
                      <Sunset className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                      {todayDaily.sunset}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-black/15 p-3 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-white/75">Índice UV</p>
                  <p className="mt-0.5 font-display text-base font-extrabold font-tabular text-[#FDE68A]">
                    {weather.current.uvIndex.toFixed(1)}
                  </p>
                  <p className="text-[11px] text-white/85">{uvMeta.label}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-white/75">Viento</p>
                  <p className="mt-0.5 font-display text-base font-extrabold font-tabular">
                    {Math.round(weather.current.windSpeed)} km/h
                  </p>
                  <p className="text-[11px] text-white/85">Superficie</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-white/75">Humedad</p>
                  <p className="mt-0.5 font-display text-base font-extrabold font-tabular">
                    {Math.round(weather.current.humidity)}%
                  </p>
                  <p className="text-[11px] text-white/85">Ambiente</p>
                </div>
              </div>
            </section>

            {/* Smart Recommendations Card */}
            <section
              aria-labelledby="tips-heading"
              className="lg:col-span-7 rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <h2 id="tips-heading" className="font-display text-lg font-bold text-[#1C1917] dark:text-[#F3F4F2]">
                  Recomendaciones para salir ahora
                </h2>
                <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#A3ACA6]">
                  Sugerencias automáticas según radiación UV, temperatura nocturna, viento y lluvia.
                </p>

                <div className="mt-4 space-y-2.5">
                  {tips.map((tip) => {
                    const styles = getTipClasses(tip.severity);
                    return (
                      <div
                        key={tip.id}
                        className={`flex items-start gap-3 rounded-2xl border p-3.5 ${styles.card}`}
                      >
                        <span
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${styles.iconWrap}`}
                        >
                          <TipIcon icon={tip.icon} />
                        </span>
                        <div className="min-w-0">
                          <p className={`font-display text-sm font-bold leading-tight ${styles.title}`}>
                            {tip.title}
                          </p>
                          <p className="mt-1 text-xs sm:text-sm leading-snug text-[#44403C] dark:text-[#CBD3CE]">
                            {tip.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {onOpenPlayas && (
                <button
                  type="button"
                  onClick={onOpenPlayas}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#1F2622] px-4 py-3 text-left transition-colors hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45 hover:bg-[#E8F3EE]/50 dark:hover:bg-[#143024] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#006B3F]/10 dark:bg-[#143024] text-[#006B3F] dark:text-[#34D399]">
                      <Waves className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#1C1917] dark:text-[#F3F4F2]">
                        ¿Vas a la playa hoy?
                      </p>
                      <p className="text-[11px] sm:text-xs text-[#57534E] dark:text-[#A3ACA6]">
                        Revisá en el mapa qué playas tienen bandera roja antes de meterte al mar.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#006B3F] dark:text-[#34D399] whitespace-nowrap shrink-0">
                    Ver Playas →
                  </span>
                </button>
              )}
            </section>
          </div>

          {/* Hourly Forecast Strip */}
          <section className="rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] p-5 sm:p-6">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F3F4F2]">
              Próximas horas
            </h2>
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2">
              {weather.hourly.slice(0, 12).map((item) => (
                <div
                  key={item.time}
                  className="min-w-[78px] shrink-0 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#1F2622] px-2.5 py-3 text-center font-tabular"
                >
                  <p className="text-[11px] font-semibold text-[#57534E] dark:text-[#A3ACA6]">{item.hourLabel}</p>
                  <WeatherGlyph
                    code={item.weatherCode}
                    className="mx-auto my-2 h-5 w-5 text-[#006B3F] dark:text-[#34D399]"
                  />
                  <p className="font-display text-sm font-extrabold text-[#1C1917] dark:text-[#F3F4F2]">
                    {formatTemperature(item.temperature, temperatureUnit)}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-[#0284C7] dark:text-[#38BDF8]">
                    {Math.round(item.precipitationProbability)}% ll.
                  </p>
                  <p className={`text-[10px] font-semibold ${getUvCategory(item.uvIndex).colorClass}`}>
                    UV {Math.round(item.uvIndex)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 5-day Forecast */}
          <section className="rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] overflow-hidden">
            <div className="border-b border-[#E7E5E4] dark:border-[#2A332E] px-5 py-4 sm:px-6">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F3F4F2]">
                Próximos días
              </h2>
            </div>
            <ul className="divide-y divide-[#E7E5E4] dark:divide-[#2A332E]">
              {weather.daily.map((d) => {
                const dayUv = getUvCategory(d.uvIndexMax);
                return (
                  <li
                    key={d.date}
                    className="flex items-center justify-between gap-3 px-5 py-3 sm:px-6 font-tabular"
                  >
                    <div className="flex items-center gap-3 min-w-[110px]">
                      <WeatherGlyph code={d.weatherCode} className="h-5 w-5 text-[#006B3F] dark:text-[#34D399]" />
                      <span className="text-sm font-semibold text-[#1C1917] dark:text-[#F3F4F2] capitalize">
                        {d.dayLabel}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8]">
                      {Math.round(d.precipitationProbabilityMax)}% lluvia
                    </span>
                    <span className={`hidden sm:inline text-xs font-semibold ${dayUv.colorClass}`}>
                      UV máx {Math.round(d.uvIndexMax)}
                    </span>
                    <span className="text-sm font-bold text-[#1C1917] dark:text-[#F3F4F2]">
                      {formatTemperature(d.tempMax, temperatureUnit)}{' '}
                      <span className="font-normal text-[#78716C] dark:text-[#8B9690]">
                        {formatTemperature(d.tempMin, temperatureUnit)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6]/60 dark:bg-[#121614] px-5 py-2.5 text-[11px] text-[#57534E] dark:text-[#A3ACA6]">
              Datos meteorológicos en vivo de Open-Meteo. Recordá activar tu ubicación para ver el pronóstico exacto donde estés.
            </div>
          </section>
        </>
      )}
    </div>
  );
}
