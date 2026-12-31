/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Smartphone, WifiOff, MessageSquareWarning } from 'lucide-react';
import type { CountryCode, GlobalCurrency, ManualOverrides, MarketSnapshot, RankingDisplayMode } from './types/rates';
import type { AppTab, BeachesResponse, MascotCharacter, WeatherResponse } from './types/travel';
import {
  BASELINE_SNAPSHOT,
  COUNTRIES,
  buildComparison,
  formatClockHHMM,
  formatMoney,
  formatRelativeTime,
  getCountryConfig,
  sanitizeBrlAmount,
} from './utils/rates';
import {
  buildWhatsAppShareMessage,
  buildWhatsAppShareUrl,
  getShareUrl,
  getTabSeoMeta,
} from './utils/share';
import {
  fetchLiveRates,
  loadCachedSnapshot,
  loadManualOverrides,
  loadSavedCountry,
  loadStickyAdDismissed,
  saveCountry,
  saveManualOverrides,
  saveStickyAdDismissed,
} from './services/rateApi';
import {
  fetchBeaches,
  fetchWeather,
  loadCachedBeaches,
  loadCachedWeather,
  loadSavedMascot,
  loadSavedWeatherLocation,
  saveMascot,
  saveWeatherLocation,
} from './services/travelApi';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { Header } from './components/Header';
import { CalculatorCard } from './components/CalculatorCard';
import { HeroWinnerCard } from './components/HeroWinnerCard';
import { RankingList } from './components/RankingList';
import { TravelGuide } from './components/TravelGuide';
import { BeachesView } from './components/BeachesView';
import { WeatherView } from './components/WeatherView';
import { AdSlot } from './components/AdSlot';
import {
  DEFAULT_SETTINGS,
  applyThemeAndMotion,
  loadSettings,
  saveSettings,
  type AppSettings,
} from './utils/settings';
import { PWAGuideModal } from './components/PWAGuideModal';
import { ReportRateModal } from './components/ReportRateModal';
import { SettingsModal } from './components/SettingsModal';

function resolveInitialCountry(): CountryCode {
  const saved = loadSavedCountry();
  if (saved && COUNTRIES.some((c) => c.code === saved)) {
    return saved as CountryCode;
  }
  return 'AR';
}

export default function App() {
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [activeTab, setActiveTab] = useState<AppTab>(() => loadSettings().defaultTab);
  const [country, setCountry] = useState<CountryCode>(resolveInitialCountry);
  const [globalCurrency, setGlobalCurrency] = useState<GlobalCurrency>(() => loadSettings().globalCurrency);
  const [brlInput, setBrlInput] = useState<string>(() => String(loadSettings().defaultBrlAmount));
  const [snapshot, setSnapshot] = useState<MarketSnapshot>(() => {
    return loadCachedSnapshot() ?? BASELINE_SNAPSHOT;
  });
  const [manualOverrides, setManualOverrides] = useState<ManualOverrides>(loadManualOverrides);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [showPWAModal, setShowPWAModal] = useState<boolean>(false);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [stickyAdClosed, setStickyAdClosed] = useState<boolean>(loadStickyAdDismissed);
  const [mascot, setMascot] = useState<MascotCharacter>(loadSavedMascot);

  // Playas state
  const [beachesData, setBeachesData] = useState<BeachesResponse | null>(loadCachedBeaches);
  const [beachesLoading, setBeachesLoading] = useState<boolean>(false);
  const [beachesError, setBeachesError] = useState<string>('');

  // Clima state
  const [weatherData, setWeatherData] = useState<WeatherResponse | null>(loadCachedWeather);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string>('');
  const [weatherTarget, setWeatherTarget] = useState<{
    lat: number;
    lng: number;
    name?: string;
    region?: string;
  }>(() => {
    const saved = loadSavedWeatherLocation();
    if (saved) return saved;
    return {
      lat: -27.5954,
      lng: -48.548,
      name: 'Florianópolis',
      region: 'SC, Brasil',
    };
  });

  const brlAmount = useMemo(() => sanitizeBrlAmount(brlInput), [brlInput]);
  const countryConfig = useMemo(
    () => getCountryConfig(country, globalCurrency),
    [country, globalCurrency],
  );

  const comparison = useMemo(
    () => buildComparison(snapshot, brlAmount, country, manualOverrides, globalCurrency),
    [snapshot, brlAmount, country, manualOverrides, globalCurrency],
  );

  const refreshRates = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const next = await fetchLiveRates(loadCachedSnapshot() ?? BASELINE_SNAPSHOT);
      setSnapshot(next);
      setNowTick(Date.now());
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const loadBeachesData = useCallback(async (forceRefresh = false) => {
    setBeachesLoading(true);
    setBeachesError('');
    try {
      const next = await fetchBeaches(forceRefresh);
      setBeachesData(next);
    } catch {
      setBeachesError('No pudimos cargar los boletines de playas ahora. Verificá tu conexión e intentá de nuevo.');
    } finally {
      setBeachesLoading(false);
    }
  }, []);

  const loadWeatherData = useCallback(
    async (lat: number, lng: number, name?: string, region?: string) => {
      setWeatherLoading(true);
      setWeatherError('');
      setWeatherTarget({ lat, lng, name, region });
      try {
        const next = await fetchWeather(lat, lng, name, region);
        setWeatherData(next);
        saveWeatherLocation({
          lat: next.lat,
          lng: next.lng,
          name: next.locationName,
          region: next.regionLabel,
        });
      } catch {
        setWeatherError('No pudimos obtener el pronóstico ahora. Verificá tu conexión o elegí otra ciudad.');
      } finally {
        setWeatherLoading(false);
      }
    },
    [],
  );

  // Initial fetch on mount & auto-refresh when regaining signal
  useEffect(() => {
    if (isOnline) {
      void refreshRates();
    }
  }, [isOnline, refreshRates]);

  // Lazy load beaches when switching to Playas tab
  useEffect(() => {
    if (activeTab === 'playas' && isOnline && !beachesData && !beachesLoading) {
      void loadBeachesData(false);
    }
  }, [activeTab, isOnline, beachesData, beachesLoading, loadBeachesData]);

  // Lazy load weather when switching to Clima tab
  useEffect(() => {
    if (activeTab === 'clima' && isOnline && !weatherData && !weatherLoading) {
      void loadWeatherData(
        weatherTarget.lat,
        weatherTarget.lng,
        weatherTarget.name,
        weatherTarget.region,
      );
    }
  }, [activeTab, isOnline, weatherData, weatherLoading, weatherTarget, loadWeatherData]);

  // Update "hace X min" clock every 30s
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Keep document title and meta description aligned with the active section
  useEffect(() => {
    const meta = getTabSeoMeta(activeTab);
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
  }, [activeTab]);

  // Apply dark mode / reduced motion immediately and listen for OS changes when set to 'system'
  useEffect(() => {
    applyThemeAndMotion(settings);
    if (settings.theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyThemeAndMotion(settings);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [settings]);

  const handleHeaderRefresh = useCallback(() => {
    if (activeTab === 'playas') {
      void loadBeachesData(true);
      return;
    }
    if (activeTab === 'clima') {
      void loadWeatherData(
        weatherTarget.lat,
        weatherTarget.lng,
        weatherTarget.name,
        weatherTarget.region,
      );
      return;
    }
    void refreshRates();
  }, [activeTab, loadBeachesData, loadWeatherData, refreshRates, weatherTarget]);

  const headerIsRefreshing =
    activeTab === 'playas' ? beachesLoading : activeTab === 'clima' ? weatherLoading : isRefreshing;

  const handleCountryChange = (next: CountryCode) => {
    setCountry(next);
    saveCountry(next);
  };

  const handleMascotChange = (next: MascotCharacter) => {
    setMascot(next);
    saveMascot(next);
  };

  const handleSaveOverride = (optionId: string, rate: number) => {
    setManualOverrides((prev) => {
      const next = { ...prev, [optionId]: rate };
      saveManualOverrides(next);
      return next;
    });
  };

  const handleResetOverride = (optionId: string) => {
    setManualOverrides((prev) => {
      const next = { ...prev };
      delete next[optionId];
      saveManualOverrides(next);
      return next;
    });
  };

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
    if (patch.globalCurrency) {
      setGlobalCurrency(patch.globalCurrency);
    }
    if (typeof patch.defaultBrlAmount === 'number') {
      setBrlInput(String(patch.defaultBrlAmount));
    }
  }, []);

  const handleResetSettings = useCallback(() => {
    const next = { ...DEFAULT_SETTINGS };
    setSettings(next);
    saveSettings(next);
    setGlobalCurrency(next.globalCurrency);
    setBrlInput(String(next.defaultBrlAmount));
  }, []);

  const handleGlobalCurrencyChange = useCallback(
    (next: GlobalCurrency) => {
      setGlobalCurrency(next);
      setSettings((prev) => {
        const updated = { ...prev, globalCurrency: next };
        saveSettings(updated);
        return updated;
      });
    },
    [],
  );

  const handleRankingDisplayModeChange = useCallback((next: RankingDisplayMode) => {
    setSettings((prev) => {
      const updated = { ...prev, rankingDisplayMode: next };
      saveSettings(updated);
      return updated;
    });
  }, []);

  const handleResetAllOverrides = useCallback(() => {
    setManualOverrides({});
    saveManualOverrides({});
  }, []);

  const handleClearCachedData = useCallback(() => {
    try {
      localStorage.removeItem('realhoy_snapshot_v1');
      localStorage.removeItem('realhoy_beaches_cache_v1');
      localStorage.removeItem('realhoy_weather_cache_v1');
    } catch {
      // Ignore storage errors
    }
    setBeachesData(null);
    setWeatherData(null);
    if (isOnline) {
      void refreshRates();
      if (activeTab === 'playas') void loadBeachesData(true);
      if (activeTab === 'clima') {
        void loadWeatherData(
          weatherTarget.lat,
          weatherTarget.lng,
          weatherTarget.name,
          weatherTarget.region,
        );
      }
    }
  }, [activeTab, isOnline, loadBeachesData, loadWeatherData, refreshRates, weatherTarget]);

  const handleDismissStickyAd = () => {
    setStickyAdClosed(true);
    saveStickyAdDismissed();
  };

  const handleInstallAction = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) setShowPWAModal(false);
      return;
    }
    setShowPWAModal(true);
  };

  const showOfflineBanner = !isOnline || snapshot.source === 'cached' || snapshot.source === 'reference';
  const updatedTimeHHMM = formatClockHHMM(snapshot.timestamp);

  const shareUrl = getShareUrl();
  const winnerRateLabel = `${formatMoney(
    comparison.winner.unitRate,
    comparison.symbol,
    comparison.locale,
    comparison.unitDecimals,
  )} ${comparison.currency}`;
  const whatsAppShareMessage = useMemo(
    () =>
      buildWhatsAppShareMessage({
        tab: activeTab,
        winnerName: comparison.winner.name,
        unitRateLabel: winnerRateLabel,
        url: shareUrl,
      }),
    [activeTab, comparison.winner.name, winnerRateLabel, shareUrl],
  );
  const whatsAppCambioUrl = useMemo(
    () =>
      buildWhatsAppShareUrl(
        buildWhatsAppShareMessage({
          tab: 'cambio',
          winnerName: comparison.winner.name,
          unitRateLabel: winnerRateLabel,
          url: shareUrl,
        }),
      ),
    [comparison.winner.name, winnerRateLabel, shareUrl],
  );

  return (
    <div id="inicio" className="min-h-screen bg-[#FAF9F6] dark:bg-[#0E1110] text-[#1C1917] dark:text-[#F3F4F2] flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        country={country}
        onCountryChange={handleCountryChange}
        lastUpdated={snapshot.timestamp}
        nowTick={nowTick}
        isRefreshing={headerIsRefreshing}
        onRefresh={handleHeaderRefresh}
        shareMessage={whatsAppShareMessage}
        onOpenSettings={() => setShowSettingsModal(true)}
      />

      {/* Offline / Cached Quote Ribbon */}
      {showOfflineBanner && activeTab === 'cambio' && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-[#F59E0B]/30 bg-[#FEF3C7] dark:bg-[#2A2210] text-[#92400E] dark:text-[#FCD34D]"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium">
            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {snapshot.source === 'reference' && isOnline
                ? `Sin respuesta de APIs • Mostrando referencia estimada (${updatedTimeHHMM})`
                : `Modo sin conexión • Mostrando cotización de las ${updatedTimeHHMM}`}
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-4 pt-4 sm:px-6 sm:pt-5 lg:px-8 ${
          stickyAdClosed ? 'pb-12' : 'pb-24'
        }`}
      >
        {activeTab === 'cambio' && (
          <>
            {/* Editorial Greeting Row + Discreet Save-to-Phone CTA */}
            <div className="mb-4 sm:mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#006B3F] dark:text-[#34D399]">
                  Tu cambio inteligente en Brasil
                  <span className="sm:hidden text-[#57534E] dark:text-[#A3ACA6] font-normal font-tabular">
                    {' '}· {formatRelativeTime(snapshot.timestamp, nowTick)}
                  </span>
                </p>
                <h1 className="mt-0.5 font-display text-2xl sm:text-[1.85rem] font-extrabold tracking-tight text-[#1C1917] dark:text-[#F3F4F2] [text-wrap:balance]">
                  {countryConfig.greeting}
                </h1>
              </div>

              {!isInstalled && (
                <button
                  type="button"
                  onClick={handleInstallAction}
                  className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] px-4 py-2 text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#F3F4F2] shadow-[0_1px_2px_rgba(28,25,23,0.04)] transition-colors hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45 hover:text-[#006B3F] dark:hover:text-[#34D399] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] whitespace-nowrap shrink-0"
                >
                  <Smartphone className="h-4 w-4 text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
                  <span>Guardar en mi celular (Sin descargar nada)</span>
                </button>
              )}
            </div>

            {/* Desktop 2-column editorial layout / Mobile linear priority flow */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6 items-start">
              {/* Left Column (Primary Action & Hero) */}
              <div className="space-y-4 lg:col-span-5">
                <CalculatorCard
                  brlInput={brlInput}
                  brlAmount={brlAmount}
                  onInputChange={setBrlInput}
                  onSelectPreset={(val) => setBrlInput(String(val))}
                  countryConfig={countryConfig}
                  globalCurrency={globalCurrency}
                  onGlobalCurrencyChange={handleGlobalCurrencyChange}
                  snapshot={snapshot}
                />

                <HeroWinnerCard
                  comparison={comparison}
                  brlAmount={brlAmount}
                  countryConfig={countryConfig}
                  character={mascot}
                  onCharacterChange={handleMascotChange}
                />

                <a
                  href={whatsAppCambioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#15803D] px-4 py-3 text-center text-sm font-bold text-white shadow-[0_6px_18px_-8px_rgba(21,128,61,0.55)] transition-colors hover:bg-[#166534] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#0E1110]"
                >
                  <span aria-hidden="true">📲</span>
                  <span>Compartir con mi grupo de viaje por WhatsApp</span>
                </a>

                {/* Ad Slot 300x250 right below HeroWinnerCard (between best option and list on mobile) */}
                <AdSlot id="ad-slot-middle" variant="rectangle" />
              </div>

              {/* Right Column (Comparative Ranking) */}
              <div className="space-y-5 lg:col-span-7">
                <RankingList
                  comparison={comparison}
                  brlAmount={brlAmount}
                  isArgentina={country === 'AR'}
                  displayMode={settings.rankingDisplayMode}
                  onDisplayModeChange={handleRankingDisplayModeChange}
                  onSaveOverride={handleSaveOverride}
                  onResetOverride={handleResetOverride}
                />

                {/* Travel Guide */}
                <TravelGuide />

                {/* Native Banner placed below content so it never sits between Hero and Ranking */}
                <AdSlot id="ad-slot-top" variant="horizontal" />
              </div>
            </div>
          </>
        )}

        {activeTab === 'playas' && (
          <BeachesView
            data={beachesData}
            loading={beachesLoading}
            error={beachesError}
            onRetry={() => void loadBeachesData(true)}
          />
        )}

        {activeTab === 'clima' && (
          <WeatherView
            weather={weatherData}
            loading={weatherLoading}
            error={weatherError}
            character={mascot}
            onCharacterChange={handleMascotChange}
            temperatureUnit={settings.temperatureUnit}
            onSelectLocation={(lat, lng, name, region) =>
              void loadWeatherData(lat, lng, name, region)
            }
            onOpenPlayas={() => setActiveTab('playas')}
          />
        )}
      </main>

      {/* Footer */}
      <footer
        className={`border-t border-[#E7E5E4] dark:border-[#2A332E] bg-white/70 dark:bg-[#121614] ${
          stickyAdClosed ? 'pb-8' : 'pb-20'
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl space-y-1.5">
            <p className="font-display text-sm font-extrabold text-[#1C1917] dark:text-[#F3F4F2]">
              Brasil Hoy<span className="text-[#F59E0B]">.</span>
            </p>
            <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A3ACA6]">
              Cotizaciones orientativas de APIs públicas (DolarApi, CriptoYa Pix, Binance y Open
              Exchange Rates). Estado de playas basado en boletines oficiales (IMA-SC, INEMA-BA y
              PraiaLimpa.net), mapa gratuito con OpenStreetMap/Leaflet y clima vía Open-Meteo. No
              brindamos asesoramiento financiero ni solicitamos claves bancarias.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] px-4 py-2 text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#F3F4F2] transition-colors hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45 hover:text-[#006B3F] dark:hover:text-[#34D399] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] whitespace-nowrap"
            >
              <MessageSquareWarning className="h-4 w-4 text-[#D97706] dark:text-[#FBBF24]" aria-hidden="true" />
              <span>¿Viste otra cotización hoy? Reportar valor</span>
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallAction}
                className="text-xs font-semibold text-[#006B3F] dark:text-[#34D399] hover:underline underline-offset-2 sm:text-right"
              >
                Agregar a la pantalla de inicio
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Ad Slot 3: Sticky discreet bottom banner */}
      {!stickyAdClosed && (
        <AdSlot
          id="ad-slot-sticky"
          variant="sticky"
          onClose={handleDismissStickyAd}
        />
      )}

      {/* PWA Install 2-step Guide Modal */}
      <PWAGuideModal
        open={showPWAModal}
        onClose={() => setShowPWAModal(false)}
        isInstallable={isInstallable}
        isIOS={isIOS}
        onInstallClick={handleInstallAction}
      />

      {/* User Report Modal */}
      <ReportRateModal
        open={showReportModal}
        onClose={() => setShowReportModal(false)}
        countryConfig={countryConfig}
        walletNames={comparison.options.map((o) => o.name)}
      />

      {/* Settings & Dark Mode Modal */}
      <SettingsModal
        open={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetSettings={handleResetSettings}
        country={country}
        onCountryChange={handleCountryChange}
        mascot={mascot}
        onMascotChange={handleMascotChange}
        manualOverrideCount={Object.keys(manualOverrides).length}
        onResetAllOverrides={handleResetAllOverrides}
        onClearCachedData={handleClearCachedData}
      />
    </div>
  );
}
