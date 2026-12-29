export type CountryCode = 'AR' | 'UY' | 'CL' | 'CO' | 'VE' | 'GLOBAL';
export type GlobalCurrency = 'USD' | 'EUR';

export type RateSourceStatus = 'live' | 'estimated' | 'manual' | 'reference';

export type PaymentCategory = 'pix_api' | 'pix_estimated' | 'debit_usd' | 'credit_mep' | 'card_local' | 'cash';
export type PaymentFilter = 'all' | 'pix' | 'card_usd' | 'cash';

export interface CountryConfig {
  code: CountryCode;
  name: string;
  shortLabel: string;
  flag: string;
  currency: string;
  symbol: string;
  locale: string;
  decimals: number;
  unitDecimals: number;
  cardLabel: string;
  greeting: string;
}

export interface DolarQuotes {
  mep: number;
  tarjeta: number;
  oficial: number;
  cripto: number;
  blue?: number;
}

export interface CryptoYaQuotes {
  belo?: number;
  lemoncash?: number;
  fiwind?: number;
  buenbit?: number;
  bitso?: number;
}

export type RankingDisplayMode = 'unit' | 'total';

export interface PixWalletQuote {
  brlArsAsk?: number;
  usdtBrlBid?: number;
  usdBrlBid?: number;
  time?: number;
}

export type PixQuoteMap = Record<string, PixWalletQuote>;

export interface MarketSnapshot {
  timestamp: number;
  source: 'live' | 'cached' | 'reference';
  dolar: DolarQuotes;
  criptoya: CryptoYaQuotes;
  pixQuotes: PixQuoteMap;
  usdtBrl: number;
  usdBrl: number;
  fxRates: Record<string, number>;
  apisOk: string[];
  apisFailed: string[];
}

export interface PaymentOption {
  id: string;
  name: string;
  shortTag: string;
  description: string;
  perk?: string;
  category: PaymentCategory;
  unitRate: number;
  totalCost: number;
  status: RateSourceStatus;
  editable: boolean;
  isManualOverride: boolean;
  defaultEstimatedRate?: number;
  unitDeltaFromWinner: number;
  deltaFromWinner: number;
  savingsVsCard: number;
  accentColor: string;
  monogram: string;
}

export interface ComparisonResult {
  options: PaymentOption[];
  winner: PaymentOption;
  cardReference: PaymentOption;
  savingsForAmount: number;
  savingsPercent: number;
  savingsPer100: number;
  currency: string;
  symbol: string;
  locale: string;
  decimals: number;
  unitDecimals: number;
}

export type ManualOverrides = Record<string, number>;

export interface UserReport {
  id: string;
  wallet: string;
  reportedRate: string;
  note: string;
  country: CountryCode;
  createdAt: number;
}
