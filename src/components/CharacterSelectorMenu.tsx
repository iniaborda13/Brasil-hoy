import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { MascotCharacter } from '../types/travel';

interface CharacterSelectorMenuProps {
  value: MascotCharacter;
  onChange: (next: MascotCharacter) => void;
  className?: string;
}

const CHARACTER_ITEMS: Array<{
  id: MascotCharacter;
  name: string;
  shortName: string;
  subtitle: string;
}> = [
  {
    id: 'neymar',
    name: 'Neymar Jr.',
    shortName: 'Neymar',
    subtitle: 'Brasil #10 · Verde y amarilla',
  },
  {
    id: 'messi',
    name: 'Lionel Messi',
    shortName: 'Messi',
    subtitle: 'Argentina #10 · Con la Copa',
  },
  {
    id: 'paredes',
    name: 'Leandro Paredes',
    shortName: 'Paredes',
    subtitle: 'Boca #5 · Con la Sudamericana',
  },
];

function JerseySwatch({ id }: { id: MascotCharacter }) {
  if (id === 'messi') {
    return (
      <span
        aria-hidden="true"
        className="relative inline-flex h-5 w-5 shrink-0 overflow-hidden rounded-full border border-black/20 shadow-xs"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #74ACDF 0px, #74ACDF 4px, #FFFFFF 4px, #FFFFFF 8px)',
        }}
      >
        <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-[#FACC15] ring-1 ring-white" />
      </span>
    );
  }
  if (id === 'paredes') {
    return (
      <span
        aria-hidden="true"
        className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/20 bg-[#003B7B] shadow-xs"
      >
        <span className="h-[6px] w-full bg-[#F5C400]" />
        <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-[#E2E8F0] ring-1 ring-[#003B7B]" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-black/15 bg-[#FFDF00] shadow-xs"
    >
      <span className="h-2.5 w-2.5 rounded-full bg-[#009C3B]" />
    </span>
  );
}

export function CharacterSelectorMenu({
  value,
  onChange,
  className = '',
}: CharacterSelectorMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const active = CHARACTER_ITEMS.find((item) => item.id === value) ?? CHARACTER_ITEMS[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`.trim()}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Elegir personaje animado (actual: ${active.name})`}
        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-white/25 bg-white/14 pl-1.5 pr-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/24 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24] whitespace-nowrap"
      >
        <JerseySwatch id={active.id} />
        <span>{active.shortName}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-white/85 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Seleccionar personaje"
          className="absolute right-0 top-[calc(100%+8px)] z-40 w-60 overflow-hidden rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] p-1.5 text-[#1C1917] dark:text-[#F3F4F2] shadow-[0_14px_34px_-10px_rgba(28,25,23,0.3)]"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#8B9690]">
            Elegí tu personaje
          </p>
          {CHARACTER_ITEMS.map((item) => {
            const selected = item.id === value;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  onChange(item.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
                  selected
                    ? 'bg-[#E8F3EE] dark:bg-[#143024] text-[#005230] dark:text-[#6EE7B7]'
                    : 'hover:bg-[#FAF9F6] dark:hover:bg-[#1F2622] text-[#1C1917] dark:text-[#F3F4F2]'
                }`}
              >
                <JerseySwatch id={item.id} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-tight">{item.name}</p>
                  <p className="text-[11px] text-[#57534E] dark:text-[#A3ACA6] leading-tight mt-0.5">{item.subtitle}</p>
                </div>
                {selected && (
                  <Check className="h-4 w-4 shrink-0 text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
