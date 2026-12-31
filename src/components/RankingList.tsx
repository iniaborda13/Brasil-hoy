import { useState } from 'react';
import { Pencil, RotateCcw, Check, X, Info } from 'lucide-react';
import type {
  ComparisonResult,
  PaymentFilter,
  PaymentOption,
  RankingDisplayMode,
} from '../types/rates';
import {
  filterPaymentOptions,
  formatBrl,
  formatMoney,
  isValidPositiveRate,
} from '../utils/rates';
import { PaymentInfoModal } from './PaymentInfoModal';

interface RankingListProps {
  comparison: ComparisonResult;
  brlAmount: number;
  isArgentina: boolean;
  displayMode: RankingDisplayMode;
  onDisplayModeChange: (mode: RankingDisplayMode) => void;
  onSaveOverride: (optionId: string, rate: number) => void;
  onResetOverride: (optionId: string) => void;
}

const FILTER_TABS: Array<{ id: PaymentFilter; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'pix', label: 'Pix' },
  { id: 'card_usd', label: 'Tarjetas y USD' },
  { id: 'cash', label: 'Efectivo' },
];

function getStatusLabel(option: PaymentOption) {
  if (option.status === 'manual') {
    return {
      text: 'Personalizado',
      className: 'text-[#B45309] dark:text-[#FBBF24]',
    };
  }
  if (option.status === 'estimated') {
    return {
      text: '~ Estimado',
      className: 'text-[#78716C] dark:text-[#8B9690]',
    };
  }
  if (option.status === 'reference') {
    return {
      text: '~ Referencia',
      className: 'text-[#78716C] dark:text-[#8B9690]',
    };
  }
  return {
    text: 'En vivo',
    className: 'text-[#006B3F] dark:text-[#34D399]',
  };
}

export function RankingList({
  comparison,
  brlAmount,
  isArgentina,
  displayMode,
  onDisplayModeChange,
  onSaveOverride,
  onResetOverride,
}: RankingListProps) {
  const [activeFilter, setActiveFilter] = useState<PaymentFilter>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedInfoOption, setSelectedInfoOption] = useState<PaymentOption | null>(null);

  const visibleOptions = filterPaymentOptions(comparison.options, activeFilter);
  const availableFilters = FILTER_TABS.filter((tab) => {
    if (tab.id === 'all') return true;
    return filterPaymentOptions(comparison.options, tab.id).length > 0;
  });

  const startEditing = (opt: PaymentOption) => {
    setEditingId(opt.id);
    setDraftValue(opt.unitRate.toFixed(comparison.unitDecimals).replace('.', ','));
    setErrorMsg('');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setDraftValue('');
    setErrorMsg('');
  };

  const commitEditing = (opt: PaymentOption) => {
    const parsed = parseFloat(draftValue.trim().replace(',', '.'));
    if (!isValidPositiveRate(parsed)) {
      setErrorMsg('Ingresá un valor mayor a 0.');
      return;
    }
    onSaveOverride(opt.id, parsed);
    setEditingId(null);
    setDraftValue('');
    setErrorMsg('');
  };

  const amountLabel = formatBrl(brlAmount > 0 ? brlAmount : 0);

  return (
    <section aria-labelledby="ranking-heading" className="rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] overflow-hidden">
      <div className="px-5 py-4 sm:px-6 border-b border-[#E7E5E4] dark:border-[#2A332E] space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="ranking-heading" className="font-display text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F3F4F2]">
              Cuánto sale 1 real hoy
            </h2>
            <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A3ACA6] mt-0.5">
              {visibleOptions.length} medios ordenados del más barato al más caro ({comparison.currency})
            </p>
          </div>

          {/* Segmented toggle between 1 R$ unit price and calculator total */}
          <div
            role="group"
            aria-label="Modo de visualización del ranking"
            className="inline-flex w-fit items-center rounded-xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#0E1110] p-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => onDisplayModeChange('unit')}
              aria-pressed={displayMode === 'unit'}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
                displayMode === 'unit'
                  ? 'bg-white dark:bg-[#1F2622] text-[#006B3F] dark:text-[#34D399] shadow-sm'
                  : 'text-[#57534E] dark:text-[#A3ACA6] hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
              }`}
            >
              Precio 1 R$
            </button>
            <button
              type="button"
              onClick={() => onDisplayModeChange('total')}
              aria-pressed={displayMode === 'total'}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold font-tabular transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
                displayMode === 'total'
                  ? 'bg-white dark:bg-[#1F2622] text-[#006B3F] dark:text-[#34D399] shadow-sm'
                  : 'text-[#57534E] dark:text-[#A3ACA6] hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
              }`}
            >
              Por {amountLabel}
            </button>
          </div>
        </div>

        {/* Category filter tabs */}
        <div
          role="group"
          aria-label="Filtrar por tipo de medio de pago"
          className="flex flex-wrap items-center gap-1.5"
        >
          {availableFilters.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(tab.id)}
                className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
                  isActive
                    ? 'bg-[#006B3F] text-white'
                    : 'bg-[#FAF9F6] dark:bg-[#1F2622] text-[#57534E] dark:text-[#A3ACA6] border border-[#E7E5E4] dark:border-[#2A332E] hover:border-[#006B3F]/40 dark:hover:border-[#34D399]/45 hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <ol className="divide-y divide-[#E7E5E4] dark:divide-[#2A332E]">
        {visibleOptions.map((opt, index) => {
          const rank = index + 1;
          const isWinner = opt.id === comparison.winner.id;
          const isEditing = editingId === opt.id;
          const statusMeta = getStatusLabel(opt);

          const unitFormatted = formatMoney(
            opt.unitRate,
            comparison.symbol,
            comparison.locale,
            comparison.unitDecimals,
          );
          const totalFormatted = formatMoney(
            opt.totalCost,
            comparison.symbol,
            comparison.locale,
            comparison.decimals,
          );

          return (
            <li
              key={opt.id}
              data-testid={`ranking-row-${opt.id}`}
              className={`px-4 py-3.5 sm:px-6 transition-colors duration-150 ${
                isWinner
                  ? 'bg-[#E8F3EE]/55 dark:bg-[#11251B]'
                  : 'hover:bg-[#FAF9F6] dark:hover:bg-[#1C221E]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                {/* Left: Rank + Monogram + Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-display font-tabular w-7 shrink-0 text-sm sm:text-base font-extrabold ${
                      isWinner ? 'text-[#006B3F] dark:text-[#34D399]' : 'text-[#78716C] dark:text-[#8B9690]'
                    }`}
                    aria-label={`Puesto ${rank}`}
                  >
                    {rank}°
                  </span>

                  <div
                    className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                    style={{ backgroundColor: opt.accentColor }}
                    aria-hidden="true"
                  >
                    {opt.monogram}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="font-semibold text-sm sm:text-[15px] text-[#1C1917] dark:text-[#F3F4F2] truncate">
                        {opt.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedInfoOption(opt)}
                        aria-label={`Más información sobre ${opt.name}`}
                        title={`Más información sobre ${opt.name}`}
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#78716C] dark:text-[#8B9690] transition-colors hover:bg-[#E8F3EE] dark:hover:bg-[#143024] hover:text-[#006B3F] dark:hover:text-[#34D399] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399]"
                      >
                        <Info className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className={`text-[11px] font-semibold whitespace-nowrap ${statusMeta.className}`}>
                        {statusMeta.text}
                      </span>
                    </div>

                    {opt.perk && (
                      <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-[#006B3F] dark:text-[#6EE7B7] leading-snug">
                        {opt.perk}
                      </p>
                    )}

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#57534E] dark:text-[#A3ACA6]">
                      {displayMode === 'unit' ? (
                        <span className="font-tabular">
                          {amountLabel}: <strong className="font-semibold text-[#1C1917] dark:text-[#F3F4F2]">{totalFormatted}</strong>
                        </span>
                      ) : (
                        <span className="font-tabular">
                          1 R$ = <strong className="font-semibold text-[#1C1917] dark:text-[#F3F4F2]">{unitFormatted}</strong>
                        </span>
                      )}

                      {opt.editable && !isEditing && (
                        <>
                          <span aria-hidden="true" className="text-[#D6D3D1] dark:text-[#3A453F]">·</span>
                          <button
                            type="button"
                            onClick={() => startEditing(opt)}
                            aria-label={`Ajustar cotización de ${opt.name}`}
                            className="inline-flex items-center gap-1 font-semibold text-[#006B3F] dark:text-[#34D399] hover:text-[#005230] dark:hover:text-[#6EE7B7] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] rounded"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Ajustar</span>
                          </button>
                        </>
                      )}
                      {opt.isManualOverride && !isEditing && (
                        <>
                          <span aria-hidden="true" className="text-[#D6D3D1] dark:text-[#3A453F]">·</span>
                          <button
                            type="button"
                            onClick={() => onResetOverride(opt.id)}
                            aria-label={`Restablecer valor de ${opt.name}`}
                            className="inline-flex items-center gap-1 font-medium text-[#78716C] dark:text-[#A3ACA6] hover:text-[#1C1917] dark:hover:text-[#F3F4F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] rounded"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            <span>Restablecer</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Primary Figure (1 R$ by default, or Calculator Total) + Delta */}
                <div className="text-right shrink-0">
                  <p
                    className={`font-display font-tabular text-base sm:text-lg font-extrabold leading-tight ${
                      isWinner ? 'text-[#006B3F] dark:text-[#34D399]' : 'text-[#1C1917] dark:text-[#F3F4F2]'
                    }`}
                  >
                    {displayMode === 'unit' ? unitFormatted : totalFormatted}
                  </p>
                  <p
                    className={`text-[11px] font-medium font-tabular mt-0.5 ${
                      isWinner ? 'text-[#006B3F] dark:text-[#6EE7B7]' : 'text-[#78716C] dark:text-[#8B9690]'
                    }`}
                  >
                    {isWinner
                      ? 'Mejor precio'
                      : displayMode === 'unit'
                        ? `+${formatMoney(opt.unitDeltaFromWinner, comparison.symbol, comparison.locale, comparison.unitDecimals)} / R$`
                        : `+${formatMoney(opt.deltaFromWinner, comparison.symbol, comparison.locale, comparison.decimals)}`}
                  </p>
                </div>
              </div>

              {/* Inline manual rate editor */}
              {isEditing && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    commitEditing(opt);
                  }}
                  className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-[#FAF9F6] dark:bg-[#0E1110] p-3 border border-[#E7E5E4] dark:border-[#2A332E]"
                >
                  <label
                    htmlFor={`edit-rate-${opt.id}`}
                    className="text-xs font-semibold text-[#57534E] dark:text-[#A3ACA6] whitespace-nowrap"
                  >
                    1 R$ en {opt.name} ({comparison.currency}):
                  </label>
                  <div className="flex items-center gap-2 flex-1 min-w-[160px]">
                    <input
                      id={`edit-rate-${opt.id}`}
                      type="text"
                      inputMode="decimal"
                      autoFocus
                      value={draftValue}
                      onChange={(e) => {
                        setDraftValue(e.target.value.replace(/[^0-9.,]/g, ''));
                        if (errorMsg) setErrorMsg('');
                      }}
                      className="h-10 w-28 rounded-xl border border-[#D6D3D1] dark:border-[#3A453F] bg-white dark:bg-[#161B18] px-3 text-sm font-bold font-tabular text-[#1C1917] dark:text-[#F3F4F2] focus:border-[#006B3F] dark:focus:border-[#34D399] focus:outline-none focus:ring-2 focus:ring-[#006B3F]/20"
                    />
                    <button
                      type="submit"
                      aria-label={`Guardar cotización de ${opt.name}`}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#006B3F] px-3.5 text-xs font-semibold text-white hover:bg-[#005230] transition-colors whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Guardar</span>
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditing}
                      aria-label={`Cancelar edición de ${opt.name}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] text-[#57534E] dark:text-[#A3ACA6] hover:text-[#1C1917] dark:hover:text-[#F3F4F2] transition-colors"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  {errorMsg && (
                    <p className="w-full text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]" role="alert">
                      {errorMsg}
                    </p>
                  )}
                </form>
              )}
            </li>
          );
        })}
      </ol>

      <div className="border-t border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6]/60 dark:bg-[#121614] px-5 py-3 text-[11px] text-[#57534E] dark:text-[#A3ACA6]">
        {isArgentina
          ? 'Fuente en vivo: CriptoYa Pix (BRL-ARS real con spread), CriptoYa AL30 MEP, DolarApi y Binance. Los beneficios (seguro de viaje, cashback o cuentas USD) dependen de las condiciones vigentes de cada app.'
          : 'Fuente en vivo: Open Exchange Rates y Binance USDT/BRL. Los valores pueden variar según el spread de cada banco o billetera.'}
      </div>

      <PaymentInfoModal
        option={selectedInfoOption}
        comparison={comparison}
        onClose={() => setSelectedInfoOption(null)}
      />
    </section>
  );
}
