import { useEffect, useRef } from 'react';
import { X, ExternalLink, Wallet, Sparkles, Info, CheckCircle2 } from 'lucide-react';
import type { ComparisonResult, PaymentOption } from '../types/rates';
import { getPaymentMethodInfo } from '../data/paymentInfo';
import { formatMoney } from '../utils/rates';

interface PaymentInfoModalProps {
  option: PaymentOption | null;
  comparison: ComparisonResult;
  onClose: () => void;
}

export function PaymentInfoModal({ option, comparison, onClose }: PaymentInfoModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (option && !dialog.open) {
      dialog.showModal();
    } else if (!option && dialog.open) {
      dialog.close();
    }
  }, [option]);

  if (!option) return null;

  const info = getPaymentMethodInfo(option);
  const unitFormatted = formatMoney(
    option.unitRate,
    comparison.symbol,
    comparison.locale,
    comparison.unitDecimals,
  );

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="payment-info-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#161B18] p-0 text-[#1C1917] dark:text-[#F3F4F2] shadow-2xl overflow-hidden"
    >
      <div className="flex max-h-[88vh] flex-col">
        {/* Pinned Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E7E5E4]/80 dark:border-[#2A332E] bg-white dark:bg-[#161B18] px-5 py-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xs font-bold text-white"
              style={{ backgroundColor: option.accentColor }}
              aria-hidden="true"
            >
              {option.monogram}
            </div>
            <div className="min-w-0">
              <h2
                id="payment-info-title"
                className="font-display text-base sm:text-lg font-extrabold leading-tight text-[#1C1917] dark:text-[#F3F4F2]"
              >
                {option.name}
              </h2>
              <p className="mt-0.5 text-xs font-semibold font-tabular text-[#006B3F] dark:text-[#34D399]">
                1 R$ = {unitFormatted} {comparison.currency}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Cerrar información de ${option.name}`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#57534E] dark:text-[#A3ACA6] hover:bg-[#E7E5E4]/60 dark:hover:bg-[#242D28] hover:text-[#1C1917] dark:hover:text-[#F3F4F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {/* Summary */}
          <p className="text-[13px] sm:text-sm leading-relaxed text-[#44403C] dark:text-[#CBD3CE]">
            {info.summary}
          </p>

          {/* Funding source */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] px-3.5 py-2.5">
            <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-[#78716C] dark:text-[#8B9690]">
                De dónde sale el dinero
              </p>
              <p className="text-xs sm:text-[13px] font-semibold text-[#1C1917] dark:text-[#F3F4F2]">
                {info.currencySource}
              </p>
            </div>
          </div>

          {/* How it works */}
          <div className="rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] px-3.5 py-3">
            <h3 className="font-display text-xs sm:text-sm font-bold text-[#1C1917] dark:text-[#F3F4F2]">
              Cómo se usa en Brasil
            </h3>
            <ol className="mt-2 space-y-1.5 text-xs sm:text-[13px] leading-snug text-[#44403C] dark:text-[#CBD3CE]">
              {info.howItWorks.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#E8F3EE] dark:bg-[#143024] text-[10px] font-extrabold text-[#006B3F] dark:text-[#6EE7B7] font-tabular">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Highlights */}
          {info.highlights.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#78716C] dark:text-[#8B9690]">
                <Sparkles className="h-3.5 w-3.5 text-[#D97706] dark:text-[#FBBF24]" aria-hidden="true" />
                <span>Puntos clave y beneficios</span>
              </h3>
              <ul className="space-y-1 text-xs sm:text-[13px] leading-snug text-[#44403C] dark:text-[#CBD3CE]">
                {info.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#006B3F] dark:text-[#34D399]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Practical tip */}
          <div className="flex items-start gap-2 rounded-2xl bg-[#FEF3C7]/75 dark:bg-[#2A2210] dark:border dark:border-[#F59E0B]/30 px-3.5 py-2.5 text-xs leading-snug text-[#92400E] dark:text-[#FCD34D]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <p>{info.tip}</p>
          </div>
        </div>

        {/* Pinned Footer */}
        <div className="flex items-center gap-2 border-t border-[#E7E5E4]/80 dark:border-[#2A332E] bg-white dark:bg-[#161B18] px-5 py-3.5 shrink-0">
          {info.officialUrl && (
            <a
              href={info.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[#006B3F]/35 dark:border-[#34D399]/40 bg-white dark:bg-[#1F2622] px-3 py-2 text-xs sm:text-sm font-semibold text-[#006B3F] dark:text-[#6EE7B7] transition-colors hover:bg-[#E8F3EE] dark:hover:bg-[#143024] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] whitespace-nowrap"
            >
              <span>Sitio oficial</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] flex-1 rounded-2xl bg-[#006B3F] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#005230] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] whitespace-nowrap"
          >
            Entendido
          </button>
        </div>
      </div>
    </dialog>
  );
}
