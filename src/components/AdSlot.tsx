import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface AdSlotProps {
  id: 'ad-slot-top' | 'ad-slot-middle' | 'ad-slot-sticky';
  variant: 'horizontal' | 'rectangle' | 'sticky';
  onClose?: () => void;
}

export function AdSlot({ id, variant, onClose }: AdSlotProps) {
  const commentHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = commentHostRef.current;
    if (!el) return;
    // Inject explicit HTML comment node so integrators can locate the paste point in DOM inspection
    const marker = ' PEGAR AQUÍ CÓDIGO DE ANUNCIO ';
    const hasComment = Array.from(el.childNodes).some(
      (n) => n.nodeType === Node.COMMENT_NODE && n.textContent === marker,
    );
    if (!hasComment) {
      el.prepend(document.createComment(marker));
    }
  }, []);

  if (variant === 'sticky') {
    return (
      <aside
        aria-label="Espacio publicitario inferior"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E7E5E4] bg-[#FAF9F6]/95 backdrop-blur-md px-3 py-1.5"
      >
        <div
          id={id}
          ref={commentHostRef}
          className="mx-auto flex max-w-[360px] items-center justify-between gap-2 rounded-xl border border-dashed border-[#D6D3D1] bg-white px-3 py-1 min-h-[46px]"
        >
          <div className="min-w-0 flex items-center gap-2">
            <span className="text-[10px] font-medium text-[#78716C] shrink-0">
              Publicidad
            </span>
            <span className="text-[11px] text-[#A8A29E] truncate">
              Banner 320×50 listo para script
            </span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar anuncio inferior"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#78716C] transition-colors hover:bg-[#F5F5F4] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </aside>
    );
  }

  if (variant === 'rectangle') {
    return (
      <aside
        aria-label="Espacio publicitario intermedio"
        className="flex flex-col items-center py-1"
      >
        <span className="mb-1 text-[11px] font-medium text-[#78716C]">
          Publicidad
        </span>
        <div
          id={id}
          ref={commentHostRef}
          className="flex h-[250px] w-full max-w-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#D6D3D1] bg-white/80 px-4 text-center"
        >
          <p className="text-xs font-semibold text-[#78716C]">
            Espacio 300×250
          </p>
          <p className="mt-1 text-[11px] text-[#A8A29E]">
            Pegá aquí tu script de AdSense, Adsterra o Monetag
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside aria-label="Espacio publicitario superior" className="w-full">
      <div className="mb-1 flex items-center justify-end">
        <span className="text-[11px] font-medium text-[#78716C]">Publicidad</span>
      </div>
      <div
        id={id}
        ref={commentHostRef}
        className="flex min-h-[90px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#D6D3D1] bg-white/80 px-4 py-3 text-center"
      >
        <p className="text-xs font-semibold text-[#78716C]">
          Banner responsive 320×100 / 728×90
        </p>
        <p className="mt-0.5 text-[11px] text-[#A8A29E]">
          Pegá aquí tu script de anuncio
        </p>
      </div>
    </aside>
  );
}
