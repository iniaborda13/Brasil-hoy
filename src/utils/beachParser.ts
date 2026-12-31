import type { BeachCitySummary, BeachPoint, BeachStatus } from '../types/travel';
import { resolveBrazilCityCoords } from './brazilCityCoords.ts';
import { resolveBrazilCityCoords } from './brazilCityCoords.ts';

interface RawImaPoint {
  CODIGO?: string;
  MUNICIPIO?: string;
  PONTO_NOME?: string;
  BALNEARIO?: string;
  LOCALIZACAO?: string;
  LATITUDE?: string | number;
  LONGITUDE?: string | number;
  ULTIMA_COLETA?: string;
  CONDICAO?: string;
}

interface RawInemaMarker {
  id?: number;
  praia?: string;
  ref?: string;
  latlng?: [number, number];
  categoria?: number;
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number.parseInt(code, 10);
      return Number.isFinite(n) ? String.fromCharCode(n) : _;
    })
    .trim();
}

export function normalizeStatus(raw: string | undefined | null): BeachStatus {
  const val = (raw ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  if (val.includes('impropri') || val.includes('no apta')) return 'impropria';
  if (val.includes('propri') && !val.includes('impropri')) return 'propria';
  return 'indisponivel';
}

export function parseImaScHtml(html: string): { points: BeachPoint[]; updatedAt: string } {
  const match = html.match(/\[\{\s*"CODIGO"[\s\S]*?\}\]/);
  if (!match) {
    return { points: [], updatedAt: '' };
  }

  let parsed: RawImaPoint[] = [];
  try {
    const raw = JSON.parse(match[0]);
    if (Array.isArray(raw)) {
      parsed = raw;
    }
  } catch {
    return { points: [], updatedAt: '' };
  }

  let latestDate = '';
  const points: BeachPoint[] = [];

  for (const item of parsed) {
    const lat = Number(item.LATITUDE);
    const lng = Number(item.LONGITUDE);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const dateStr = typeof item.ULTIMA_COLETA === 'string' ? item.ULTIMA_COLETA : '';
    if (dateStr > latestDate) latestDate = dateStr;

    const name = item.BALNEARIO?.trim() || item.PONTO_NOME?.trim() || 'Playa';
    const city = item.MUNICIPIO?.trim() || 'Santa Catarina';
    const refParts = [item.PONTO_NOME?.trim(), item.LOCALIZACAO?.trim()].filter(Boolean);

    points.push({
      id: `SC-${item.CODIGO ?? 'pt'}-${points.length}`,
      name,
      city,
      state: 'SC',
      stateName: 'Santa Catarina',
      locationRef: refParts.join(' · ') || 'Punto monitoreado IMA-SC',
      status: normalizeStatus(item.CONDICAO),
      lat,
      lng,
      updatedAt: formatIsoDateToBR(dateStr),
      agency: 'IMA-SC',
      officialUrl: 'https://balneabilidade.ima.sc.gov.br/',
      coordPrecision: 'exact',
    });
  }

  return {
    points,
    updatedAt: latestDate ? formatIsoDateToBR(latestDate) : 'Reciente',
  };
}

export function parseInemaBaMarkers(rawMarkers: unknown): BeachPoint[] {
  if (!Array.isArray(rawMarkers)) return [];

  const points: BeachPoint[] = [];
  for (const entry of rawMarkers as RawInemaMarker[]) {
    if (!Array.isArray(entry.latlng) || entry.latlng.length < 2) continue;
    const lat = Number(entry.latlng[0]);
    const lng = Number(entry.latlng[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    // Verified from INEMA-BA mapa.min.js: categoria == 1 => Imprópria, categoria == 2 => Própria
    let status: BeachStatus = 'indisponivel';
    if (entry.categoria === 1) status = 'impropria';
    else if (entry.categoria === 2) status = 'propria';

    points.push({
      id: `BA-${entry.id ?? 'pt'}-${points.length}`,
      name: (entry.praia ?? 'Playa Bahía').trim(),
      city: 'Costa de Bahía',
      state: 'BA',
      stateName: 'Bahia',
      locationRef: (entry.ref ?? 'Punto monitoreado INEMA-BA').trim(),
      status,
      lat,
      lng,
      updatedAt: 'Último boletín INEMA',
      agency: 'INEMA-BA',
      officialUrl: 'https://balneabilidade.inema.ba.gov.br/',
      coordPrecision: 'exact',
    });
  }

  return points;
}

export function parsePraiaLimpaStateHtml(
  html: string,
  meta: {
    uf: string;
    stateName: string;
    agency: string;
    officialUrl: string;
  },
): { cities: BeachCitySummary[]; updatedAt: string } {
  const dateMatch = html.match(/Atualizado em\s+(\d{2}\/\d{2}\/\d{4})/i);
  const updatedAt = dateMatch ? dateMatch[1] : 'Último boletín';

  const cityRegex = /<h2[^>]*>\s*<a[^>]*>([^<]+)<\/a>\s*<\/h2>/gi;
  const headings: Array<{ name: string; index: number }> = [];
  let hMatch: RegExpExecArray | null;
  while ((hMatch = cityRegex.exec(html)) !== null) {
    headings.push({
      name: decodeHtmlEntities(hMatch[1]),
      index: hMatch.index,
    });
  }

  const cities: BeachCitySummary[] = [];
  const beachRegex =
    /<div class="beach">\s*<div class="status ([^"]+)">([^<]+)<\/div>\s*<div class="name">\s*<a[^>]*>([^<]+)<\/a>(?:\s*<span class="area">([^<]*)<\/span>)?\s*<\/div>\s*<div class="location">([^<]*)<\/div>\s*<\/div>/gi;

  for (let i = 0; i < headings.length; i++) {
    const start = headings[i].index;
    const end = i + 1 < headings.length ? headings[i + 1].index : html.length;
    const section = html.slice(start, end);
    const cityName = headings[i].name;

    const beaches: BeachPoint[] = [];
    let bMatch: RegExpExecArray | null;
    beachRegex.lastIndex = 0;
    while ((bMatch = beachRegex.exec(section)) !== null) {
      const statusClass = bMatch[1];
      const statusText = decodeHtmlEntities(bMatch[2]);
      const beachName = decodeHtmlEntities(bMatch[3]);
      const areaNote = bMatch[4] ? decodeHtmlEntities(bMatch[4]) : '';
      const rawLocation = decodeHtmlEntities(bMatch[5]);
      const locationRef = [areaNote, rawLocation].filter(Boolean).join(' · ');

      const status =
        statusClass.includes('impropria') || statusText.toLowerCase().includes('impr')
          ? 'impropria'
          : statusClass.includes('propria') || statusText.toLowerCase().includes('pr')
            ? 'propria'
            : 'indisponivel';

      beaches.push({
        id: `${meta.uf}-${i}-${beaches.length}`,
        name: beachName,
        city: cityName,
        state: meta.uf,
        stateName: meta.stateName,
        locationRef: locationRef || `Punto monitoreado ${meta.agency}`,
        status,
        lat: null,
        lng: null,
        updatedAt,
        agency: meta.agency,
        officialUrl: meta.officialUrl,
        coordPrecision: 'city',
      });
    }

    if (beaches.length === 0) continue;

    const coords = resolveBrazilCityCoords(meta.uf, cityName);
    cities.push(summarizeCity(cityName, beaches, coords));
  }

  return { cities, updatedAt };
}

export function summarizeCity(
  cityName: string,
  beaches: BeachPoint[],
  coords: [number, number] | null = null,
): BeachCitySummary {
  let proprias = 0;
  let improprias = 0;
  let indisponiveis = 0;
  for (const b of beaches) {
    if (b.status === 'propria') proprias += 1;
    else if (b.status === 'impropria') improprias += 1;
    else indisponiveis += 1;
  }
  return {
    name: cityName,
    total: beaches.length,
    proprias,
    improprias,
    indisponiveis,
    lat: coords ? coords[0] : null,
    lng: coords ? coords[1] : null,
    beaches,
  };
}

export function groupBeachesByCity(points: BeachPoint[]): BeachCitySummary[] {
  const buckets: Record<string, BeachPoint[]> = {};
  for (const p of points) {
    const key = p.city || 'General';
    if (!buckets[key]) buckets[key] = [];
    buckets[key].push(p);
  }
  return Object.entries(buckets)
    .map(([cityName, beaches]) => summarizeCity(cityName, beaches))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'es'));
}

export function formatIsoDateToBR(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso || 'Reciente';
  return `${m[3]}/${m[2]}/${m[1]}`;
}

export function filterBeachesByStatusAndQuery(
  points: BeachPoint[],
  statusFilter: 'all' | BeachStatus,
  query: string,
): BeachPoint[] {
  const q = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  return points.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (!q) return true;
    const haystack = `${p.name} ${p.city} ${p.stateName} ${p.state} ${p.locationRef}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return haystack.includes(q);
  });
}
