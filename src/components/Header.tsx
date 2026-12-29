import { RefreshCw, ChevronDown, ArrowLeftRight, Waves, CloudSun } from 'lucide-react';
import { RealHoyLogo } from './RealHoyLogo';
import type { CountryCode } from '../types/rates';
import type { AppTab } from '../types/travel';
import { COUNTRIES, formatRelativeTime } from '../utils/rates';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  country: CountryCode;
  onCountryChange: (code: CountryCode) => void;
  lastUpdated: number;
  nowTick: number;
  isRefreshing: boolean;
  onRefresh: () => void;
}

const NAV_TABS: Array<{ id: AppTab; label: string; Icon: typeof ArrowLeftRight }> = [
  { id: 'cambio', label: 'Cambio', Icon: ArrowLeftRight },
  { id: 'playas', label: 'Playas', Icon: Waves },
  { id: 'clima', label: 'Clima', Icon: CloudSun },
];

export function Header({
  activeTab,
  onTabChange,
  country,
  onCountryChange,
  lastUpdated,
  nowTick,
  isRefreshing,
  onRefresh,
}: HeaderProps) {
  const activeCountry = COUNTRIES.find((c) => c.code === country) ?? COUNTRIES[0];
  const relLabel = formatRelativeTime(lastUpdated, nowTick);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E7E5E4] bg-[#FAF9F6]/94 backdrop-blur-md">
      <div className="copacabana-pattern">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Top row */}
          <div className="flex items-center justify-between gap-3 py-2 sm:py-2.5">
            {/* Zone 1: Brand mark */}
            <button
              type="button"
              onClick={() => onTabChange('cambio')}
              aria-label="Brasil Hoy inicio"
              className="rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] shrink-0"
            >
              <RealHoyLogo />
            </button>

            {/* Zone 2 (Desktop): Main 3-section navigation */}
            <nav
              aria-label="Secciones principales"
              className="hidden md:flex items-center gap-1 rounded-2xl border border-[#E7E5E4] bg-white/90 p-1"
            >
              {NAV_TABS.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onTabChange(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] ${
                      isActive
                        ? 'bg-[#006B3F] text-white shadow-sm'
                        : 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#1C1917]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Refresh + Country selector */}
            <div className="flex items-center gap-2 shrink-0">
              {activeTab === 'cambio' && (
                <span
                  className="hidden lg:inline text-xs font-medium text-[#57534E] whitespace-nowrap font-tabular"
                  aria-live="polite"
                >
                  Actualizado {relLabel}
                </span>
              )}

              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                aria-label={
                  activeTab === 'cambio'
                    ? 'Actualizar cotizaciones ahora'
                    : activeTab === 'playas'
                      ? 'Actualizar estado de playas'
                      : 'Actualizar clima ahora'
                }
                title={`Actualizado ${relLabel}`}
                className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-[#E7E5E4] bg-white text-[#1C1917] transition-colors duration-150 hover:border-[#006B3F]/40 hover:text-[#006B3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] disabled:opacity-60 active:scale-95"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-[#006B3F]' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {activeTab === 'cambio' && (
                <div className="relative shrink-0">
                  <label htmlFor="country-selector" className="sr-only">
                    Seleccionar país y moneda
                  </label>
                  <select
                    id="country-selector"
                    value={country}
                    onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                    aria-label="Seleccionar país y moneda"
                    className="h-9 sm:h-10 appearance-none rounded-full border border-[#E7E5E4] bg-white pl-3 pr-7 sm:pl-3.5 sm:pr-8 text-xs sm:text-sm font-semibold text-[#1C1917] transition-colors duration-150 hover:border-[#006B3F]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] cursor-pointer whitespace-nowrap"
                  >
                    {COUNTRIES.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.flag} {item.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-2 sm:right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#57534E]"
                    aria-hidden="true"
                  />
                  <span className="sr-only">{activeCountry.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Mobile compact navigation bar */}
          <nav
            aria-label="Secciones principales móvil"
            className="flex md:hidden items-center gap-1 pb-2"
          >
            {NAV_TABS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] ${
                    isActive
                      ? 'bg-[#006B3F] text-white'
                      : 'bg-white text-[#57534E] border border-[#E7E5E4]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
