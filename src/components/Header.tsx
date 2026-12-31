import { useEffect, useRef, useState } from 'react';
import {
  RefreshCw,
  ChevronDown,
  ArrowLeftRight,
  Waves,
  CloudSun,
  Share2,
  Check,
  Settings,
} from 'lucide-react';
import { RealHoyLogo } from './RealHoyLogo';
import type { CountryCode } from '../types/rates';
import type { AppTab } from '../types/travel';
import { COUNTRIES, formatRelativeTime } from '../utils/rates';
import { getShareUrl, getTabSeoMeta } from '../utils/share';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  country: CountryCode;
  onCountryChange: (code: CountryCode) => void;
  lastUpdated: number;
  nowTick: number;
  isRefreshing: boolean;
  onRefresh: () => void;
  shareMessage: string;
  onOpenSettings: () => void;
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
  shareMessage,
  onOpenSettings,
}: HeaderProps) {
  const activeCountry = COUNTRIES.find((c) => c.code === country) ?? COUNTRIES[0];
  const relLabel = formatRelativeTime(lastUpdated, nowTick);
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const handleShare = async () => {
    const url = getShareUrl();
    const { title } = getTabSeoMeta(activeTab);

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text: shareMessage, url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const area = document.createElement('textarea');
        area.value = url;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopied(true);
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6]/94 dark:bg-[#0E1110]/94 backdrop-blur-md">
      <div className="copacabana-pattern">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6 lg:px-8">
          {/* Top row */}
          <div className="flex items-center justify-between gap-2 sm:gap-3 py-2 sm:py-2.5">
            {/* Zone 1: Brand mark */}
            <button
              type="button"
              onClick={() => onTabChange('cambio')}
              aria-label="Brasil Hoy inicio"
              className="rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#0E1110] shrink-0"
            >
              <RealHoyLogo />
            </button>

            {/* Zone 2 (Desktop): Main 3-section navigation */}
            <nav
              aria-label="Secciones principales"
              className="hidden md:flex items-center gap-1 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white/90 dark:bg-[#161B18]/90 p-1"
            >
              {NAV_TABS.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onTabChange(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
                      isActive
                        ? 'bg-[#006B3F] text-white shadow-sm'
                        : 'text-[#57534E] dark:text-[#A3ACA6] hover:bg-[#FAF9F6] dark:hover:bg-[#1F2622] hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Refresh + Country selector + Share + Settings */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {activeTab === 'cambio' && (
                <span
                  className="hidden lg:inline text-xs font-medium text-[#57534E] dark:text-[#A3ACA6] whitespace-nowrap font-tabular"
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
                className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] text-[#1C1917] dark:text-[#F3F4F2] transition-colors duration-150 hover:border-[#006B3F]/40 dark:hover:border-[#34D399]/50 hover:text-[#006B3F] dark:hover:text-[#34D399] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] disabled:opacity-60 active:scale-95"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-[#006B3F] dark:text-[#34D399]' : ''}`}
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
                    className={`h-9 sm:h-10 ${
                      country === 'GLOBAL' ? 'w-[88px]' : 'w-[66px]'
                    } sm:w-auto appearance-none rounded-full border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] pl-2.5 pr-6 sm:pl-3.5 sm:pr-8 text-xs sm:text-sm font-semibold text-transparent sm:text-[#1C1917] sm:dark:text-[#F3F4F2] transition-colors duration-150 hover:border-[#006B3F]/40 dark:hover:border-[#34D399]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] cursor-pointer whitespace-nowrap`}
                  >
                    {COUNTRIES.map((item) => (
                      <option
                        key={item.code}
                        value={item.code}
                        className="bg-white dark:bg-[#161B18] text-[#1C1917] dark:text-[#F3F4F2]"
                      >
                        {item.flag} {item.name}
                      </option>
                    ))}
                  </select>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none sm:hidden absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#1C1917] dark:text-[#F3F4F2] whitespace-nowrap"
                  >
                    {activeCountry.flag} {activeCountry.shortLabel}
                  </span>
                  <ChevronDown
                    className="pointer-events-none absolute right-1.5 sm:right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#57534E] dark:text-[#A3ACA6]"
                    aria-hidden="true"
                  />
                  <span className="sr-only">{activeCountry.name}</span>
                </div>
              )}

              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => void handleShare()}
                  aria-label="Compartir Brasil Hoy"
                  title="Compartir Brasil Hoy"
                  className={`inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] active:scale-95 ${
                    copied
                      ? 'border-[#15803D] dark:border-[#34D399] text-[#15803D] dark:text-[#6EE7B7] bg-[#F0FDF4] dark:bg-[#143024]'
                      : 'border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] text-[#1C1917] dark:text-[#F3F4F2] hover:border-[#006B3F]/40 dark:hover:border-[#34D399]/50 hover:text-[#006B3F] dark:hover:text-[#34D399]'
                  }`}
                >
                  {copied ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                {copied && (
                  <span
                    role="status"
                    aria-live="polite"
                    className="absolute right-0 top-full z-40 mt-1.5 whitespace-nowrap rounded-lg bg-[#1C1917] dark:bg-[#F3F4F2] px-2.5 py-1 text-[11px] font-semibold text-white dark:text-[#1C1917] shadow-md"
                  >
                    Link copiado para compartir
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Configuración"
                title="Configuración y modo oscuro"
                className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] text-[#1C1917] dark:text-[#F3F4F2] transition-colors duration-150 hover:border-[#006B3F]/40 dark:hover:border-[#34D399]/50 hover:text-[#006B3F] dark:hover:text-[#34D399] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] active:scale-95"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </button>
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
                  className={`flex-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
                    isActive
                      ? 'bg-[#006B3F] text-white'
                      : 'bg-white dark:bg-[#161B18] text-[#57534E] dark:text-[#A3ACA6] border border-[#E7E5E4] dark:border-[#2A332E]'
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
