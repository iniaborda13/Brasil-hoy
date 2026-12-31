import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { CountryConfig, GlobalCurrency, MarketSnapshot } from '../types/rates';
import { QUICK_BRL_AMOUNTS, formatMoney } from '../utils/rates';

interface CalculatorCardProps {
  brlInput: string;
  brlAmount: number;
  onInputChange: (val: string) => void;
  onSelectPreset: (val: number) => void;
  countryConfig: CountryConfig;
  globalCurrency: GlobalCurrency;
  onGlobalCurrencyChange: (c: GlobalCurrency) => void;
  snapshot: MarketSnapshot;
}

export function CalculatorCard({
  brlInput,
  brlAmount,
  onInputChange,
  onSelectPreset,
  countryConfig,
  globalCurrency,
  onGlobalCurrencyChange,
  snapshot,
}: CalculatorCardProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState]);

  const scrollPresets = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(160, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section
      aria-labelledby="calc-heading"
      className="rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] p-4 sm:p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)] dark:shadow-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <label
          id="calc-heading"
          htmlFor="brl-amount-input"
          className="font-display text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F3F4F2]"
        >
          Monto a pagar en Brasil (R$)
        </label>

        {countryConfig.code === 'GLOBAL' && (
          <div
            role="group"
            aria-label="Moneda global"
            className="inline-flex items-center rounded-lg bg-[#FAF9F6] dark:bg-[#0E1110] p-1 border border-[#E7E5E4] dark:border-[#2A332E]"
          >
            {(['USD', 'EUR'] as GlobalCurrency[]).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => onGlobalCurrencyChange(cur)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  globalCurrency === cur
                    ? 'bg-white dark:bg-[#1F2622] text-[#006B3F] dark:text-[#34D399] shadow-sm'
                    : 'text-[#57534E] dark:text-[#A3ACA6] hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
                }`}
              >
                {cur}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main fintech numeric input */}
      <div className="relative flex items-center rounded-2xl border-2 border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#0E1110] px-4 py-3 transition-colors focus-within:border-[#006B3F] dark:focus-within:border-[#34D399] focus-within:bg-white dark:focus-within:bg-[#121714]">
        <span
          className="mr-3 select-none font-display text-2xl sm:text-3xl font-extrabold text-[#006B3F] dark:text-[#34D399]"
          aria-hidden="true"
        >
          R$
        </span>
        <input
          id="brl-amount-input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="100"
          value={brlInput}
          onChange={(e) => {
            const next = e.target.value.replace(/[^0-9.,]/g, '');
            onInputChange(next);
          }}
          className="w-full bg-transparent font-display font-tabular text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1C1917] dark:text-[#F3F4F2] placeholder:text-[#A8A29E] dark:placeholder:text-[#5E6862] focus:outline-none"
        />
        {brlInput.length > 0 && (
          <button
            type="button"
            onClick={() => onInputChange('')}
            aria-label="Limpiar monto en reales"
            className="ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#78716C] dark:text-[#A3ACA6] transition-colors hover:bg-[#E7E5E4]/60 dark:hover:bg-[#242D28] hover:text-[#1C1917] dark:hover:text-[#F3F4F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Horizontally scrollable quick preset strip (R$ 1 principal → R$ 500) */}
      <div className="mt-3.5 relative flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => scrollPresets(-1)}
          disabled={!canScrollLeft}
          aria-label="Deslizar montos hacia la izquierda"
          className="hidden sm:inline-flex h-9 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] text-[#57534E] dark:text-[#A3ACA6] transition-colors hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/50 hover:text-[#006B3F] dark:hover:text-[#34D399] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative min-w-0 flex-1">
          <div
            ref={scrollerRef}
            onScroll={updateScrollState}
            role="group"
            aria-label="Montos rápidos en reales"
            className="flex items-center gap-2 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar py-0.5 px-0.5"
          >
            {QUICK_BRL_AMOUNTS.map((preset) => {
              const isActive = Math.abs(brlAmount - preset) < 0.001;
              const isPrimary = preset === 1;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  aria-pressed={isActive}
                  className={`min-h-[42px] shrink-0 snap-start rounded-xl border px-3.5 text-xs sm:text-sm font-bold font-tabular transition-all duration-150 whitespace-nowrap active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
                    isActive
                      ? 'border-[#006B3F] bg-[#006B3F] text-white shadow-sm'
                      : isPrimary
                        ? 'border-[#006B3F]/45 dark:border-[#34D399]/40 bg-[#E8F3EE]/70 dark:bg-[#143024] text-[#006B3F] dark:text-[#6EE7B7] hover:border-[#006B3F] dark:hover:border-[#34D399] hover:bg-[#E8F3EE] dark:hover:bg-[#193D2E]'
                        : 'border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#1F2622] text-[#1C1917] dark:text-[#E5E9E6] hover:border-[#006B3F]/40 dark:hover:border-[#34D399]/45 hover:bg-[#E8F3EE]/60 dark:hover:bg-[#143024]/70'
                  }`}
                >
                  R$ {preset}
                </button>
              );
            })}
          </div>
          {canScrollLeft && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-white dark:from-[#161B18] to-transparent"
            />
          )}
          {canScrollRight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white dark:from-[#161B18] to-transparent"
            />
          )}
        </div>

        <button
          type="button"
          onClick={() => scrollPresets(1)}
          disabled={!canScrollRight}
          aria-label="Deslizar montos hacia la derecha"
          className="hidden sm:inline-flex h-9 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] text-[#57534E] dark:text-[#A3ACA6] transition-colors hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/50 hover:text-[#006B3F] dark:hover:text-[#34D399] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399]"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Compact reference rates line (zero orphan separators) */}
      <div className="mt-3.5 pt-3 border-t border-[#E7E5E4] dark:border-[#2A332E] grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-between gap-x-4 gap-y-1.5 text-xs text-[#57534E] dark:text-[#A3ACA6] font-tabular">
        {countryConfig.code === 'AR' ? (
          <>
            <span className="whitespace-nowrap">
              Oficial <strong className="font-semibold text-[#1C1917] dark:text-[#F3F4F2]">{formatMoney(snapshot.dolar.oficial, '$', 'es-AR', 0)}</strong>
            </span>
            <span className="whitespace-nowrap">
              MEP <strong className="font-semibold text-[#1C1917] dark:text-[#F3F4F2]">{formatMoney(snapshot.dolar.mep, '$', 'es-AR', 0)}</strong>
            </span>
            <span className="whitespace-nowrap">
              Tarjeta <strong className="font-semibold text-[#1C1917] dark:text-[#F3F4F2]">{formatMoney(snapshot.dolar.tarjeta, '$', 'es-AR', 0)}</strong>
            </span>
            <span className="whitespace-nowrap">
              USD/BRL <strong className="font-semibold text-[#1C1917] dark:text-[#F3F4F2]">{snapshot.usdBrl.toFixed(2)}</strong>
            </span>
          </>
        ) : (
          <>
            <span className="whitespace-nowrap">
              USD/BRL <strong className="font-semibold text-[#1C1917] dark:text-[#F3F4F2]">{snapshot.usdBrl.toFixed(2)}</strong>
            </span>
            <span className="whitespace-nowrap">
              USDT/BRL <strong className="font-semibold text-[#1C1917] dark:text-[#F3F4F2]">{snapshot.usdtBrl.toFixed(2)}</strong>
            </span>
            <span className="whitespace-nowrap">
              Moneda <strong className="font-semibold text-[#1C1917] dark:text-[#F3F4F2]">{countryConfig.currency}</strong>
            </span>
          </>
        )}
      </div>
    </section>
  );
}
