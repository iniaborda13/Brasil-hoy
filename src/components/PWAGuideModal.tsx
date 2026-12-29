import { useEffect, useRef } from 'react';
import { X, Share, PlusSquare, MoreVertical, Download, Smartphone } from 'lucide-react';

interface PWAGuideModalProps {
  open: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isIOS: boolean;
  onInstallClick: () => void;
}

export function PWAGuideModal({
  open,
  onClose,
  isInstallable,
  isIOS,
  onInstallClick,
}: PWAGuideModalProps) {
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
      aria-labelledby="pwa-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-[#E7E5E4] bg-[#FAF9F6] p-0 text-[#1C1917] shadow-2xl"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#006B3F] text-white">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="pwa-modal-title" className="font-display text-lg font-extrabold leading-tight">
                Guardar Brasil Hoy en tu celular
              </h2>
              <p className="text-xs text-[#57534E]">
                Sin descargar nada ni ocupar espacio
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía de instalación"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#57534E] hover:bg-[#E7E5E4]/60 hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isInstallable && (
          <button
            type="button"
            onClick={onInstallClick}
            className="mt-4 flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#006B3F] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#005230] active:scale-[0.98]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Instalar ahora con un toque</span>
          </button>
        )}

        <div className="mt-5 space-y-3">
          {/* iPhone / Safari guide */}
          <div className={`rounded-2xl border p-4 bg-white ${isIOS ? 'border-[#006B3F]' : 'border-[#E7E5E4]'}`}>
            <h3 className="font-display text-sm font-bold text-[#1C1917]">
              iPhone (Safari)
            </h3>
            <ol className="mt-2.5 space-y-2.5 text-xs sm:text-sm text-[#44403C]">
              <li className="flex items-start gap-2.5">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E8F3EE] text-[#006B3F]">
                  <Share className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>
                  1. Tocá el botón <strong>Compartir</strong> en la barra inferior de Safari.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E8F3EE] text-[#006B3F]">
                  <PlusSquare className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>
                  2. Elegí <strong>Agregar a inicio</strong> y confirmá con <strong>Agregar</strong>.
                </span>
              </li>
            </ol>
          </div>

          {/* Android / Chrome guide */}
          <div className={`rounded-2xl border p-4 bg-white ${!isIOS ? 'border-[#006B3F]' : 'border-[#E7E5E4]'}`}>
            <h3 className="font-display text-sm font-bold text-[#1C1917]">
              Android (Chrome)
            </h3>
            <ol className="mt-2.5 space-y-2.5 text-xs sm:text-sm text-[#44403C]">
              <li className="flex items-start gap-2.5">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309]">
                  <MoreVertical className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>
                  1. Tocá los <strong>tres puntos</strong> arriba a la derecha en Chrome.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309]">
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>
                  2. Elegí <strong>Agregar a pantalla principal</strong> o <strong>Instalar app</strong>.
                </span>
              </li>
            </ol>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[44px] rounded-2xl border border-[#E7E5E4] bg-white text-sm font-semibold text-[#1C1917] transition-colors hover:bg-[#F5F5F4]"
        >
          Listo, entendido
        </button>
      </div>
    </dialog>
  );
}
