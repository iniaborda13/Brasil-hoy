import { TrendingDown, Award } from 'lucide-react';
import type { ComparisonResult, CountryConfig } from '../types/rates';
import type { MascotCharacter } from '../types/travel';
import { formatBrl, formatMoney } from '../utils/rates';
import { NeymarCelebracion } from './NeymarCelebracion';
import { MessiCelebracion } from './MessiCelebracion';
import { ParedesCelebracion } from './ParedesCelebracion';
import { CharacterSelectorMenu } from './CharacterSelectorMenu';

interface HeroWinnerCardProps {
  comparison: ComparisonResult;
  brlAmount: number;
  countryConfig: CountryConfig;
  character: MascotCharacter;
  onCharacterChange: (next: MascotCharacter) => void;
}

export function HeroWinnerCard({
  comparison,
  brlAmount,
  countryConfig,
  character,
  onCharacterChange,
}: HeroWinnerCardProps) {
  const { winner, cardReference, savingsForAmount, savingsPercent, savingsPer100 } = comparison;
  const effectiveDisplayAmount = brlAmount > 0 ? brlAmount : 100;
  const savingsToDisplay = brlAmount > 0 ? savingsForAmount : savingsPer100;
  const isSameAsCard = winner.id === cardReference.id || savingsToDisplay < 1;

  return (
    <section
      aria-label="La mejor opción ahora"
      className="hero-wave-pattern relative overflow-hidden rounded-3xl bg-[#006B3F] px-4 py-3.5 sm:px-5 sm:py-4 text-white shadow-[0_12px_32px_-12px_rgba(0,107,63,0.45)]"
    >
      {/* Warm sunlit accent glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full bg-[#FBBF24]/18 blur-2xl"
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#FBBF24]">
              <Award className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
              <span>La mejor opción ahora</span>
            </p>
            <span className="text-[11px] font-medium text-white/75 whitespace-nowrap">
              ·{' '}
              {winner.status === 'manual'
                ? 'Ajuste manual'
                : winner.status === 'estimated'
                  ? 'Tasa estimada'
                  : 'En vivo'}
            </span>
          </div>

          <CharacterSelectorMenu
            value={character}
            onChange={onCharacterChange}
            className="shrink-0"
          />
        </div>

        {/* Compact main body: headline + rate on left, animated character spanning alongside */}
        <div className="mt-1.5 flex items-end justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg sm:text-[1.3rem] font-extrabold leading-tight tracking-tight text-white [text-wrap:balance]">
              Hoy te conviene pagar con{' '}
              <span className="text-[#FBBF24]">{winner.name}</span>
            </h2>

            {winner.perk && (
              <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-white/85">
                {winner.perk}
              </p>
            )}

            <div className="mt-2 border-t border-white/15 pt-2">
              <p className="text-[11px] font-medium text-white/75">
                Cotización de referencia
              </p>
              <p className="mt-0.5 font-display font-tabular text-[1.4rem] sm:text-[1.8rem] font-extrabold leading-none tracking-tight text-white flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-xs sm:text-sm font-bold text-white/80">1 R$ =</span>
                <span>
                  {formatMoney(winner.unitRate, comparison.symbol, comparison.locale, comparison.unitDecimals)}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#FBBF24]">
                  {comparison.currency}
                </span>
              </p>
              <p className="mt-1 text-xs text-white/85 font-tabular">
                Total por {formatBrl(brlAmount > 0 ? brlAmount : 0)}:{' '}
                <strong className="font-display font-bold text-white">
                  {formatMoney(winner.totalCost, comparison.symbol, comparison.locale, comparison.decimals)}
                </strong>
              </p>
            </div>
          </div>

          {character === 'messi' ? (
            <MessiCelebracion
              mood="celebration"
              title={`Celebración de Messi con la Copa del Mundo por la mejor cotización: ${winner.name}`}
              className="hero-mascot-compact -mb-1"
            />
          ) : character === 'paredes' ? (
            <ParedesCelebracion
              mood="celebration"
              title={`Celebración de Leandro Paredes con la Copa Sudamericana por la mejor cotización: ${winner.name}`}
              className="hero-mascot-compact -mb-1"
            />
          ) : (
            <NeymarCelebracion
              mood="celebration"
              title={`Celebración de Neymar por la mejor cotización: ${winner.name}`}
              className="hero-mascot-compact -mb-1"
            />
          )}
        </div>

        {/* Exact savings callout against card in local currency */}
        <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-[#005230]/85 px-3 py-2 text-xs sm:text-[13px] border border-white/10">
          <TrendingDown className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
          {isSameAsCard ? (
            <p className="text-white/90">
              Esta opción tiene el mejor tipo de cambio registrado hoy.
            </p>
          ) : (
            <p className="text-white/95 font-tabular leading-snug">
              Ahorrás{' '}
              <strong className="font-extrabold text-[#FBBF24]">
                {formatMoney(savingsToDisplay, comparison.symbol, comparison.locale, comparison.decimals)}{' '}
                {comparison.currency}
              </strong>{' '}
              ({savingsPercent.toFixed(1)}%) frente a {countryConfig.cardLabel.charAt(0).toLowerCase() + countryConfig.cardLabel.slice(1)}
              {brlAmount > 0 ? '' : ` cada ${formatBrl(effectiveDisplayAmount)}`}.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
