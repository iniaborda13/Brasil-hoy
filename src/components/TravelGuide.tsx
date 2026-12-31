import { useState } from 'react';
import { ChevronDown, AlertTriangle, CreditCard, CalendarCheck2, ShieldCheck } from 'lucide-react';

interface GuideItem {
  id: string;
  title: string;
  summary: string;
  icon: typeof AlertTriangle;
  iconColor: string;
  tips: string[];
}

const GUIDE_ITEMS: GuideItem[] = [
  {
    id: 'posnet',
    title: 'Posnet en Brasil: ¡Siempre en REAIS (R$)!',
    summary: 'Rechazá la conversión automática a pesos o dólares en la terminal.',
    icon: AlertTriangle,
    iconColor: '#D97706',
    tips: [
      'Si la maquinita (maquininha) te pregunta "¿Desea pagar en ARS/USD o en BRL?", elegí siempre BRL / REAIS.',
      'Cuando aceptás pagar en pesos, el comercio aplica un tipo de cambio propio que suele ser entre un 5% y 12% más caro.',
      'Antes de apoyar el celular o la tarjeta, revisá que la pantalla muestre el símbolo R$ y el importe exacto.',
    ],
  },
  {
    id: 'debito-usd',
    title: 'Débito en Dólares',
    summary: 'Configurá tu caja de ahorro en USD como cuenta principal para compras en el exterior.',
    icon: CreditCard,
    iconColor: '#006B3F',
    tips: [
      'Entrá al homebanking antes de viajar y seleccioná "Cuenta en Dólares" como origen para consumos internacionales con débito.',
      'De ese modo pagás con dólares MEP propios y evitás los impuestos del Dólar Tarjeta.',
      'Si tu banco no permite elegir la cuenta en USD, te conviene priorizar Pix con tu billetera más barata del ranking.',
    ],
  },
  {
    id: 'credito-mep',
    title: 'Crédito con MEP (Stop Debit)',
    summary: 'Hacé Stop Debit y pagá el resumen en dólares entre el cierre y el vencimiento.',
    icon: CalendarCheck2,
    iconColor: '#1E40AF',
    tips: [
      'Comprá los dólares MEP necesarios antes de que venza tu resumen.',
      'Activá el "Stop Debit" para que el banco no te debite automáticamente los pesos del resumen.',
      'Aboná el saldo en dólares con tu caja en USD entre la fecha de cierre y la de vencimiento para evitar percepciones.',
    ],
  },
  {
    id: 'privacidad',
    title: 'Privacidad garantizada',
    summary: 'Esta web no pide claves, CBU, tarjetas ni datos personales.',
    icon: ShieldCheck,
    iconColor: '#006B3F',
    tips: [
      'Brasil Hoy funciona 100% como calculadora informativa en tu navegador.',
      'Tus ajustes manuales y la última cotización se guardan solo en tu propio celular para funcionar sin señal en la playa.',
      'No vinculamos cuentas bancarias ni ejecutamos transferencias.',
    ],
  },
];

export function TravelGuide() {
  const [openId, setOpenId] = useState<string | null>('posnet');

  return (
    <section aria-labelledby="guide-heading" className="rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] overflow-hidden">
      <div className="px-5 py-4 sm:px-6 border-b border-[#E7E5E4] dark:border-[#2A332E]">
        <h2 id="guide-heading" className="font-display text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#F3F4F2]">
          Evitá perder plata en Brasil
        </h2>
        <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A3ACA6] mt-0.5">
          Cuatro reglas rápidas antes de pagar en el súper, la posada o la playa.
        </p>
      </div>

      <div className="divide-y divide-[#E7E5E4] dark:divide-[#2A332E]">
        {GUIDE_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          const Icon = item.icon;
          const panelId = `guide-panel-${item.id}`;

          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 sm:px-6 text-left transition-colors hover:bg-[#FAF9F6] dark:hover:bg-[#1C221E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399]"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FAF9F6] dark:bg-[#1F2622] border border-[#E7E5E4] dark:border-[#2A332E]"
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" style={{ color: item.iconColor }} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#1C1917] dark:text-[#F3F4F2] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#57534E] dark:text-[#A3ACA6] leading-snug">
                      {item.summary}
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#78716C] dark:text-[#8B9690] transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#006B3F] dark:text-[#34D399]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div
                  id={panelId}
                  className="bg-[#FAF9F6]/70 dark:bg-[#121614] px-5 pb-4 pt-1 sm:px-6 sm:pl-[4.25rem]"
                >
                  <ul className="space-y-2 text-xs sm:text-sm text-[#44403C] dark:text-[#CBD3CE] leading-relaxed">
                    {item.tips.map((tip) => (
                      <li key={tip} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#006B3F]/60 dark:bg-[#34D399]/70" aria-hidden="true" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
