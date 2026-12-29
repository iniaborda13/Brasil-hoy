import type { CryptoYaQuotes, DolarQuotes, MarketSnapshot, ManualOverrides, UserReport } from '../types/rates';
import { BASELINE_SNAPSHOT, isValidPositiveRate } from '../utils/rates';

const STORAGE_KEY_SNAPSHOT = 'realhoy_snapshot_v1';
const STORAGE_KEY_OVERRIDES = 'realhoy_manual_overrides_v1';
const STORAGE_KEY_COUNTRY = 'realhoy_country_v1';
const STORAGE_KEY_REPORTS = 'realhoy_reports_v1';
const STORAGE_KEY_AD_DISMISSED = 'realhoy_sticky_ad_closed_v1';

const FETCH_TIMEOUT_MS = 6500;

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

interface DolarApiEntry {
  casa?: string;
  venta?: number;
  compra?: number;
}

interface CryptoYaExchangeEntry {
  totalAsk?: number;
  ask?: number;
}

interface CriptoYaPixEntry {
  'BRL-ARS'?: { ask?: number; bid?: number; time?: number };
  'USDT-BRL'?: { ask?: number; bid?: number; time?: number };
  'USD-BRL'?: { ask?: number; bid?: number; time?: number };
}

export function loadCachedSnapshot(): MarketSnapshot | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SNAPSHOT);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MarketSnapshot;
    if (
      parsed &&
      typeof parsed.timestamp === 'number' &&
      parsed.dolar &&
      isValidPositiveRate(parsed.dolar.mep) &&
      isValidPositiveRate(parsed.usdBrl)
    ) {
      return {
        ...parsed,
        pixQuotes: parsed.pixQuotes && typeof parsed.pixQuotes === 'object' ? parsed.pixQuotes : {},
        source: 'cached',
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export function saveCachedSnapshot(snapshot: MarketSnapshot): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_SNAPSHOT, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadManualOverrides(): ManualOverrides {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_OVERRIDES);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ManualOverrides;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: ManualOverrides = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (isValidPositiveRate(v)) {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveManualOverrides(overrides: ManualOverrides): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_OVERRIDES, JSON.stringify(overrides));
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedCountry(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY_COUNTRY);
  } catch {
    return null;
  }
}

export function saveCountry(code: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_COUNTRY, code);
  } catch {
    // Ignore storage errors
  }
}

export function loadStickyAdDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY_AD_DISMISSED) === '1';
  } catch {
    return false;
  }
}

export function saveStickyAdDismissed(): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY_AD_DISMISSED, '1');
  } catch {
    // Ignore storage errors
  }
}

export function saveUserReport(report: Omit<UserReport, 'id' | 'createdAt'>): UserReport {
  const saved: UserReport = {
    ...report,
    id: `rep_${Date.now()}`,
    createdAt: Date.now(),
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_REPORTS);
    const prev = raw ? (JSON.parse(raw) as UserReport[]) : [];
    const next = [saved, ...prev].slice(0, 20);
    window.localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return saved;
}

interface CriptoYaDolarResponse {
  oficial?: { ask?: number; price?: number };
  blue?: { ask?: number };
  tarjeta?: { price?: number };
  cripto?: { usdt?: { ask?: number } };
  mep?: {
    al30?: {
      '24hs'?: { price?: number };
      ci?: { price?: number };
    };
  };
}

/**
 * Fetches live rates from DolarApi, CriptoYa Dolar (MEP AL30 validation), CriptoYa Pix
 * (direct exact BRL-ARS rates), CriptoYa USDT/ARS (fallback), Binance Vision USDT/BRL,
 * and Open Exchange Rates.
 */
export async function fetchLiveRates(previous?: MarketSnapshot | null): Promise<MarketSnapshot> {
  const fallback = previous ?? BASELINE_SNAPSHOT;
  const apisOk: string[] = [];
  const apisFailed: string[] = [];

  const [dolarRes, criptoyaDolarRes, pixRes, criptoyaRes, binanceRes, fxRes] = await Promise.allSettled([
    fetchJsonWithTimeout<DolarApiEntry[]>('https://dolarapi.com/v1/dolares'),
    fetchJsonWithTimeout<CriptoYaDolarResponse>('https://criptoya.com/api/dolar'),
    fetchJsonWithTimeout<Record<string, CriptoYaPixEntry>>('https://criptoya.com/api/pix'),
    fetchJsonWithTimeout<Record<string, CryptoYaExchangeEntry>>('https://criptoya.com/api/usdt/ars/1'),
    fetchJsonWithTimeout<{ price?: string }>('https://data-api.binance.vision/api/v3/ticker/price?symbol=USDTBRL')
      .catch(() =>
        fetchJsonWithTimeout<{ ask?: number; totalAsk?: number }>('https://criptoya.com/api/binance/usdt/brl/1')
          .then((d) => ({ price: String(d.ask ?? d.totalAsk ?? '') })),
      ),
    fetchJsonWithTimeout<{ rates?: Record<string, number> }>('https://open.er-api.com/v6/latest/USD'),
  ]);

  const dolar: DolarQuotes = { ...fallback.dolar };
  let dolarApiMep: number | undefined;

  if (dolarRes.status === 'fulfilled' && Array.isArray(dolarRes.value)) {
    const findVenta = (casa: string) => {
      const entry = dolarRes.value.find((item) => item.casa === casa);
      return entry?.venta;
    };
    const mep = findVenta('bolsa');
    const tarjeta = findVenta('tarjeta');
    const oficial = findVenta('oficial');
    const cripto = findVenta('cripto');
    const blue = findVenta('blue');

    if (isValidPositiveRate(mep)) dolarApiMep = mep;
    if (isValidPositiveRate(tarjeta)) dolar.tarjeta = tarjeta;
    if (isValidPositiveRate(oficial)) dolar.oficial = oficial;
    if (isValidPositiveRate(cripto)) dolar.cripto = cripto;
    if (isValidPositiveRate(blue)) dolar.blue = blue;
    apisOk.push('DolarApi');
  } else {
    apisFailed.push('DolarApi');
  }

  let criptoYaMep: number | undefined;
  if (criptoyaDolarRes.status === 'fulfilled' && criptoyaDolarRes.value) {
    const d = criptoyaDolarRes.value;
    const al30 = d.mep?.al30?.['24hs']?.price ?? d.mep?.al30?.ci?.price;
    if (isValidPositiveRate(al30)) criptoYaMep = al30;
    if (!isValidPositiveRate(dolar.blue) && isValidPositiveRate(d.blue?.ask)) {
      dolar.blue = d.blue.ask;
    }
    if (!isValidPositiveRate(dolar.oficial) && isValidPositiveRate(d.oficial?.ask)) {
      dolar.oficial = d.oficial.ask;
    }
  }

  // Prefer CriptoYa AL30 MEP when DolarApi bolsa diverges strongly (>8%) from actual bond MEP
  if (isValidPositiveRate(criptoYaMep) && isValidPositiveRate(dolarApiMep)) {
    const divergence = Math.abs(dolarApiMep - criptoYaMep) / criptoYaMep;
    dolar.mep = divergence > 0.08 ? criptoYaMep : dolarApiMep;
  } else if (isValidPositiveRate(criptoYaMep)) {
    dolar.mep = criptoYaMep;
  } else if (isValidPositiveRate(dolarApiMep)) {
    dolar.mep = dolarApiMep;
  }

  let pixQuotes: MarketSnapshot['pixQuotes'] = {};
  if (pixRes.status === 'fulfilled' && pixRes.value && typeof pixRes.value === 'object') {
    for (const [key, entry] of Object.entries(pixRes.value)) {
      if (!entry || typeof entry !== 'object') continue;
      const brlArsAsk = entry['BRL-ARS']?.ask;
      const usdtBrlBid = entry['USDT-BRL']?.bid;
      const usdBrlBid = entry['USD-BRL']?.bid;
      const time = entry['BRL-ARS']?.time ?? entry['USDT-BRL']?.time ?? entry['USD-BRL']?.time;
      if (isValidPositiveRate(brlArsAsk) || isValidPositiveRate(usdtBrlBid) || isValidPositiveRate(usdBrlBid)) {
        pixQuotes[key] = {
          brlArsAsk: isValidPositiveRate(brlArsAsk) ? brlArsAsk : undefined,
          usdtBrlBid: isValidPositiveRate(usdtBrlBid) ? usdtBrlBid : undefined,
          usdBrlBid: isValidPositiveRate(usdBrlBid) ? usdBrlBid : undefined,
          time: typeof time === 'number' ? time : undefined,
        };
      }
    }
    apisOk.push('CriptoYaPix');
  } else {
    pixQuotes = previous?.pixQuotes ? { ...previous.pixQuotes } : {};
    apisFailed.push('CriptoYaPix');
  }

  // Never pollute live CriptoYa data with stale baseline keys for exchanges missing from the live response
  let criptoya: CryptoYaQuotes = {};
  if (criptoyaRes.status === 'fulfilled' && criptoyaRes.value && typeof criptoyaRes.value === 'object') {
    const pickAsk = (...keys: string[]) => {
      for (const key of keys) {
        const entry = criptoyaRes.value[key];
        if (!entry) continue;
        if (isValidPositiveRate(entry.totalAsk)) return entry.totalAsk;
        if (isValidPositiveRate(entry.ask)) return entry.ask;
      }
      return undefined;
    };
    const belo = pickAsk('belo');
    const lemoncash = pickAsk('lemoncash');
    const fiwind = pickAsk('fiwind');
    const buenbit = pickAsk('buenbit');
    const bitso = pickAsk('bitso', 'bitsoalpha');

    if (belo) criptoya.belo = belo;
    if (lemoncash) criptoya.lemoncash = lemoncash;
    if (fiwind) criptoya.fiwind = fiwind;
    if (buenbit) criptoya.buenbit = buenbit;
    if (bitso) criptoya.bitso = bitso;
    apisOk.push('CriptoYa');
  } else {
    criptoya = previous?.source === 'live' || previous?.source === 'cached' ? { ...previous.criptoya } : {};
    apisFailed.push('CriptoYa');
  }

  let usdtBrl = fallback.usdtBrl;
  if (binanceRes.status === 'fulfilled' && binanceRes.value?.price) {
    const parsed = parseFloat(binanceRes.value.price);
    if (isValidPositiveRate(parsed)) {
      usdtBrl = parsed;
      apisOk.push('Binance');
    } else {
      apisFailed.push('Binance');
    }
  } else {
    apisFailed.push('Binance');
  }

  let usdBrl = fallback.usdBrl;
  const fxRates: Record<string, number> = { ...fallback.fxRates };
  if (fxRes.status === 'fulfilled' && fxRes.value?.rates && typeof fxRes.value.rates === 'object') {
    const brl = fxRes.value.rates.BRL;
    if (isValidPositiveRate(brl)) {
      usdBrl = brl;
    }
    for (const code of ['USD', 'EUR', 'BRL', 'ARS', 'UYU', 'CLP', 'COP', 'VES']) {
      const v = fxRes.value.rates[code];
      if (isValidPositiveRate(v)) {
        fxRates[code] = v;
      }
    }
    apisOk.push('OpenER');
  } else {
    apisFailed.push('OpenER');
  }

  if (apisOk.length === 0) {
    return {
      ...fallback,
      pixQuotes: fallback.pixQuotes ?? {},
      source: previous?.source === 'live' || previous?.source === 'cached' ? 'cached' : 'reference',
      apisOk,
      apisFailed,
    };
  }

  const snapshot: MarketSnapshot = {
    timestamp: Date.now(),
    source: 'live',
    dolar,
    criptoya,
    pixQuotes,
    usdtBrl,
    usdBrl,
    fxRates,
    apisOk,
    apisFailed,
  };
  saveCachedSnapshot(snapshot);
  return snapshot;
}
