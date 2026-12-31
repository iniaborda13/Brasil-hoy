import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface AdSlotProps {
  id: 'ad-slot-top' | 'ad-slot-middle' | 'ad-slot-sticky';
  variant: 'horizontal' | 'rectangle' | 'sticky';
  onClose?: () => void;
}

const NATIVE_BANNER_ID = '71f740af29fb115602e2e73ffb3acaa8';
const NATIVE_BANNER_SRC = `https://bicea.org/21/${NATIVE_BANNER_ID}`;
const NATIVE_BANNER_CONTAINER_ID = `container-${NATIVE_BANNER_ID}`;

const BANNER_300X250_KEY = '2e85ea74dec0392d3c80886dd69dd489';
const BANNER_300X250_SRC = `https://bicea.org/22/${BANNER_300X250_KEY}`;

const BANNER_320X50_KEY = 'c9636f6cbe569c727af38d4802ed396f';
const BANNER_320X50_SRC = `https://bicea.org/22/${BANNER_320X50_KEY}`;

function buildAdsterraBannerSrcDoc(key: string, src: string, width: number, height: number): string {
  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent;display:flex;align-items:center;justify-content:center;width:${width}px;height:${height}px;}</style></head><body><script>atOptions={'key':'${key}','format':'iframe','height':${height},'width':${width},'params':{}};</script><script data-cfasync="false" src="${src}"></script></body></html>`;
}

export function AdSlot({ id, variant, onClose }: AdSlotProps) {
  const nativeScriptHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (variant !== 'horizontal') return;
    const host = nativeScriptHostRef.current;
    if (!host) return;

    const existing = host.querySelector(`script[src="${NATIVE_BANNER_SRC}"]`);
    if (existing) return;

    const script = document.createElement('script');
    script.async = true;
    script.src = NATIVE_BANNER_SRC;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    host.appendChild(script);

    return () => {
      script.remove();
      const container = document.getElementById(NATIVE_BANNER_CONTAINER_ID);
      if (container) container.textContent = '';
    };
  }, [variant]);

  if (variant === 'sticky') {
    return (
      <aside
        aria-label="Espacio publicitario inferior"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6]/96 dark:bg-[#0E1110]/96 backdrop-blur-md px-2 pt-1 pb-[calc(0.35rem+env(safe-area-inset-bottom))]"
      >
        <div id={id} className="mx-auto flex w-full max-w-[320px] flex-col items-center gap-0.5">
          <div className="flex w-full items-center justify-between px-0.5">
            <span className="text-[10px] font-medium text-[#78716C] dark:text-[#8B9690] leading-none">
              Publicidad
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar anuncio inferior"
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#78716C] dark:text-[#A3ACA6] transition-colors hover:bg-[#E7E5E4]/70 dark:hover:bg-[#242D28] hover:text-[#1C1917] dark:hover:text-[#F3F4F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="flex h-[50px] w-[320px] max-w-full items-center justify-center overflow-hidden rounded-lg bg-white/90 dark:bg-[#161B18]">
            <iframe
              title="Publicidad 320x50"
              width={320}
              height={50}
              scrolling="no"
              sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms"
              srcDoc={buildAdsterraBannerSrcDoc(BANNER_320X50_KEY, BANNER_320X50_SRC, 320, 50)}
              className="h-[50px] w-[320px] border-0 overflow-hidden"
            />
          </div>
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
        <span className="mb-1 text-[11px] font-medium text-[#78716C] dark:text-[#8B9690]">
          Publicidad
        </span>
        <div
          id={id}
          className="flex h-[250px] w-[300px] items-center justify-center overflow-hidden rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white/90 dark:bg-[#161B18]"
        >
          <iframe
            title="Publicidad 300x250"
            width={300}
            height={250}
            scrolling="no"
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms"
            srcDoc={buildAdsterraBannerSrcDoc(BANNER_300X250_KEY, BANNER_300X250_SRC, 300, 250)}
            className="h-[250px] w-[300px] border-0 overflow-hidden"
          />
        </div>
      </aside>
    );
  }

  return (
    <aside aria-label="Espacio publicitario nativo" className="w-full">
      <div className="mb-1 flex items-center justify-end">
        <span className="text-[11px] font-medium text-[#78716C] dark:text-[#8B9690]">Publicidad</span>
      </div>
      <div
        id={id}
        ref={nativeScriptHostRef}
        className="min-h-[90px] w-full overflow-hidden rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white/90 dark:bg-[#161B18] px-2 py-2"
      >
        <div id={NATIVE_BANNER_CONTAINER_ID} className="w-full" />
      </div>
    </aside>
  );
}
