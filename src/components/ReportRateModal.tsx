import { useEffect, useRef, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import type { CountryConfig } from '../types/rates';
import { saveUserReport } from '../services/rateApi';

interface ReportRateModalProps {
  open: boolean;
  onClose: () => void;
  countryConfig: CountryConfig;
  walletNames: string[];
}

export function ReportRateModal({
  open,
  onClose,
  countryConfig,
  walletNames,
}: ReportRateModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [wallet, setWallet] = useState(walletNames[0] ?? 'Mercado Pago (Pix)');
  const [reportedRate, setReportedRate] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setSubmitted(false);
      setError('');
      setReportedRate('');
      setNote('');
      setWallet(walletNames[0] ?? 'Mercado Pago (Pix)');
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, walletNames]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(reportedRate.trim().replace(',', '.'));
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Ingresá una cotización válida mayor a 0.');
      return;
    }
    saveUserReport({
      wallet,
      reportedRate: reportedRate.trim(),
      note: note.trim(),
      country: countryConfig.code,
    });
    setSubmitted(true);
    setError('');
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="report-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#161B18] p-0 text-[#1C1917] dark:text-[#F3F4F2] shadow-2xl"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="report-modal-title" className="font-display text-lg font-extrabold">
              Reportar otra cotización
            </h2>
            <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#A3ACA6]">
              Contanos qué valor viste hoy en {countryConfig.name}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar reporte de cotización"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#57534E] dark:text-[#A3ACA6] hover:bg-[#E7E5E4]/60 dark:hover:bg-[#242D28] hover:text-[#1C1917] dark:hover:text-[#F3F4F2]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 rounded-2xl bg-[#E8F3EE] dark:bg-[#143024] p-5 text-center border border-[#006B3F]/20 dark:border-[#34D399]/30">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
            <h3 className="mt-2 font-display text-base font-bold text-[#006B3F] dark:text-[#6EE7B7]">
              ¡Gracias por avisar!
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#1C1917] dark:text-[#F3F4F2]">
              Registramos tu reporte para <strong>{wallet}</strong> ({countryConfig.symbol} {reportedRate} por R$ 1).
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full min-h-[44px] rounded-2xl bg-[#006B3F] text-sm font-semibold text-white hover:bg-[#005230] transition-colors"
            >
              Volver a Brasil Hoy
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="report-wallet" className="block text-xs font-semibold text-[#44403C] dark:text-[#CBD3CE] mb-1">
                Billetera o tarjeta
              </label>
              <select
                id="report-wallet"
                value={wallet}
                onChange={(e) => setWallet(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#D6D3D1] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] px-3 text-sm font-medium text-[#1C1917] dark:text-[#F3F4F2] focus:border-[#006B3F] dark:focus:border-[#34D399] focus:outline-none focus:ring-2 focus:ring-[#006B3F]/20"
              >
                {walletNames.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-rate" className="block text-xs font-semibold text-[#44403C] dark:text-[#CBD3CE] mb-1">
                Valor de 1 R$ en {countryConfig.currency}
              </label>
              <input
                id="report-rate"
                type="text"
                inputMode="decimal"
                placeholder={countryConfig.code === 'AR' ? 'Ej: 224,50' : 'Ej: 7,45'}
                value={reportedRate}
                onChange={(e) => {
                  setReportedRate(e.target.value.replace(/[^0-9.,]/g, ''));
                  if (error) setError('');
                }}
                className="h-11 w-full rounded-xl border border-[#D6D3D1] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] px-3 text-sm font-bold font-tabular text-[#1C1917] dark:text-[#F3F4F2] placeholder:text-[#A8A29E] dark:placeholder:text-[#5E6862] focus:border-[#006B3F] dark:focus:border-[#34D399] focus:outline-none focus:ring-2 focus:ring-[#006B3F]/20"
              />
              {error && (
                <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="report-note" className="block text-xs font-semibold text-[#44403C] dark:text-[#CBD3CE] mb-1">
                Detalle opcional (ciudad o horario)
              </label>
              <input
                id="report-note"
                type="text"
                placeholder="Ej: Florianópolis, recién en un súper"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#D6D3D1] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] px-3 text-sm text-[#1C1917] dark:text-[#F3F4F2] placeholder:text-[#A8A29E] dark:placeholder:text-[#5E6862] focus:border-[#006B3F] dark:focus:border-[#34D399] focus:outline-none focus:ring-2 focus:ring-[#006B3F]/20"
              />
            </div>

            <div className="pt-1 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[44px] rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] text-sm font-semibold text-[#57534E] dark:text-[#A3ACA6] hover:text-[#1C1917] dark:hover:text-[#F3F4F2]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-2xl bg-[#006B3F] text-sm font-bold text-white hover:bg-[#005230] transition-colors"
              >
                Enviar reporte
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
