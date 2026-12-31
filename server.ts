import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  groupBeachesByCity,
  parseImaScHtml,
  parseInemaBaMarkers,
  parsePraiaLimpaStateHtml,
} from './src/utils/beachParser.ts';
import type {
  BeachPoint,
  BeachStateSummary,
  BeachesResponse,
  GeocodeResult,
  WeatherDailyItem,
  WeatherHourlyItem,
  WeatherResponse,
} from './src/types/travel.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const BEACH_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface StateFeedDef {
  uf: string;
  name: string;
  slug: string;
  agency: string;
  officialUrl: string;
  hubQuery: string;
}

const PRAIALIMPA_STATES: StateFeedDef[] = [
  {
    uf: 'RJ',
    name: 'Rio de Janeiro',
    slug: 'rio-de-janeiro',
    agency: 'INEA-RJ',
    officialUrl: 'https://www.inea.rj.gov.br/ar-agua-e-solo/balneabilidade-das-praias/',
    hubQuery: 'Rio de Janeiro',
  },
  {
    uf: 'SP',
    name: 'São Paulo',
    slug: 'sao-paulo',
    agency: 'CETESB-SP',
    officialUrl: 'https://cetesb.sp.gov.br/praias/mapa-da-qualidade/',
    hubQuery: 'Ubatuba',
  },
  {
    uf: 'PR',
    name: 'Paraná',
    slug: 'parana',
    agency: 'IAT-PR',
    officialUrl: 'https://www.iat.pr.gov.br/Pagina/Boletim-de-Balneabilidade',
    hubQuery: 'Matinhos',
  },
  {
    uf: 'RS',
    name: 'Rio Grande do Sul',
    slug: 'rio-grande-do-sul',
    agency: 'FEPAM-RS',
    officialUrl: 'https://www.fepam.rs.gov.br/balneabilidade',
    hubQuery: 'Torres',
  },
  {
    uf: 'ES',
    name: 'Espírito Santo',
    slug: 'espirito-santo',
    agency: 'IEMA-ES',
    officialUrl: 'https://iema.es.gov.br/',
    hubQuery: 'Vila Velha',
  },
  {
    uf: 'PE',
    name: 'Pernambuco',
    slug: 'pernambuco',
    agency: 'CPRH-PE',
    officialUrl: 'https://www.cprh.pe.gov.br/',
    hubQuery: 'Recife',
  },
  {
    uf: 'AL',
    name: 'Alagoas',
    slug: 'alagoas',
    agency: 'IMA-AL',
    officialUrl: 'https://www.ima.al.gov.br/',
    hubQuery: 'Maceio',
  },
  {
    uf: 'PB',
    name: 'Paraíba',
    slug: 'paraiba',
    agency: 'SUDEMA-PB',
    officialUrl: 'https://sudema.pb.gov.br/',
    hubQuery: 'Joao Pessoa',
  },
  {
    uf: 'CE',
    name: 'Ceará',
    slug: 'ceara',
    agency: 'SEMACE-CE',
    officialUrl: 'https://www.semace.ce.gov.br/',
    hubQuery: 'Fortaleza',
  },
  {
    uf: 'SE',
    name: 'Sergipe',
    slug: 'sergipe',
    agency: 'ADEMA-SE',
    officialUrl: 'https://www.adema.se.gov.br/',
    hubQuery: 'Aracaju',
  },
  {
    uf: 'MA',
    name: 'Maranhão',
    slug: 'maranhao',
    agency: 'SEMA-MA',
    officialUrl: 'https://www.sema.ma.gov.br/',
    hubQuery: 'Sao Luis',
  },
  {
    uf: 'DF',
    name: 'Distrito Federal (Lago Paranoá)',
    slug: 'distrito-federal',
    agency: 'IBRAM-DF',
    officialUrl: 'https://www.ibram.df.gov.br/',
    hubQuery: 'Brasilia',
  },
];

let beachCache: { data: BeachesResponse; expiresAt: number } | null = null;
let hubCoordsCache: Record<string, { lat: number; lng: number }> = {};
const weatherCache = new Map<string, { data: WeatherResponse; expiresAt: number }>();

async function fetchWithTimeout(url: string, timeoutMs = 8000, headers: Record<string, string> = {}) {
  return fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'User-Agent': 'BrasilHoyApp/1.0',
      ...headers,
    },
  });
}

async function resolveHubCoords(query: string): Promise<{ lat: number; lng: number } | null> {
  if (hubCoordsCache[query]) return hubCoordsCache[query];
  try {
    const res = await fetchWithTimeout(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=3&countryCode=BR&language=es&format=json`,
      6000,
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { results?: Array<{ latitude?: number; longitude?: number; country_code?: string }> };
    const hit = json.results?.find((r) => r.country_code === 'BR') ?? json.results?.[0];
    if (hit && Number.isFinite(hit.latitude) && Number.isFinite(hit.longitude)) {
      const coords = { lat: Number(hit.latitude), lng: Number(hit.longitude) };
      hubCoordsCache[query] = coords;
      return coords;
    }
    return null;
  } catch {
    return null;
  }
}

function countStatuses(points: BeachPoint[]) {
  let proprias = 0;
  let improprias = 0;
  let indisponiveis = 0;
  for (const p of points) {
    if (p.status === 'propria') proprias += 1;
    else if (p.status === 'impropria') improprias += 1;
    else indisponiveis += 1;
  }
  return { proprias, improprias, indisponiveis };
}

function averageCoords(points: BeachPoint[]): { lat: number | null; lng: number | null } {
  let sumLat = 0;
  let sumLng = 0;
  let count = 0;
  for (const p of points) {
    if (p.lat !== null && p.lng !== null && Number.isFinite(p.lat) && Number.isFinite(p.lng)) {
      sumLat += p.lat;
      sumLng += p.lng;
      count += 1;
    }
  }
  if (count === 0) return { lat: null, lng: null };
  return { lat: sumLat / count, lng: sumLng / count };
}

async function fetchAllBeaches(): Promise<BeachesResponse> {
  const sourcesFailed: string[] = [];
  const states: BeachStateSummary[] = [];
  const exactPoints: BeachPoint[] = [];

  const [scRes, baRes, ...plResults] = await Promise.allSettled([
    (async () => {
      const r = await fetchWithTimeout('https://balneabilidade.ima.sc.gov.br/relatorio/mapa', 10000);
      if (!r.ok) throw new Error(`IMA-SC HTTP ${r.status}`);
      return parseImaScHtml(await r.text());
    })(),
    (async () => {
      const r = await fetchWithTimeout(
        'https://balneabilidade.inema.ba.gov.br/index.php/relatoriodebalneabilidade/listaMarcadores',
        10000,
        { 'X-Requested-With': 'XMLHttpRequest' },
      );
      if (!r.ok) throw new Error(`INEMA-BA HTTP ${r.status}`);
      const json = await r.json();
      return parseInemaBaMarkers(json);
    })(),
    ...PRAIALIMPA_STATES.map(async (def) => {
      const [pageRes, coords] = await Promise.all([
        fetchWithTimeout(`https://praialimpa.net/${def.slug}/`, 9000),
        resolveHubCoords(def.hubQuery),
      ]);
      if (!pageRes.ok) throw new Error(`${def.agency} HTTP ${pageRes.status}`);
      const html = await pageRes.text();
      const parsed = parsePraiaLimpaStateHtml(html, {
        uf: def.uf,
        stateName: def.name,
        agency: def.agency,
        officialUrl: def.officialUrl,
      });
      return { def, parsed, coords };
    }),
  ]);

  // Santa Catarina (exact GPS from IMA-SC)
  if (scRes.status === 'fulfilled' && scRes.value.points.length > 0) {
    const pts = scRes.value.points;
    exactPoints.push(...pts);
    const counts = countStatuses(pts);
    const center = averageCoords(pts);
    states.push({
      uf: 'SC',
      name: 'Santa Catarina',
      slug: 'santa-catarina',
      agency: 'IMA-SC',
      officialUrl: 'https://balneabilidade.ima.sc.gov.br/',
      hasExactGps: true,
      hubLat: center.lat,
      hubLng: center.lng,
      updatedAt: scRes.value.updatedAt,
      total: pts.length,
      ...counts,
      cities: groupBeachesByCity(pts),
    });
  } else {
    sourcesFailed.push('IMA-SC');
  }

  // Bahia (exact GPS from INEMA-BA)
  if (baRes.status === 'fulfilled' && baRes.value.length > 0) {
    const pts = baRes.value;
    exactPoints.push(...pts);
    const counts = countStatuses(pts);
    const center = averageCoords(pts);
    states.push({
      uf: 'BA',
      name: 'Bahia',
      slug: 'bahia',
      agency: 'INEMA-BA',
      officialUrl: 'https://balneabilidade.inema.ba.gov.br/',
      hasExactGps: true,
      hubLat: center.lat,
      hubLng: center.lng,
      updatedAt: 'Último boletín INEMA',
      total: pts.length,
      ...counts,
      cities: groupBeachesByCity(pts),
    });
  } else {
    sourcesFailed.push('INEMA-BA');
  }

  // Other 9 coastal states (verified official bulletins aggregated via PraiaLimpa.net)
  for (let i = 0; i < plResults.length; i++) {
    const res = plResults[i];
    const def = PRAIALIMPA_STATES[i];
    if (res.status === 'fulfilled' && res.value.parsed.cities.length > 0) {
      const { cities, updatedAt } = res.value.parsed;
      const allPts = cities.flatMap((c) => c.beaches);
      const counts = countStatuses(allPts);
      const firstCityWithCoords = cities.find((c) => typeof c.lat === 'number' && typeof c.lng === 'number');
      states.push({
        uf: def.uf,
        name: def.name,
        slug: def.slug,
        agency: def.agency,
        officialUrl: def.officialUrl,
        hasExactGps: false,
        hubLat: res.value.coords?.lat ?? firstCityWithCoords?.lat ?? null,
        hubLng: res.value.coords?.lng ?? firstCityWithCoords?.lng ?? null,
        updatedAt,
        total: allPts.length,
        ...counts,
        cities,
      });
    } else {
      sourcesFailed.push(def.agency);
    }
  }

  // Sort states prioritizing major tourist states first (SC, RJ, SP, BA, PR, RS...)
  const order = ['SC', 'RJ', 'SP', 'BA', 'PR', 'RS', 'AL', 'PE', 'CE', 'PB', 'ES', 'SE', 'MA', 'DF'];
  states.sort((a, b) => {
    const ai = order.indexOf(a.uf);
    const bi = order.indexOf(b.uf);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  const totals = states.reduce(
    (acc, s) => {
      acc.states += 1;
      acc.points += s.total;
      acc.proprias += s.proprias;
      acc.improprias += s.improprias;
      acc.indisponiveis += s.indisponiveis;
      return acc;
    },
    { states: 0, points: 0, proprias: 0, improprias: 0, indisponiveis: 0 },
  );

  return {
    fetchedAt: Date.now(),
    states,
    exactPoints,
    totals,
    sourcesFailed,
  };
}

function formatDayLabel(isoDate: string, index: number): string {
  if (index === 0) return 'Hoy';
  if (index === 1) return 'Mañana';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('es-AR', { weekday: 'short', timeZone: 'UTC' })
    .format(date)
    .replace('.', '');
}

function formatHourHHMM(isoDateTime: string): string {
  const m = isoDateTime.match(/T(\d{2}:\d{2})/);
  return m ? m[1] : isoDateTime;
}

async function fetchLocationLabel(lat: number, lng: number): Promise<{ name: string; region: string }> {
  try {
    const r = await fetchWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=es`,
      4500,
    );
    if (!r.ok) return { name: 'Tu ubicación', region: `${lat.toFixed(2)}, ${lng.toFixed(2)}` };
    const data = (await r.json()) as {
      address?: {
        city?: string;
        town?: string;
        village?: string;
        municipality?: string;
        suburb?: string;
        state?: string;
        country?: string;
      };
    };
    const a = data.address ?? {};
    const name = a.city || a.town || a.village || a.municipality || a.suburb || 'Tu ubicación';
    const region = [a.state, a.country].filter(Boolean).join(', ') || `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
    return { name, region };
  } catch {
    return { name: 'Tu ubicación', region: `${lat.toFixed(2)}, ${lng.toFixed(2)}` };
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/beaches', async (req, res) => {
    const force = req.query.refresh === '1';
    if (!force && beachCache && Date.now() < beachCache.expiresAt) {
      res.json(beachCache.data);
      return;
    }

    try {
      const data = await fetchAllBeaches();
      if (data.states.length > 0) {
        beachCache = { data, expiresAt: Date.now() + BEACH_CACHE_TTL_MS };
        res.json(data);
        return;
      }
      if (beachCache) {
        res.json(beachCache.data);
        return;
      }
      res.status(502).json({ error: 'No se pudieron obtener datos oficiales de playas en este momento.' });
    } catch {
      if (beachCache) {
        res.json(beachCache.data);
        return;
      }
      res.status(502).json({ error: 'Error consultando organismos oficiales de balneabilidad.' });
    }
  });

  app.get('/api/geocode', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (q.length < 2 || q.length > 80) {
      res.json({ results: [] });
      return;
    }
    try {
      const apiRes = await fetchWithTimeout(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=es&format=json`,
        6000,
      );
      if (!apiRes.ok) {
        res.status(502).json({ results: [] });
        return;
      }
      const json = (await apiRes.json()) as {
        results?: Array<{
          id?: number;
          name?: string;
          admin1?: string;
          country?: string;
          country_code?: string;
          latitude?: number;
          longitude?: number;
        }>;
      };
      const results: GeocodeResult[] = (json.results ?? [])
        .filter((r) => Number.isFinite(r.latitude) && Number.isFinite(r.longitude) && r.name)
        .map((r) => ({
          id: r.id ?? 0,
          name: r.name ?? '',
          admin1: r.admin1,
          country: r.country,
          countryCode: r.country_code,
          lat: Number(r.latitude),
          lng: Number(r.longitude),
        }));
      res.json({ results });
    } catch {
      res.status(502).json({ results: [] });
    }
  });

  app.get('/api/weather', async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const customName = typeof req.query.name === 'string' ? req.query.name.trim().slice(0, 60) : '';
    const customRegion = typeof req.query.region === 'string' ? req.query.region.trim().slice(0, 80) : '';

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Coordenadas inválidas.' });
      return;
    }

    const cacheKey = `${lat.toFixed(2)}:${lng.toFixed(2)}`;
    const cached = weatherCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      res.json({
        ...cached.data,
        locationName: customName || cached.data.locationName,
        regionLabel: customRegion || cached.data.regionLabel,
      });
      return;
    }

    try {
      const forecastUrl =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
        '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,uv_index,is_day,precipitation' +
        '&hourly=temperature_2m,uv_index,precipitation_probability,weather_code' +
        '&daily=temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max,sunrise,sunset,weather_code' +
        '&timezone=auto&forecast_days=5';

      const [weatherRes, place] = await Promise.all([
        fetchWithTimeout(forecastUrl, 8000),
        customName
          ? Promise.resolve({ name: customName, region: customRegion || 'Brasil' })
          : fetchLocationLabel(lat, lng),
      ]);

      if (!weatherRes.ok) {
        res.status(502).json({ error: 'No se pudo consultar el clima en este momento.' });
        return;
      }

      const json = (await weatherRes.json()) as {
        timezone?: string;
        current?: {
          time?: string;
          temperature_2m?: number;
          apparent_temperature?: number;
          relative_humidity_2m?: number;
          wind_speed_10m?: number;
          uv_index?: number;
          precipitation?: number;
          weather_code?: number;
          is_day?: number;
        };
        hourly?: {
          time?: string[];
          temperature_2m?: number[];
          uv_index?: number[];
          precipitation_probability?: number[];
          weather_code?: number[];
        };
        daily?: {
          time?: string[];
          temperature_2m_max?: number[];
          temperature_2m_min?: number[];
          uv_index_max?: number[];
          precipitation_probability_max?: number[];
          sunrise?: string[];
          sunset?: string[];
          weather_code?: number[];
        };
      };

      const cur = json.current ?? {};
      const currentTime = cur.time ?? '';
      const hTimes = json.hourly?.time ?? [];
      let startHourIdx = hTimes.findIndex((t) => t >= currentTime.slice(0, 13));
      if (startHourIdx < 0) startHourIdx = 0;

      const hourly: WeatherHourlyItem[] = hTimes
        .slice(startHourIdx, startHourIdx + 24)
        .map((t, idx) => {
          const realIdx = startHourIdx + idx;
          return {
            time: t,
            hourLabel: idx === 0 ? 'Ahora' : formatHourHHMM(t),
            temperature: Number(json.hourly?.temperature_2m?.[realIdx] ?? cur.temperature_2m ?? 0),
            uvIndex: Number(json.hourly?.uv_index?.[realIdx] ?? 0),
            precipitationProbability: Number(json.hourly?.precipitation_probability?.[realIdx] ?? 0),
            weatherCode: Number(json.hourly?.weather_code?.[realIdx] ?? cur.weather_code ?? 0),
          };
        });

      const dTimes = json.daily?.time ?? [];
      const daily: WeatherDailyItem[] = dTimes.map((dateStr, idx) => ({
        date: dateStr,
        dayLabel: formatDayLabel(dateStr, idx),
        tempMax: Number(json.daily?.temperature_2m_max?.[idx] ?? 0),
        tempMin: Number(json.daily?.temperature_2m_min?.[idx] ?? 0),
        uvIndexMax: Number(json.daily?.uv_index_max?.[idx] ?? 0),
        precipitationProbabilityMax: Number(json.daily?.precipitation_probability_max?.[idx] ?? 0),
        sunrise: formatHourHHMM(json.daily?.sunrise?.[idx] ?? ''),
        sunset: formatHourHHMM(json.daily?.sunset?.[idx] ?? ''),
        weatherCode: Number(json.daily?.weather_code?.[idx] ?? 0),
      }));

      const payload: WeatherResponse = {
        locationName: place.name,
        regionLabel: place.region,
        lat,
        lng,
        timezone: json.timezone ?? 'America/Sao_Paulo',
        fetchedAt: Date.now(),
        current: {
          time: currentTime,
          temperature: Number(cur.temperature_2m ?? 0),
          feelsLike: Number(cur.apparent_temperature ?? cur.temperature_2m ?? 0),
          humidity: Number(cur.relative_humidity_2m ?? 0),
          windSpeed: Number(cur.wind_speed_10m ?? 0),
          uvIndex: Number(cur.uv_index ?? 0),
          precipitation: Number(cur.precipitation ?? 0),
          weatherCode: Number(cur.weather_code ?? 0),
          isDay: cur.is_day === 1,
        },
        hourly,
        daily,
      };

      weatherCache.set(cacheKey, { data: payload, expiresAt: Date.now() + WEATHER_CACHE_TTL_MS });
      res.json(payload);
    } catch {
      res.status(502).json({ error: 'No se pudo obtener el pronóstico del tiempo.' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist/index.html'));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Brasil Hoy server running on http://localhost:${PORT}`);
  });
}

void startServer();
