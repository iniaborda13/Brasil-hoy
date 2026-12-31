import { useEffect, useRef } from 'react';
import {
  X,
  Sun,
  Moon,
  Monitor,
  Globe2,
  Sparkles,
  Thermometer,
  LayoutList,
  Compass,
  RotateCcw,
  Trash2,
  Wallet,
  ChevronDown,
} from 'lucide-react';
import type { CountryCode, GlobalCurrency, RankingDisplayMode } from '../types/rates';
import type { AppTab, MascotCharacter } from '../types/travel';
import { COUNTRIES } from '../utils/rates';
import {
  ALLOWED_DEFAULT_AMOUNTS,
  type AppSettings,
  type MotionPreference,
  type TemperatureUnit,
  type ThemePreference,
} from '../utils/settings';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetSettings: () => void;
  country: CountryCode;
  onCountryChange: (code: CountryCode) => void;
  mascot: MascotCharacter;
  onMascotChange: (next: MascotCharacter) => void;
  manualOverrideCount: number;
  onResetAllOverrides: () => void;
  onClearCachedData: () => void;
}

const THEME_OPTIONS: Array<{ id: ThemePreference; label: string; Icon: typeof Sun }> = [
  { id: 'light', label: 'Claro', Icon: Sun },
  { id: 'dark', label: 'Oscuro', Icon: Moon },
  { id: 'system', label: 'Auto', Icon: Monitor },
];

const TAB_OPTIONS: Array<{ id: AppTab; label: string }> = [
  { id: 'cambio', label: 'Cambio' },
  { id: 'playas', label: 'Playas' },
  { id: 'clima', label: 'Clima' },
];

const MASCOT_OPTIONS: Array<{ id: MascotCharacter; label: string }> = [
  { id: 'neymar', label: 'Neymar' },
  { id: 'messi', label: 'Messi' },
  { id: 'paredes', label: 'Paredes' },
];

const DISPLAY_MODE_OPTIONS: Array<{ id: RankingDisplayMode; label: string }> = [
  { id: 'unit', label: 'Precio 1 R$' },
  { id: 'total', label: 'Total del monto' },
];

const TEMP_UNIT_OPTIONS: Array<{ id: TemperatureUnit; label: string }> = [
  { id: 'C', label: '°C (Celsius)' },
  { id: 'F', label: '°F (Fahrenheit)' },
];

const MOTION_OPTIONS: Array<{ id: MotionPreference; label: string }> = [
  { id: 'system', label: 'Normal' },
  { id: 'reduced', label: 'Pausar animaciones' },
];

function SegmentedRow<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ id: T; label: string }>;
  onChange: (next: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap gap-1.5 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#0E1110] p-1"
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`min-h-[38px] flex-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
              active
                ? 'bg-[#006B3F] text-white shadow-sm'
                : 'text-[#57534E] dark:text-[#A3ACA6] hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function SettingsModal({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onResetSettings,
  country,
  onCountryChange,
  mascot,
  onMascotChange,
  manualOverrideCount,
  onResetAllOverrides,
  onClearCachedData,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="settings-modal-title"
      className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#161B18] p-0 text-[#1C1917] dark:text-[#F3F4F2] shadow-2xl sm:inset-auto sm:m-auto sm:w-[calc(100%-2rem)] sm:max-w-lg sm:rounded-3xl"
    >
      <div className="flex max-h-[88vh] flex-col">
        {/* Grab handle on mobile */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <span className="h-1.5 w-10 rounded-full bg-[#D6D3D1] dark:bg-[#3A453F]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] px-5 py-4 sm:rounded-t-3xl shrink-0">
          <div>
            <h2
              id="settings-modal-title"
              className="font-display text-lg font-extrabold tracking-tight text-[#1C1917] dark:text-[#F3F4F2]"
            >
              Configuración
            </h2>
            <p className="text-xs text-[#57534E] dark:text-[#A3ACA6]">
              Personalizá tu experiencia en Brasil Hoy. Se guarda en este dispositivo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar configuración"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#57534E] dark:text-[#A3ACA6] transition-colors hover:bg-[#E7E5E4]/60 dark:hover:bg-[#242D28] hover:text-[#1C1917] dark:hover:text-[#F3F4F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399]"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Apariencia / Modo Oscuro */}
          <section aria-labelledby="settings-theme-heading" className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
              <h3
                id="settings-theme-heading"
                className="font-display text-sm font-bold text-[#1C1917] dark:text-[#F3F4F2]"
              >
                Apariencia
              </h3>
            </div>
            <div
              role="group"
              aria-label="Tema de la aplicación"
              className="grid grid-cols-3 gap-2"
            >
              {THEME_OPTIONS.map(({ id, label, Icon }) => {
                const active = settings.theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdateSettings({ theme: id })}
                    className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl border px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
                      active
                        ? 'border-[#006B3F] dark:border-[#34D399] bg-[#E8F3EE] dark:bg-[#143024] text-[#006B3F] dark:text-[#6EE7B7]'
                        : 'border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] text-[#57534E] dark:text-[#A3ACA6] hover:border-[#006B3F]/40 dark:hover:border-[#34D399]/40'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-[#E7E5E4] dark:border-[#2A332E]" />

          {/* País y moneda */}
          <section aria-labelledby="settings-region-heading" className="space-y-3">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
              <h3
                id="settings-region-heading"
                className="font-display text-sm font-bold text-[#1C1917] dark:text-[#F3F4F2]"
              >
                País y moneda
              </h3>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="settings-country"
                className="block text-xs font-medium text-[#57534E] dark:text-[#A3ACA6]"
              >
                Comparar el real frente a
              </label>
              <div className="relative">
                <select
                  id="settings-country"
                  value={country}
                  onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                  className="h-11 w-full appearance-none rounded-xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] pl-3 pr-10 text-sm font-semibold text-[#1C1917] dark:text-[#F3F4F2] focus:border-[#006B3F] dark:focus:border-[#34D399] focus:outline-none focus:ring-2 focus:ring-[#006B3F]/20 cursor-pointer"
                >
                  {COUNTRIES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.flag} {item.name} ({item.currency})
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#A3ACA6]"
                  aria-hidden="true"
                />
              </div>
            </div>

            {country === 'GLOBAL' && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#57534E] dark:text-[#A3ACA6]">
                  Moneda global
                </p>
                <SegmentedRow<GlobalCurrency>
                  label="Moneda global"
                  value={settings.globalCurrency}
                  options={[
                    { id: 'USD', label: 'Dólar (USD)' },
                    { id: 'EUR', label: 'Euro (EUR)' },
                  ]}
                  onChange={(globalCurrency) => onUpdateSettings({ globalCurrency })}
                />
              </div>
            )}
          </section>

          <hr className="border-[#E7E5E4] dark:border-[#2A332E]" />

          {/* Calculadora y Ranking */}
          <section aria-labelledby="settings-calc-heading" className="space-y-3">
            <div className="flex items-center gap-2">
              <LayoutList className="h-4 w-4 text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
              <h3
                id="settings-calc-heading"
                className="font-display text-sm font-bold text-[#1C1917] dark:text-[#F3F4F2]"
              >
                Cambio y ranking
              </h3>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#57534E] dark:text-[#A3ACA6]">
                Monto inicial en reales (R$)
              </p>
              <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Monto inicial en reales">
                {ALLOWED_DEFAULT_AMOUNTS.map((amt) => {
                  const active = settings.defaultBrlAmount === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdateSettings({ defaultBrlAmount: amt })}
                      className={`min-h-[38px] rounded-xl border text-xs font-bold font-tabular transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
                        active
                          ? 'border-[#006B3F] bg-[#006B3F] text-white'
                          : 'border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] text-[#1C1917] dark:text-[#E5E9E6] hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45'
                      }`}
                    >
                      {amt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#57534E] dark:text-[#A3ACA6]">
                Vista destacada en el ranking
              </p>
              <SegmentedRow<RankingDisplayMode>
                label="Vista destacada en el ranking"
                value={settings.rankingDisplayMode}
                options={DISPLAY_MODE_OPTIONS}
                onChange={(rankingDisplayMode) => onUpdateSettings({ rankingDisplayMode })}
              />
            </div>
          </section>

          <hr className="border-[#E7E5E4] dark:border-[#2A332E]" />

          {/* Inicio, Clima y Personaje */}
          <section aria-labelledby="settings-travel-heading" className="space-y-3">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
              <h3
                id="settings-travel-heading"
                className="font-display text-sm font-bold text-[#1C1917] dark:text-[#F3F4F2]"
              >
                Viaje y pantalla inicial
              </h3>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#57534E] dark:text-[#A3ACA6]">
                Sección que se abre primero
              </p>
              <SegmentedRow<AppTab>
                label="Sección inicial al abrir"
                value={settings.defaultTab}
                options={TAB_OPTIONS}
                onChange={(defaultTab) => onUpdateSettings({ defaultTab })}
              />
            </div>

            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#57534E] dark:text-[#A3ACA6]">
                <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unidad de temperatura en Clima</span>
              </p>
              <SegmentedRow<TemperatureUnit>
                label="Unidad de temperatura"
                value={settings.temperatureUnit}
                options={TEMP_UNIT_OPTIONS}
                onChange={(temperatureUnit) => onUpdateSettings({ temperatureUnit })}
              />
            </div>

            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#57534E] dark:text-[#A3ACA6]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Personaje animado</span>
              </p>
              <SegmentedRow<MascotCharacter>
                label="Personaje animado"
                value={mascot}
                options={MASCOT_OPTIONS}
                onChange={onMascotChange}
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#57534E] dark:text-[#A3ACA6]">
                Animaciones (útil para ahorrar batería en la playa)
              </p>
              <SegmentedRow<MotionPreference>
                label="Preferencia de animaciones"
                value={settings.motionPreference}
                options={MOTION_OPTIONS}
                onChange={(motionPreference) => onUpdateSettings({ motionPreference })}
              />
            </div>
          </section>

          <hr className="border-[#E7E5E4] dark:border-[#2A332E]" />

          {/* Datos locales */}
          <section aria-labelledby="settings-data-heading" className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
              <h3
                id="settings-data-heading"
                className="font-display text-sm font-bold text-[#1C1917] dark:text-[#F3F4F2]"
              >
                Datos y restablecimiento
              </h3>
            </div>

            <div className="space-y-2">
              {manualOverrideCount > 0 && (
                <button
                  type="button"
                  onClick={onResetAllOverrides}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#F3F4F2] transition-colors hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45"
                >
                  <span className="inline-flex items-center gap-2">
                    <RotateCcw className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                    <span>Quitar ajustes manuales de cotización</span>
                  </span>
                  <span className="text-xs font-bold text-[#78716C] dark:text-[#A3ACA6] font-tabular">
                    {manualOverrideCount}
                  </span>
                </button>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={onResetSettings}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] px-3 py-2 text-xs font-semibold text-[#57534E] dark:text-[#A3ACA6] transition-colors hover:text-[#1C1917] dark:hover:text-[#F3F4F2]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Restablecer ajustes</span>
                </button>
                <button
                  type="button"
                  onClick={onClearCachedData}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-[#FECACA] dark:border-[#7F1D1D]/60 bg-[#FEF2F2] dark:bg-[#2A1516] px-3 py-2 text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] transition-colors hover:bg-[#FEE2E2] dark:hover:bg-[#3A1B1D]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Actualizar caché local</span>
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Pinned Footer */}
        <div className="border-t border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] px-5 py-3.5 sm:rounded-b-3xl shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] rounded-2xl bg-[#006B3F] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#005230] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399]"
          >
            Listo
          </button>
        </div>
      </div>
    </dialog>
  );
}
