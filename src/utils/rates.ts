import type {
  ComparisonResult,
  CountryCode,
  CountryConfig,
  GlobalCurrency,
  ManualOverrides,
  MarketSnapshot,
  PaymentFilter,
  PaymentOption,
  RateSourceStatus,
} from '../types/rates';

export const COUNTRIES: CountryConfig[] = [
  {
    code: 'AR',
    name: 'Argentina',
    shortLabel: 'AR',
    flag: '🇦🇷',
    currency: 'ARS',
    symbol: '$',
    locale: 'es-AR',
    decimals: 0,
    unitDecimals: 2,
    cardLabel: 'Tarjeta en pesos',
    greeting: '¿Qué conviene hoy en tus vacaciones?',
  },
  {
    code: 'UY',
    name: 'Uruguay',
    shortLabel: 'UY',
    flag: '🇺🇾',
    currency: 'UYU',
    symbol: '$U',
    locale: 'es-UY',
    decimals: 0,
    unitDecimals: 2,
    cardLabel: 'Tarjeta banco en UYU',
    greeting: 'Calculá antes de pasar la tarjeta en Brasil',
  },
  {
    code: 'CL',
    name: 'Chile',
    shortLabel: 'CL',
    flag: '🇨🇱',
    currency: 'CLP',
    symbol: '$',
    locale: 'es-CL',
    decimals: 0,
    unitDecimals: 2,
    cardLabel: 'Tarjeta banco en CLP',
    greeting: 'Compará billeteras y tarjetas antes de pagar',
  },
  {
    code: 'CO',
    name: 'Colombia',
    shortLabel: 'CO',
    flag: '🇨🇴',
    currency: 'COP',
    symbol: '$',
    locale: 'es-CO',
    decimals: 0,
    unitDecimals: 1,
    cardLabel: 'Tarjeta banco en COP',
    greeting: 'Ahorrá en cada compra con Pix o tarjeta',
  },
  {
    code: 'VE',
    name: 'Venezuela',
    shortLabel: 'VE',
    flag: '🇻🇪',
    currency: 'VES',
    symbol: 'Bs',
    locale: 'es-VE',
    decimals: 2,
    unitDecimals: 2,
    cardLabel: 'Tarjeta internacional',
    greeting: 'Referencia rápida de reales para tu viaje',
  },
  {
    code: 'GLOBAL',
    name: 'Global',
    shortLabel: 'Global',
    flag: '🌎',
    currency: 'USD',
    symbol: 'US$',
    locale: 'en-US',
    decimals: 2,
    unitDecimals: 3,
    cardLabel: 'Tarjeta con comisión FX',
    greeting: 'Convertí reales al instante desde cualquier país',
  },
];

export const QUICK_BRL_AMOUNTS = [1, 10, 15, 20, 30, 50, 70, 100, 150, 300, 500];

// Baseline fallback rates used ONLY if both live APIs and localStorage cache are unavailable.
// These keep the app functional offline on first load with zero NaN/undefined/$0 values.
export const BASELINE_SNAPSHOT: MarketSnapshot = {
  timestamp: Date.now(),
  source: 'reference',
  dolar: {
    mep: 1664.79,
    tarjeta: 2151.5,
    oficial: 1655,
    cripto: 1750,
    blue: 1705,
  },
  criptoya: {
    belo: 1770,
    lemoncash: 1788,
    fiwind: 1770,
    bitso: 1773,
  },
  pixQuotes: {
    cocos: { brlArsAsk: 309.75, usdBrlBid: 5.341 },
    dolarapp: { brlArsAsk: 310.8, usdBrlBid: 5.63 },
    satoshitango: { brlArsAsk: 312.95, usdtBrlBid: 5.64 },
    global66: { brlArsAsk: 313.55, usdBrlBid: 5.227 },
    mercadopago: { brlArsAsk: 315.23 },
    ripiopix: { brlArsAsk: 316.46 },
    wayni: { brlArsAsk: 316.84 },
    caipi: { brlArsAsk: 316.95 },
    personalpay: { brlArsAsk: 317.26 },
    fiwind: { brlArsAsk: 317.73, usdtBrlBid: 5.571, usdBrlBid: 5.255 },
    decrypto: { brlArsAsk: 317.9, usdtBrlBid: 5.566 },
    belopix: { brlArsAsk: 319.47, usdtBrlBid: 5.54 },
    prex: { brlArsAsk: 319.64, usdBrlBid: 5.52 },
    lemoncashpix: { brlArsAsk: 323.17, usdtBrlBid: 5.532 },
    astropay: { brlArsAsk: 327.71, usdBrlBid: 4.762 },
    brubank: { usdBrlBid: 5.602 },
    takenos: { usdBrlBid: 5.566 },
    wallbit: { usdBrlBid: 5.54 },
  },
  usdtBrl: 5.7,
  usdBrl: 5.65,
  fxRates: {
    USD: 1,
    EUR: 0.93,
    BRL: 5.65,
    ARS: 1630,
    UYU: 41.4,
    CLP: 1014,
    COP: 3427,
    VES: 949,
  },
  apisOk: [],
  apisFailed: [],
};

export function isValidPositiveRate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function sanitizeRate(value: unknown, fallback: number): number {
  return isValidPositiveRate(value) ? value : fallback;
}

export function sanitizeBrlAmount(raw: number | string): number {
  const num = typeof raw === 'string' ? parseFloat(raw.replace(',', '.')) : raw;
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(num, 1_000_000);
}

export function getCountryConfig(
  code: CountryCode,
  globalCurrency: GlobalCurrency = 'USD',
): CountryConfig {
  const base = COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];
  if (code === 'GLOBAL' && globalCurrency === 'EUR') {
    return {
      ...base,
      currency: 'EUR',
      symbol: '€',
      locale: 'es-ES',
      decimals: 2,
      unitDecimals: 3,
      cardLabel: 'Tarjeta europea con FX',
    };
  }
  return base;
}

function resolveStatus(
  baseStatus: RateSourceStatus,
  snapshotSource: MarketSnapshot['source'],
  isManual: boolean,
): RateSourceStatus {
  if (isManual) return 'manual';
  if (baseStatus === 'estimated') return 'estimated';
  if (snapshotSource === 'live' || snapshotSource === 'cached') return 'live';
  return 'reference';
}

interface ArPixWalletDef {
  id: string;
  pixKey: string;
  name: string;
  shortTag: string;
  monogram: string;
  accentColor: string;
  perk?: string;
  fallbackUsdtKey?: keyof MarketSnapshot['criptoya'];
  includeWhenMissing?: boolean;
}

const AR_PIX_WALLETS: ArPixWalletDef[] = [
  { id: 'cocos', pixKey: 'cocos', name: 'Cocos (Pix)', shortTag: 'Pix', monogram: 'Co', accentColor: '#0F766E', perk: 'QR Pix directo en reales', includeWhenMissing: true },
  { id: 'dolarapp', pixKey: 'dolarapp', name: 'ARQ / DolarApp (Pix)', shortTag: 'Pix', monogram: 'DQ', accentColor: '#111827' },
  { id: 'satoshitango', pixKey: 'satoshitango', name: 'SatoshiTango (Pix)', shortTag: 'Pix', monogram: 'ST', accentColor: '#2563EB' },
  { id: 'global66', pixKey: 'global66', name: 'Global66 (Pix)', shortTag: 'Pix', monogram: 'G6', accentColor: '#047857', perk: 'Seguro de viaje gratis según plan' },
  { id: 'mercadopago', pixKey: 'mercadopago', name: 'Mercado Pago (Pix)', shortTag: 'Pix', monogram: 'MP', accentColor: '#009EE3', includeWhenMissing: true },
  { id: 'ripiopix', pixKey: 'ripiopix', name: 'Ripio (Pix)', shortTag: 'Pix', monogram: 'Ri', accentColor: '#6D28D9', perk: 'Cashback en cripto (según promo)' },
  { id: 'wayni', pixKey: 'wayni', name: 'Wayni Móvil (Pix)', shortTag: 'Pix', monogram: 'Wa', accentColor: '#0D9488' },
  { id: 'caipi', pixKey: 'caipi', name: 'Caipi (Pix)', shortTag: 'Pix', monogram: 'Ca', accentColor: '#16A34A' },
  { id: 'personalpay', pixKey: 'personalpay', name: 'Personal Pay (Pix)', shortTag: 'Pix', monogram: 'PP', accentColor: '#0284C7' },
  { id: 'fiwind', pixKey: 'fiwind', name: 'Fiwind (Pix)', shortTag: 'Pix', monogram: 'Fi', accentColor: '#0369A1', fallbackUsdtKey: 'fiwind', includeWhenMissing: true },
  { id: 'decrypto', pixKey: 'decrypto', name: 'Decrypto (Pix)', shortTag: 'Pix', monogram: 'De', accentColor: '#334155' },
  { id: 'belo', pixKey: 'belopix', name: 'Belo (Pix)', shortTag: 'Pix', monogram: 'Be', accentColor: '#4F46E5', fallbackUsdtKey: 'belo', includeWhenMissing: true },
  { id: 'prex', pixKey: 'prex', name: 'Prex (Pix)', shortTag: 'Pix', monogram: 'Px', accentColor: '#7C3AED', includeWhenMissing: true },
  { id: 'lemon', pixKey: 'lemoncashpix', name: 'Lemon Cash (Pix)', shortTag: 'Pix', monogram: 'Le', accentColor: '#15803D', fallbackUsdtKey: 'lemoncash', includeWhenMissing: true },
  { id: 'astropay', pixKey: 'astropay', name: 'AstroPay (Pix)', shortTag: 'Pix', monogram: 'AP', accentColor: '#DC2626' },
  { id: 'brubank', pixKey: 'brubank', name: 'Brubank (Pix)', shortTag: 'Pix', monogram: 'Br', accentColor: '#5B21B6', perk: 'Requiere cuenta USD' },
  { id: 'takenos', pixKey: 'takenos', name: 'Takenos (Pix)', shortTag: 'Pix', monogram: 'Tk', accentColor: '#0F766E' },
  { id: 'wallbit', pixKey: 'wallbit', name: 'Wallbit (Pix)', shortTag: 'Pix', monogram: 'Wb', accentColor: '#1D4ED8' },
  { id: 'peanutpix', pixKey: 'peanutpix', name: 'Peanut (Pix)', shortTag: 'Pix', monogram: 'Pn', accentColor: '#B45309' },
];

/**
 * Computes exact Real Implícito (cost of 1 BRL in local currency) for every payment method
 * sorted ascending from cheapest to most expensive.
 */
export function buildComparison(
  snapshot: MarketSnapshot,
  brlAmount: number,
  countryCode: CountryCode,
  manualOverrides: ManualOverrides = {},
  globalCurrency: GlobalCurrency = 'USD',
): ComparisonResult {
  const config = getCountryConfig(countryCode, globalCurrency);
  const amount = sanitizeBrlAmount(brlAmount);
  const effectiveAmount = amount > 0 ? amount : 1;

  const usdBrl = sanitizeRate(snapshot.usdBrl, BASELINE_SNAPSHOT.usdBrl);
  const usdtBrl = sanitizeRate(snapshot.usdtBrl, BASELINE_SNAPSHOT.usdtBrl);

  const rawOptions: Array<
    Omit<PaymentOption, 'totalCost' | 'deltaFromWinner' | 'unitDeltaFromWinner' | 'savingsVsCard'>
  > = [];

  if (countryCode === 'AR') {
    const mep = sanitizeRate(snapshot.dolar.mep, BASELINE_SNAPSHOT.dolar.mep);
    const tarjeta = sanitizeRate(snapshot.dolar.tarjeta, BASELINE_SNAPSHOT.dolar.tarjeta);
    const pixMap = snapshot.pixQuotes && typeof snapshot.pixQuotes === 'object' ? snapshot.pixQuotes : {};
    const validApiQuotes = Object.values(snapshot.criptoya).filter(isValidPositiveRate);
    const liveCriptoAvg =
      validApiQuotes.length > 0
        ? validApiQuotes.reduce((acc, v) => acc + v, 0) / validApiQuotes.length
        : sanitizeRate(snapshot.dolar.cripto, mep * 1.015);
    const estimatedPixFallback = (mep / usdBrl) * 1.018;

    for (const def of AR_PIX_WALLETS) {
      const override = manualOverrides[def.id];
      const isManual = isValidPositiveRate(override);
      const quote = pixMap[def.pixKey];

      let baseUnitRate: number | undefined;
      let baseStatus: RateSourceStatus = 'estimated';
      let description = 'Cotización estimada · tocá Ajustar si tu app muestra otra';

      if (quote && isValidPositiveRate(quote.brlArsAsk)) {
        // Exact direct BRL-ARS Pix quote published by CriptoYa Pix (includes real spread)
        baseUnitRate = quote.brlArsAsk;
        baseStatus = 'live';
        description = 'Precio final Pix en vivo (CriptoYa Pix)';
      } else if (quote && isValidPositiveRate(quote.usdBrlBid)) {
        // Wallets publishing only USD-BRL on CriptoYa Pix (e.g., Brubank, Takenos, Wallbit)
        baseUnitRate = mep / quote.usdBrlBid;
        baseStatus = 'live';
        description = `Dólar MEP / USD-BRL real (${quote.usdBrlBid.toFixed(2)})`;
      } else if (def.fallbackUsdtKey && isValidPositiveRate(snapshot.criptoya[def.fallbackUsdtKey])) {
        // Fallback when direct Pix feed doesn't include the exchange
        const usdtArs = snapshot.criptoya[def.fallbackUsdtKey] as number;
        baseUnitRate = (usdtArs / usdtBrl) * 1.02;
        baseStatus = 'estimated';
        description = 'Estimado con USDT ARS / USDT-BRL (+2% spread)';
      } else if (def.includeWhenMissing) {
        baseUnitRate = def.fallbackUsdtKey
          ? (liveCriptoAvg / usdtBrl) * 1.02
          : estimatedPixFallback;
        baseStatus = 'estimated';
      }

      if (!isManual && !isValidPositiveRate(baseUnitRate)) {
        continue;
      }

      rawOptions.push({
        id: def.id,
        name: def.name,
        shortTag: def.shortTag,
        description: isManual ? 'Valor ajustado manualmente por vos' : description,
        perk: def.perk,
        category: baseStatus === 'live' ? 'pix_api' : 'pix_estimated',
        unitRate: isManual ? override : (baseUnitRate as number),
        defaultEstimatedRate: baseUnitRate,
        status: resolveStatus(baseStatus, snapshot.source, isManual),
        editable: true,
        isManualOverride: isManual,
        accentColor: def.accentColor,
        monogram: def.monogram,
      });
    }

    const oficial = sanitizeRate(snapshot.dolar.oficial, BASELINE_SNAPSHOT.dolar.oficial);
    const blue = sanitizeRate(snapshot.dolar.blue, BASELINE_SNAPSHOT.dolar.blue ?? mep);

    // Real Cocos — Mastercard card funded with official USD (avoids 30% card tax)
    const realCocosDefault = (oficial / usdBrl) * 1.0065;
    const realCocosOverride = manualOverrides.real_cocos_card;
    const isRealCocosManual = isValidPositiveRate(realCocosOverride);
    rawOptions.push({
      id: 'real_cocos_card',
      name: 'Real Cocos (Tarjeta)',
      shortTag: 'USD',
      description: isRealCocosManual
        ? 'Valor ajustado manualmente por vos'
        : 'Dólar Oficial con tarjeta Mastercard · sin percepciones',
      perk: 'Pagando con tarjeta',
      category: 'debit_usd',
      unitRate: isRealCocosManual ? realCocosOverride : realCocosDefault,
      defaultEstimatedRate: realCocosDefault,
      status: resolveStatus('live', snapshot.source, isRealCocosManual),
      editable: true,
      isManualOverride: isRealCocosManual,
      accentColor: '#0284C7',
      monogram: 'RC',
    });

    // Banco Credicoop — Debit/credit linked to bank USD account
    const credicoopDefault = (oficial / usdBrl) * 1.062;
    const credicoopOverride = manualOverrides.banco_credicoop;
    const isCredicoopManual = isValidPositiveRate(credicoopOverride);
    rawOptions.push({
      id: 'banco_credicoop',
      name: 'Banco Credicoop (USD)',
      shortTag: 'USD',
      description: isCredicoopManual
        ? 'Valor ajustado manualmente por vos'
        : 'Estimado con cuenta USD bancaria',
      perk: 'Requiere cuenta USD',
      category: 'debit_usd',
      unitRate: isCredicoopManual ? credicoopOverride : credicoopDefault,
      defaultEstimatedRate: credicoopDefault,
      status: resolveStatus('estimated', snapshot.source, isCredicoopManual),
      editable: true,
      isManualOverride: isCredicoopManual,
      accentColor: '#57534E',
      monogram: 'BC',
    });

    // Ualá (Pix) — no public Pix API, always editable so travelers can enter their in-app value
    const ualaOverride = manualOverrides.uala;
    const isUalaManual = isValidPositiveRate(ualaOverride);
    rawOptions.push({
      id: 'uala',
      name: 'Ualá (Pix)',
      shortTag: 'Pix',
      description: isUalaManual
        ? 'Valor ajustado manualmente por vos'
        : 'Sin cotización pública · editable con tu valor en app',
      perk: 'Editable según tu app',
      category: 'pix_estimated',
      unitRate: isUalaManual ? ualaOverride : estimatedPixFallback,
      defaultEstimatedRate: estimatedPixFallback,
      status: resolveStatus('estimated', snapshot.source, isUalaManual),
      editable: true,
      isManualOverride: isUalaManual,
      accentColor: '#E11D48',
      monogram: 'Ua',
    });

    // Débito (Cuenta en USD) = Dólar Oficial / USD-BRL
    rawOptions.push({
      id: 'debit_usd',
      name: 'Débito en Dólares',
      shortTag: 'USD',
      description: 'Pagando con saldo en USD (Dólar Oficial)',
      perk: 'Requiere cuenta USD',
      category: 'debit_usd',
      unitRate: oficial / usdBrl,
      status: resolveStatus('live', snapshot.source, false),
      editable: false,
      isManualOverride: false,
      accentColor: '#006B3F',
      monogram: 'D$',
    });

    // Crédito (Pagando resumen con USD / MEP) = Dólar MEP real (AL30) / USD-BRL
    rawOptions.push({
      id: 'credit_mep',
      name: 'Crédito con MEP',
      shortTag: 'USD',
      description: 'Stop Debit y pago de resumen en dólares',
      perk: 'Hacer Stop Debit antes del vencimiento',
      category: 'credit_mep',
      unitRate: mep / usdBrl,
      status: resolveStatus('live', snapshot.source, false),
      editable: false,
      isManualOverride: false,
      accentColor: '#1E40AF',
      monogram: 'CM',
    });

    // Efectivo (Dólar físico / casa de cambio en Brasil)
    const cashDefault = blue / (usdBrl * 0.94);
    const cashOverride = manualOverrides.cash_exchange;
    const isCashManual = isValidPositiveRate(cashOverride);
    rawOptions.push({
      id: 'cash_exchange',
      name: 'Efectivo (Casa de cambio)',
      shortTag: 'USD',
      description: isCashManual
        ? 'Valor ajustado manualmente por vos'
        : 'Dólar físico cambiado en Brasil (~6% spread)',
      perk: 'Depende de la casa de cambio',
      category: 'cash',
      unitRate: isCashManual ? cashOverride : cashDefault,
      defaultEstimatedRate: cashDefault,
      status: resolveStatus('estimated', snapshot.source, isCashManual),
      editable: true,
      isManualOverride: isCashManual,
      accentColor: '#B45309',
      monogram: 'Ef',
    });

    // Crédito / Débito (En Pesos) = Dólar Tarjeta / USD-BRL
    rawOptions.push({
      id: 'card_ars',
      name: 'Tarjeta en Pesos',
      shortTag: 'ARS',
      description: 'Dólar Tarjeta con impuestos incluidos',
      perk: 'Incluye percepciones',
      category: 'card_local',
      unitRate: tarjeta / usdBrl,
      status: resolveStatus('live', snapshot.source, false),
      editable: false,
      isManualOverride: false,
      accentColor: '#78716C',
      monogram: 'TC',
    });
  } else {
    // International countries driven by Open Exchange Rates (open.er-api.com)
    const targetCode = countryCode === 'GLOBAL' ? globalCurrency : config.currency;
    const fxTarget = sanitizeRate(
      snapshot.fxRates[targetCode],
      BASELINE_SNAPSHOT.fxRates[targetCode] ?? 1,
    );
    const fxBrl = sanitizeRate(snapshot.fxRates.BRL, usdBrl);
    const spotBrlCost = fxTarget / fxBrl;

    const regionalOptions = getRegionalDefs(countryCode, spotBrlCost, usdtBrl, usdBrl);
    for (const opt of regionalOptions) {
      const override = manualOverrides[opt.id];
      const isManual = opt.editable && isValidPositiveRate(override);
      rawOptions.push({
        id: opt.id,
        name: opt.name,
        shortTag: opt.shortTag,
        description: isManual ? 'Valor ajustado manualmente por vos' : opt.description,
        category: opt.category,
        unitRate: isManual ? override : opt.unitRate,
        defaultEstimatedRate: opt.editable ? opt.unitRate : undefined,
        status: resolveStatus(opt.status, snapshot.source, isManual),
        editable: opt.editable,
        isManualOverride: isManual,
        accentColor: opt.accentColor,
        monogram: opt.monogram,
      });
    }
  }

  // Filter out anything invalid and sort cheapest -> most expensive
  const sorted = rawOptions
    .filter((o) => isValidPositiveRate(o.unitRate))
    .sort((a, b) => a.unitRate - b.unitRate);

  const winnerRaw = sorted[0];
  const cardRaw =
    sorted.find((o) => o.category === 'card_local') ?? sorted[sorted.length - 1];

  const options: PaymentOption[] = sorted.map((o) => ({
    ...o,
    totalCost: o.unitRate * amount,
    unitDeltaFromWinner: o.unitRate - winnerRaw.unitRate,
    deltaFromWinner: (o.unitRate - winnerRaw.unitRate) * amount,
    savingsVsCard: (cardRaw.unitRate - o.unitRate) * amount,
  }));

  const winner = options[0];
  const cardReference =
    options.find((o) => o.category === 'card_local') ?? options[options.length - 1];

  const savingsForAmount = Math.max(0, (cardReference.unitRate - winner.unitRate) * amount);
  const savingsPer100 = Math.max(0, (cardReference.unitRate - winner.unitRate) * 100);
  const savingsPercent =
    cardReference.unitRate > 0
      ? Math.max(0, ((cardReference.unitRate - winner.unitRate) / cardReference.unitRate) * 100)
      : 0;

  void effectiveAmount;

  return {
    options,
    winner,
    cardReference,
    savingsForAmount,
    savingsPercent,
    savingsPer100,
    currency: config.currency,
    symbol: config.symbol,
    locale: config.locale,
    decimals: config.decimals,
    unitDecimals: config.unitDecimals,
  };
}

function getRegionalDefs(
  countryCode: CountryCode,
  spotBrlCost: number,
  usdtBrl: number,
  usdBrl: number,
) {
  const cryptoRatio = Math.max(0.97, Math.min(1.03, usdBrl / usdtBrl));

  if (countryCode === 'UY') {
    return [
      {
        id: 'uy_prex_pix',
        name: 'Prex (Pix)',
        shortTag: 'Pix',
        description: 'Cambio spot + spread bajo estimado (1,2%)',
        category: 'pix_estimated' as const,
        unitRate: spotBrlCost * 1.012,
        status: 'estimated' as const,
        editable: true,
        accentColor: '#6D28D9',
        monogram: 'Px',
      },
      {
        id: 'uy_wise',
        name: 'Wise / Débito USD',
        shortTag: 'USD',
        description: 'Tipo de cambio interbancario + 0,9%',
        category: 'debit_usd' as const,
        unitRate: spotBrlCost * 1.009,
        status: 'live' as const,
        editable: false,
        accentColor: '#006B3F',
        monogram: 'Wi',
      },
      {
        id: 'uy_crypto_pix',
        name: 'Pix con USDT',
        shortTag: 'Pix',
        description: 'Arbitraje USDT/BRL + 1,0% fee',
        category: 'pix_api' as const,
        unitRate: spotBrlCost * cryptoRatio * 1.01,
        status: 'live' as const,
        editable: false,
        accentColor: '#0284C7',
        monogram: 'US',
      },
      {
        id: 'uy_oca',
        name: 'OCA / Midinero',
        shortTag: 'Card',
        description: 'Tarjetas locales con comisión FX (~2,8%)',
        category: 'pix_estimated' as const,
        unitRate: spotBrlCost * 1.028,
        status: 'estimated' as const,
        editable: true,
        accentColor: '#EA580C',
        monogram: 'Mi',
      },
      {
        id: 'uy_card_bank',
        name: 'Tarjeta bancaria en UYU',
        shortTag: 'UYU',
        description: 'Dólar pizarra + recargo exterior (~4,5%)',
        category: 'card_local' as const,
        unitRate: spotBrlCost * 1.045,
        status: 'live' as const,
        editable: false,
        accentColor: '#78716C',
        monogram: 'TC',
      },
    ];
  }

  if (countryCode === 'CL') {
    return [
      {
        id: 'cl_global66',
        name: 'Global66 / Wise',
        shortTag: 'FX',
        description: 'Cambio real + comisión reducida (0,9%)',
        category: 'debit_usd' as const,
        unitRate: spotBrlCost * 1.009,
        status: 'live' as const,
        editable: false,
        accentColor: '#006B3F',
        monogram: 'G6',
      },
      {
        id: 'cl_tenpo',
        name: 'Tenpo / Mach (Pix)',
        shortTag: 'Pix',
        description: 'Tasa referencial prepago (~1,6%)',
        category: 'pix_estimated' as const,
        unitRate: spotBrlCost * 1.016,
        status: 'estimated' as const,
        editable: true,
        accentColor: '#0D9488',
        monogram: 'TM',
      },
      {
        id: 'cl_crypto_pix',
        name: 'Pix con USDT',
        shortTag: 'Pix',
        description: 'USDT/BRL en vivo + 1,1% fee',
        category: 'pix_api' as const,
        unitRate: spotBrlCost * cryptoRatio * 1.011,
        status: 'live' as const,
        editable: false,
        accentColor: '#4F46E5',
        monogram: 'US',
      },
      {
        id: 'cl_card_bank',
        name: 'Tarjeta bancaria en CLP',
        shortTag: 'CLP',
        description: 'Tipo de cambio banco + comisión (~3,8%)',
        category: 'card_local' as const,
        unitRate: spotBrlCost * 1.038,
        status: 'live' as const,
        editable: false,
        accentColor: '#78716C',
        monogram: 'TC',
      },
    ];
  }

  if (countryCode === 'CO') {
    return [
      {
        id: 'co_global66',
        name: 'Global66 / Wise',
        shortTag: 'FX',
        description: 'Cambio interbancario + 1,0%',
        category: 'debit_usd' as const,
        unitRate: spotBrlCost * 1.01,
        status: 'live' as const,
        editable: false,
        accentColor: '#006B3F',
        monogram: 'G6',
      },
      {
        id: 'co_crypto_pix',
        name: 'Pix con USDT',
        shortTag: 'Pix',
        description: 'USDT/BRL en vivo + 1,2% fee',
        category: 'pix_api' as const,
        unitRate: spotBrlCost * cryptoRatio * 1.012,
        status: 'live' as const,
        editable: false,
        accentColor: '#0284C7',
        monogram: 'US',
      },
      {
        id: 'co_nequi',
        name: 'Billetera local (Estimado)',
        shortTag: 'App',
        description: 'Editable según tu app del día',
        category: 'pix_estimated' as const,
        unitRate: spotBrlCost * 1.022,
        status: 'estimated' as const,
        editable: true,
        accentColor: '#E11D48',
        monogram: 'BL',
      },
      {
        id: 'co_card_bank',
        name: 'Tarjeta bancaria en COP',
        shortTag: 'COP',
        description: 'TRM + recargo internacional (~4,2%)',
        category: 'card_local' as const,
        unitRate: spotBrlCost * 1.042,
        status: 'live' as const,
        editable: false,
        accentColor: '#78716C',
        monogram: 'TC',
      },
    ];
  }

  if (countryCode === 'VE') {
    return [
      {
        id: 've_crypto_pix',
        name: 'Pix vía USDT (Binance)',
        shortTag: 'Pix',
        description: 'Tasa USDT/BRL en vivo + 1,0% fee',
        category: 'pix_api' as const,
        unitRate: spotBrlCost * cryptoRatio * 1.01,
        status: 'live' as const,
        editable: false,
        accentColor: '#F59E0B',
        monogram: 'Bi',
      },
      {
        id: 've_wallet_usd',
        name: 'Zinli / Wally (USD)',
        shortTag: 'USD',
        description: 'Editable según recarga efectiva',
        category: 'pix_estimated' as const,
        unitRate: spotBrlCost * 1.025,
        status: 'estimated' as const,
        editable: true,
        accentColor: '#6D28D9',
        monogram: 'ZW',
      },
      {
        id: 've_card_bank',
        name: 'Tarjeta internacional',
        shortTag: 'FX',
        description: 'Conversión bancaria estimada (+5,0%)',
        category: 'card_local' as const,
        unitRate: spotBrlCost * 1.05,
        status: 'estimated' as const,
        editable: false,
        accentColor: '#78716C',
        monogram: 'TC',
      },
    ];
  }

  // GLOBAL (USD or EUR)
  return [
    {
      id: 'gl_wise',
      name: 'Wise / Revolut',
      shortTag: 'FX',
      description: 'Tasa interbancaria + 0,5% fee',
      category: 'debit_usd' as const,
      unitRate: spotBrlCost * 1.005,
      status: 'live' as const,
      editable: false,
      accentColor: '#006B3F',
      monogram: 'Wi',
    },
    {
      id: 'gl_crypto_pix',
      name: 'Pix vía USDT',
      shortTag: 'Pix',
      description: 'Referencia USDT/BRL + 0,9% fee',
      category: 'pix_api' as const,
      unitRate: spotBrlCost * cryptoRatio * 1.009,
      status: 'live' as const,
      editable: false,
      accentColor: '#0284C7',
      monogram: 'Px',
    },
    {
      id: 'gl_debit',
      name: 'Débito sin fee FX',
      shortTag: 'Card',
      description: 'Red Visa/Mastercard (+1,0% spread)',
      category: 'pix_estimated' as const,
      unitRate: spotBrlCost * 1.01,
      status: 'estimated' as const,
      editable: true,
      accentColor: '#1E40AF',
      monogram: 'DB',
    },
    {
      id: 'gl_card_bank',
      name: 'Tarjeta con comisión FX',
      shortTag: 'FX+',
      description: 'Banco tradicional (+3,5% fee exterior)',
      category: 'card_local' as const,
      unitRate: spotBrlCost * 1.035,
      status: 'live' as const,
      editable: false,
      accentColor: '#78716C',
      monogram: 'TC',
    },
  ];
}

export function formatMoney(
  amount: number,
  symbol: string,
  locale: string,
  decimals: number,
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
  return `${symbol}\u00A0${formatted}`;
}

export function formatBrl(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = Math.abs(safe % 1) > 0.001;
  return `R$\u00A0${new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(safe)}`;
}

export function formatClockHHMM(timestamp: number): string {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return '--:--';
  const d = new Date(timestamp);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function filterPaymentOptions(
  options: PaymentOption[],
  filter: PaymentFilter,
): PaymentOption[] {
  if (filter === 'all') return options;
  if (filter === 'pix') {
    return options.filter((o) => o.category === 'pix_api' || o.category === 'pix_estimated');
  }
  if (filter === 'card_usd') {
    return options.filter(
      (o) =>
        o.category === 'debit_usd' ||
        o.category === 'credit_mep' ||
        o.category === 'card_local',
    );
  }
  return options.filter((o) => o.category === 'cash');
}

export function formatRelativeTime(timestamp: number, now = Date.now()): string {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return 'sin fecha';
  const diffMin = Math.max(0, Math.floor((now - timestamp) / 60000));
  if (diffMin === 0) return 'hace instantes';
  if (diffMin === 1) return 'hace 1 min';
  if (diffMin < 60) return `hace ${diffMin} min`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs === 1) return 'hace 1 h';
  if (diffHrs < 24) return `hace ${diffHrs} h`;
  return `a las ${formatClockHHMM(timestamp)}`;
}
