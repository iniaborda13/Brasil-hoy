import type { AppTab } from '../types/travel';

export const DEFAULT_SITE_URL = 'https://brasil-hoy.vercel.app/';

export interface TabSeoMeta {
  title: string;
  description: string;
}

export const TAB_SEO_META: Record<AppTab, TabSeoMeta> = {
  cambio: {
    title: 'Brasilhoy | Cotización Real Pix vs Tarjeta en Brasil Hoy.',
    description:
      'Compará en vivo el real con Pix vs tarjeta en Brasil, revisá playas habilitadas en el mapa oficial y mirá el clima hoy. ¡Ahorrá en tu viaje!',
  },
  playas: {
    title: 'Brasilhoy | Playas Habilitadas en Brasil Hoy.',
    description:
      'Consultá en el mapa oficial qué playas de Brasil están habilitadas o no recomendadas para bañarse hoy, con boletines actualizados por estado.',
  },
  clima: {
    title: 'Brasilhoy | Clima en Brasil Hoy.',
    description:
      'Mirá el pronóstico del clima en vivo, índice UV, lluvia y viento en Florianópolis, Garopaba, Bombinhas, Praia do Rosa, Torres, Tramandaí y más.',
  },
};

export function getTabSeoMeta(tab: AppTab): TabSeoMeta {
  return TAB_SEO_META[tab];
}

export function getShareUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${window.location.pathname || '/'}`;
  }
  return DEFAULT_SITE_URL;
}

export interface WhatsAppMessageInput {
  tab?: AppTab;
  winnerName?: string;
  unitRateLabel?: string;
  url?: string;
}

export function buildWhatsAppShareMessage({
  tab = 'cambio',
  winnerName,
  unitRateLabel,
  url = DEFAULT_SITE_URL,
}: WhatsAppMessageInput = {}): string {
  if (tab === 'playas') {
    return `🌊 ¡Mirá esta página para el viaje! En Brasil Hoy podés ver qué playas de Brasil están habilitadas hoy, además del mejor cambio con Pix y el clima:\n${url}`;
  }
  if (tab === 'clima') {
    return `☀️ ¡Mirá esta página para el viaje! En Brasil Hoy podés ver el clima y pronóstico de playas en Brasil, además de comparar Pix vs tarjeta:\n${url}`;
  }
  if (winnerName && unitRateLabel) {
    return `🇧🇷 ¡Mirá Brasil Hoy para nuestro viaje! Compara en vivo el real con Pix vs tarjeta (hoy conviene ${winnerName} a ${unitRateLabel}), playas habilitadas y clima:\n${url}`;
  }
  return `🇧🇷 ¡Mirá Brasil Hoy para nuestro viaje! Compará en vivo la cotización del real (Pix vs tarjeta), playas habilitadas y el clima en Brasil:\n${url}`;
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
