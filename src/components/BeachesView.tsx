import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Flag,
  HelpCircle,
  Loader2,
  MapPin,
  Microscope,
  Search,
} from 'lucide-react';
import type {
  BeachCitySummary,
  BeachPoint,
  BeachStateSummary,
  BeachStatus,
  BeachesResponse,
} from '../types/travel';
import { filterBeachesByStatusAndQuery } from '../utils/beachParser';

const BRAZIL_DEFAULT_CENTER: [number, number] = [-18.5, -43.5];
const BRAZIL_DEFAULT_ZOOM = 4;

// Subtle visual pill offsets (px) when viewing state summary pills across all of Brazil
const OVERVIEW_HUB_OFFSETS: Record<string, { dx: number; dy: number }> = {
  MA: { dx: 48, dy: -6 },
  CE: { dx: 18, dy: -22 },
  PB: { dx: 52, dy: -16 },
  PE: { dx: 64, dy: 4 },
  AL: { dx: 50, dy: 24 },
  SE: { dx: 48, dy: 8 },
  ES: { dx: 50, dy: -6 },
  RJ: { dx: 56, dy: 6 },
  SP: { dx: -50, dy: 4 },
  PR: { dx: -46, dy: 12 },
  RS: { dx: -38, dy: 20 },
  DF: { dx: 0, dy: -22 },
};

// Coastal states whose agencies publish bulletins without an automated feed yet
const EXTRA_OFFICIAL_PORTALS = [
  {
    uf: 'RN',
    name: 'Rio Grande do Norte',
    agency: 'IDEMA-RN',
    note: 'Programa Água Azul (Natal, Pipa, Genipabu)',
    url: 'https://www.idema.rn.gov.br/',
  },
  {
    uf: 'PI',
    name: 'Piauí',
    agency: 'SEMARH-PI',
    note: 'Litoral piauiense (Luís Correia, Barra Grande)',
    url: 'https://www.semarh.pi.gov.br/',
  },
  {
    uf: 'PA',
    name: 'Pará',
    agency: 'SEMAS-PA',
    note: 'Playas oceánicas y de río (Salinópolis, Alter do Chão)',
    url: 'https://www.semas.pa.gov.br/',
  },
];

type MapDisplayMode = 'flags' | 'states';

interface BeachesViewProps {
  data: BeachesResponse | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
}

interface CameraTarget {
  lat: number;
  lng: number;
  zoom: number;
  key: string;
}

interface CityMapEntry {
  key: string;
  state: BeachStateSummary;
  city: BeachCitySummary;
  lat: number;
  lng: number;
  filteredProprias: number;
  filteredImproprias: number;
  filteredIndisponiveis: number;
  filteredBeaches: BeachPoint[];
}

function getStatusUi(status: BeachStatus) {
  if (status === 'propria') {
    return {
      label: 'Apta para baño (bacterias bajo límite)',
      short: 'Apta',
      bg: '#006B3F',
      fill: '#10B981',
      border: '#FFFFFF',
      textClass: 'text-[#006B3F] dark:text-[#6EE7B7]',
      softBgClass: 'bg-[#E8F3EE] dark:bg-[#143024]',
    };
  }
  if (status === 'impropria') {
    return {
      label: 'Bandera roja — No apta (bacterias / E. coli)',
      short: 'Bandera roja',
      bg: '#DC2626',
      fill: '#EF4444',
      border: '#FFFFFF',
      textClass: 'text-[#B91C1C] dark:text-[#FCA5A5]',
      softBgClass: 'bg-[#FEE2E2] dark:bg-[#2A1516]',
    };
  }
  return {
    label: 'Sin datos / Análisis suspendido',
    short: 'Sin datos',
    bg: '#78716C',
    fill: '#78716C',
    border: '#FFFFFF',
    textClass: 'text-[#57534E] dark:text-[#A3ACA6]',
    softBgClass: 'bg-[#F5F5F4] dark:bg-[#242D28]',
  };
}

function createFlagSvg(flagColor: string, size: number, strokeColor = '#FFFFFF'): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 26');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(Math.round((size * 26) / 24)));
  svg.setAttribute('aria-hidden', 'true');

  // Flag pole
  const pole = document.createElementNS(ns, 'path');
  pole.setAttribute('d', 'M5 3v20');
  pole.setAttribute('stroke', strokeColor);
  pole.setAttribute('stroke-width', '2.8');
  pole.setAttribute('stroke-linecap', 'round');

  const poleInner = document.createElementNS(ns, 'path');
  poleInner.setAttribute('d', 'M5 3v20');
  poleInner.setAttribute('stroke', '#1C1917');
  poleInner.setAttribute('stroke-width', '1.4');
  poleInner.setAttribute('stroke-linecap', 'round');

  // Waving pennant
  const cloth = document.createElementNS(ns, 'path');
  cloth.setAttribute('d', 'M6 4.2c3.5-1.5 6.8 1.5 11.2 0 .9-.3 1.8.4 1.8 1.3v6.8c0 .6-.3 1.1-.9 1.3-4.3 1.6-7.6-1.4-12.1 0V4.2z');
  cloth.setAttribute('fill', flagColor);
  cloth.setAttribute('stroke', strokeColor);
  cloth.setAttribute('stroke-width', '1.6');
  cloth.setAttribute('stroke-linejoin', 'round');

  // Base anchor dot
  const base = document.createElementNS(ns, 'circle');
  base.setAttribute('cx', '5');
  base.setAttribute('cy', '23.2');
  base.setAttribute('r', '1.8');
  base.setAttribute('fill', flagColor);
  base.setAttribute('stroke', strokeColor);
  base.setAttribute('stroke-width', '1');

  svg.append(pole, poleInner, cloth, base);
  return svg;
}

function buildBeachFlagIcon(status: BeachStatus): L.DivIcon {
  const ui = getStatusUi(status);
  const size = status === 'impropria' ? 22 : 18;
  const wrap = document.createElement('div');
  wrap.className = 'flex items-end justify-center cursor-pointer transition-transform hover:scale-125';
  wrap.append(createFlagSvg(ui.bg, size, '#FFFFFF'));

  const height = Math.round((size * 26) / 24);
  return L.divIcon({
    html: wrap,
    className: 'leaflet-flag-icon',
    iconSize: [size, height],
    iconAnchor: [Math.round((size * 5) / 24), height - 2],
    popupAnchor: [4, -(height - 4)],
  });
}

function buildCityFlagIcon(entry: CityMapEntry, showCountBadge: boolean): L.DivIcon {
  const ok = entry.filteredProprias;
  const bad = entry.filteredImproprias;

  let flagColor = '#78716C';
  if (ok > 0 && bad > 0) flagColor = '#D97706'; // Mixed: safe & red-flag beaches in same city
  else if (bad > 0) flagColor = '#DC2626';
  else if (ok > 0) flagColor = '#006B3F';

  const size = 21;
  const height = Math.round((size * 26) / 24);

  const wrap = document.createElement('div');
  wrap.className = 'relative inline-flex items-end cursor-pointer';
  wrap.append(createFlagSvg(flagColor, size, '#FFFFFF'));

  if (showCountBadge) {
    const badge = document.createElement('span');
    badge.className =
      'absolute -top-1.5 left-4 whitespace-nowrap rounded-full border border-white bg-[#1C1917]/95 px-1.5 py-[1px] text-[9px] font-bold leading-tight text-white shadow-sm font-tabular';
    if (ok > 0 && bad > 0) {
      const okEl = document.createElement('span');
      okEl.style.color = '#6EE7B7';
      okEl.textContent = String(ok);
      const sep = document.createTextNode('/');
      const badEl = document.createElement('span');
      badEl.style.color = '#FCA5A5';
      badEl.textContent = String(bad);
      badge.append(okEl, sep, badEl);
    } else if (bad > 0) {
      badge.style.backgroundColor = '#991B1B';
      badge.textContent = `${bad}`;
    } else {
      badge.style.backgroundColor = '#005230';
      badge.textContent = `${ok}`;
    }
    wrap.append(badge);
  }

  return L.divIcon({
    html: wrap,
    className: 'leaflet-flag-icon',
    iconSize: [size, height],
    iconAnchor: [Math.round((size * 5) / 24), height - 2],
    popupAnchor: [6, -(height - 4)],
  });
}

function buildSafeBeachPopup(pt: BeachPoint): HTMLElement {
  const ui = getStatusUi(pt.status);
  const wrap = document.createElement('div');
  wrap.className = 'text-[#1C1917] dark:text-[#F3F4F2] space-y-1.5 min-w-[215px] max-w-[265px]';

  const statusRow = document.createElement('div');
  statusRow.className = 'flex items-center gap-1.5';
  statusRow.append(createFlagSvg(ui.bg, 15, '#FFFFFF'));
  const statusText = document.createElement('span');
  statusText.className = `text-xs font-extrabold leading-tight ${ui.textClass}`;
  statusText.textContent = ui.label;
  statusRow.append(statusText);

  const title = document.createElement('p');
  title.className = 'font-display text-sm font-extrabold leading-tight m-0';
  title.textContent = pt.name;

  const city = document.createElement('p');
  city.className = 'text-xs text-[#57534E] dark:text-[#A3ACA6] m-0';
  city.textContent = `${pt.city}, ${pt.state} · Punto exacto GPS`;

  const ref = document.createElement('p');
  ref.className = 'text-[11px] text-[#44403C] dark:text-[#CBD3CE] leading-snug m-0';
  ref.textContent = pt.locationRef;

  const criteria = document.createElement('p');
  criteria.className =
    'text-[10px] font-medium text-[#57534E] dark:text-[#A3ACA6] bg-[#FAF9F6] dark:bg-[#1F2622] rounded-lg px-2 py-1 m-0';
  criteria.textContent = 'Análisis bacteriológico oficial (E. coli / enterococos · CONAMA 274/2000).';

  const source = document.createElement('p');
  source.className = 'text-[11px] text-[#78716C] dark:text-[#8B9690] m-0';
  source.textContent = `Fuente: ${pt.agency} · ${pt.updatedAt}`;

  wrap.append(statusRow, title, city, ref, criteria, source);

  if (/^https?:\/\//i.test(pt.officialUrl)) {
    const link = document.createElement('a');
    link.href = pt.officialUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'inline-block pt-0.5 text-xs font-semibold text-[#006B3F] dark:text-[#6EE7B7] underline';
    link.textContent = 'Ver boletín oficial ↗';
    wrap.append(link);
  }

  return wrap;
}

function buildSafeCityPopup(
  entry: CityMapEntry,
  onFilterCity: (uf: string, cityName: string) => void,
): HTMLElement {
  const { state, city, filteredProprias: ok, filteredImproprias: bad, filteredBeaches } = entry;
  const wrap = document.createElement('div');
  wrap.className = 'text-[#1C1917] dark:text-[#F3F4F2] space-y-1.5 min-w-[230px] max-w-[290px]';

  const header = document.createElement('div');
  header.className = 'flex items-start justify-between gap-2';
  const titleWrap = document.createElement('div');
  const title = document.createElement('p');
  title.className = 'font-display text-sm font-extrabold leading-tight m-0';
  title.textContent = city.name;
  const sub = document.createElement('p');
  sub.className = 'text-[11px] text-[#57534E] dark:text-[#A3ACA6] m-0';
  sub.textContent = `${state.name} (${state.uf}) · Resumen municipal`;
  titleWrap.append(title, sub);

  const flagColor = ok > 0 && bad > 0 ? '#D97706' : bad > 0 ? '#DC2626' : ok > 0 ? '#006B3F' : '#78716C';
  header.append(titleWrap, createFlagSvg(flagColor, 18, '#FFFFFF'));

  const counts = document.createElement('p');
  counts.className = 'text-xs m-0 font-tabular';
  const okSpan = document.createElement('strong');
  okSpan.className = 'text-[#006B3F] dark:text-[#6EE7B7]';
  okSpan.textContent = `${ok} aptas`;
  const sep = document.createTextNode(' · ');
  const badSpan = document.createElement('strong');
  badSpan.className = 'text-[#B91C1C] dark:text-[#FCA5A5]';
  badSpan.textContent = `${bad} bandera roja`;
  counts.append(okSpan, sep, badSpan);

  wrap.append(header, counts);

  // Preview up to 3 red-flag beaches (highest priority for health safety) + up to 2 safe beaches
  const redPreview = filteredBeaches.filter((b) => b.status === 'impropria').slice(0, 3);
  const okPreview = filteredBeaches.filter((b) => b.status === 'propria').slice(0, 2);

  const formatPreviewLine = (b: BeachPoint): string => {
    const cleanRef = b.locationRef && !b.locationRef.startsWith('Punto monitoreado')
      ? b.locationRef.replace(/\s+/g, ' ').trim()
      : '';
    if (!cleanRef) return `• ${b.name}`;
    const shortRef = cleanRef.length > 36 ? `${cleanRef.slice(0, 35).trim()}…` : cleanRef;
    return `• ${b.name} (${shortRef})`;
  };

  if (redPreview.length > 0) {
    const redBox = document.createElement('div');
    redBox.className = 'rounded-lg bg-[#FEF2F2] dark:bg-[#2A1516] px-2 py-1.5 space-y-0.5';
    const redLabel = document.createElement('p');
    redLabel.className = 'text-[10px] font-bold uppercase tracking-wide text-[#991B1B] dark:text-[#FCA5A5] m-0';
    redLabel.textContent = 'Evitar (bacterias / E. coli):';
    redBox.append(redLabel);
    for (const b of redPreview) {
      const line = document.createElement('p');
      line.className = 'text-[11px] text-[#7F1D1D] dark:text-[#FECACA] leading-snug m-0';
      line.textContent = formatPreviewLine(b);
      redBox.append(line);
    }
    if (bad > redPreview.length) {
      const more = document.createElement('p');
      more.className = 'text-[10px] text-[#991B1B] dark:text-[#FCA5A5] m-0';
      more.textContent = `+${bad - redPreview.length} punto(s) más en la lista`;
      redBox.append(more);
    }
    wrap.append(redBox);
  }

  if (okPreview.length > 0) {
    const okBox = document.createElement('div');
    okBox.className = 'rounded-lg bg-[#E8F3EE]/80 dark:bg-[#11251B] px-2 py-1 space-y-0.5';
    const okLabel = document.createElement('p');
    okLabel.className = 'text-[10px] font-bold uppercase tracking-wide text-[#006B3F] dark:text-[#6EE7B7] m-0';
    okLabel.textContent = 'Aptas destacadas:';
    okBox.append(okLabel);
    for (const b of okPreview) {
      const line = document.createElement('p');
      line.className = 'text-[11px] text-[#004D2D] dark:text-[#A7F3D0] leading-snug m-0';
      line.textContent = formatPreviewLine(b);
      okBox.append(line);
    }
    wrap.append(okBox);
  }

  const meta = document.createElement('p');
  meta.className = 'text-[10px] text-[#78716C] dark:text-[#8B9690] m-0';
  meta.textContent = `${state.agency} · CONAMA 274/2000 · ${state.updatedAt}`;

  const actions = document.createElement('div');
  actions.className = 'flex items-center gap-3 pt-0.5';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'text-xs font-semibold text-[#006B3F] dark:text-[#6EE7B7] underline cursor-pointer';
  btn.textContent = 'Ver todas en la lista';
  btn.addEventListener('click', () => onFilterCity(state.uf, city.name));
  actions.append(btn);

  if (/^https?:\/\//i.test(state.officialUrl)) {
    const link = document.createElement('a');
    link.href = state.officialUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'text-xs font-semibold text-[#57534E] dark:text-[#A3ACA6] underline';
    link.textContent = 'Boletín ↗';
    actions.append(link);
  }

  wrap.append(meta, actions);
  return wrap;
}

function buildSafeHubPopup(st: BeachStateSummary, onFilterState: (uf: string) => void): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'text-[#1C1917] dark:text-[#F3F4F2] space-y-1.5 min-w-[205px]';

  const title = document.createElement('p');
  title.className = 'font-display text-sm font-extrabold m-0';
  title.textContent = `${st.name} (${st.uf})`;

  const counts = document.createElement('p');
  counts.className = 'text-xs m-0 font-tabular';
  const okSpan = document.createElement('strong');
  okSpan.className = 'text-[#006B3F] dark:text-[#6EE7B7]';
  okSpan.textContent = `${st.proprias} aptas`;
  const sep = document.createTextNode(' · ');
  const badSpan = document.createElement('strong');
  badSpan.className = 'text-[#B91C1C] dark:text-[#FCA5A5]';
  badSpan.textContent = `${st.improprias} bandera roja`;
  counts.append(okSpan, sep, badSpan);

  const meta = document.createElement('p');
  meta.className = 'text-[11px] text-[#78716C] dark:text-[#8B9690] m-0';
  meta.textContent = `${st.agency} · Bacterias CONAMA 274/2000 · ${st.updatedAt}`;

  const actions = document.createElement('div');
  actions.className = 'flex items-center gap-3 pt-1';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'text-xs font-semibold text-[#006B3F] dark:text-[#6EE7B7] underline cursor-pointer';
  btn.textContent = 'Ver banderas del estado';
  btn.addEventListener('click', () => onFilterState(st.uf));
  actions.append(btn);

  if (/^https?:\/\//i.test(st.officialUrl)) {
    const link = document.createElement('a');
    link.href = st.officialUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'text-xs font-semibold text-[#57534E] dark:text-[#A3ACA6] underline';
    link.textContent = 'Sitio oficial ↗';
    actions.append(link);
  }

  wrap.append(title, counts, meta, actions);
  return wrap;
}

function buildStateHubIcon(st: BeachStateSummary, offset: { dx: number; dy: number }): L.DivIcon {
  const wrap = document.createElement('div');
  wrap.className = 'relative flex items-center justify-center w-0 h-0';

  const dot = document.createElement('span');
  dot.className = 'absolute h-2.5 w-2.5 rounded-full border-2 border-white bg-[#1C1917] shadow-sm';
  dot.setAttribute('aria-hidden', 'true');

  const pill = document.createElement('div');
  pill.style.transform = `translate(${offset.dx}px, ${offset.dy}px)`;
  pill.className =
    'absolute whitespace-nowrap flex items-center gap-1 rounded-full border border-white/90 bg-[#1C1917] px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-white shadow-md cursor-pointer font-tabular';

  const ufEl = document.createElement('span');
  ufEl.textContent = st.uf;
  const okEl = document.createElement('span');
  okEl.style.color = '#6EE7B7';
  okEl.textContent = String(st.proprias);
  const slashEl = document.createElement('span');
  slashEl.style.color = '#78716C';
  slashEl.textContent = '/';
  const badEl = document.createElement('span');
  badEl.style.color = '#FCA5A5';
  badEl.textContent = String(st.improprias);

  pill.append(ufEl, okEl, slashEl, badEl);
  wrap.append(dot, pill);

  return L.divIcon({
    html: wrap,
    className: 'leaflet-state-hub-icon',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function BeachesView({ data, loading, error, onRetry }: BeachesViewProps) {
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | BeachStatus>('all');
  const [query, setQuery] = useState('');
  const [mapMode, setMapMode] = useState<MapDisplayMode>('flags');
  const [cameraTarget, setCameraTarget] = useState<CameraTarget | null>(null);
  const [visibleListLimit, setVisibleListLimit] = useState(60);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markerLookupRef = useRef<Record<string, L.Marker>>({});
  const cityLookupRef = useRef<Record<string, L.Marker>>({});
  const lastCameraKeyRef = useRef<string>('');

  const states = data?.states ?? [];
  const activeStateObj = useMemo(
    () => (selectedState === 'ALL' ? null : states.find((s) => s.uf === selectedState) ?? null),
    [states, selectedState],
  );

  // Lookup city coordinates for quick "Mapa" focus on non-exact-GPS beaches
  const cityCoordsIndex = useMemo(() => {
    const map: Record<string, { lat: number; lng: number }> = {};
    for (const st of states) {
      for (const c of st.cities) {
        if (typeof c.lat === 'number' && typeof c.lng === 'number') {
          map[`${st.uf}::${c.name}`] = { lat: c.lat, lng: c.lng };
        }
      }
    }
    return map;
  }, [states]);

  // All monitored beach points across selected state(s)
  const allBeachesInScope = useMemo(() => {
    if (!data) return [];
    if (activeStateObj) {
      return activeStateObj.cities.flatMap((c) => c.beaches);
    }
    return data.states.flatMap((s) => s.cities.flatMap((c) => c.beaches));
  }, [data, activeStateObj]);

  const filteredList = useMemo(
    () => filterBeachesByStatusAndQuery(allBeachesInScope, statusFilter, query),
    [allBeachesInScope, statusFilter, query],
  );

  // Exact GPS flag markers (SC & BA)
  const mapExactMarkers = useMemo(() => {
    if (!data) return [];
    const scoped =
      selectedState === 'ALL'
        ? data.exactPoints
        : data.exactPoints.filter((p) => p.state === selectedState);
    return filterBeachesByStatusAndQuery(scoped, statusFilter, query);
  }, [data, selectedState, statusFilter, query]);

  // Municipality coastal flags for the other 12 states (RJ, SP, PR, RS, ES, PE, AL, PB, CE, SE, MA, DF)
  const mapCityFlags = useMemo<CityMapEntry[]>(() => {
    if (!data) return [];
    const out: CityMapEntry[] = [];
    for (const st of data.states) {
      if (st.hasExactGps) continue;
      if (selectedState !== 'ALL' && st.uf !== selectedState) continue;
      for (const city of st.cities) {
        if (typeof city.lat !== 'number' || typeof city.lng !== 'number') continue;
        const filteredBeaches = filterBeachesByStatusAndQuery(city.beaches, statusFilter, query);
        if (filteredBeaches.length === 0) continue;
        let filteredProprias = 0;
        let filteredImproprias = 0;
        let filteredIndisponiveis = 0;
        for (const b of filteredBeaches) {
          if (b.status === 'propria') filteredProprias += 1;
          else if (b.status === 'impropria') filteredImproprias += 1;
          else filteredIndisponiveis += 1;
        }
        out.push({
          key: `${st.uf}::${city.name}`,
          state: st,
          city,
          lat: city.lat,
          lng: city.lng,
          filteredProprias,
          filteredImproprias,
          filteredIndisponiveis,
          filteredBeaches,
        });
      }
    }
    return out;
  }, [data, selectedState, statusFilter, query]);

  // State hub summary pills (used when user switches mapMode === 'states')
  const mapStateHubs = useMemo(() => {
    if (!data) return [];
    return data.states.filter(
      (s) =>
        s.hubLat !== null &&
        s.hubLng !== null &&
        (selectedState === 'ALL' || s.uf === selectedState),
    );
  }, [data, selectedState]);

  const handleSelectState = (uf: string) => {
    setSelectedState(uf);
    setVisibleListLimit(60);
    if (uf === 'ALL') {
      setCameraTarget({
        lat: BRAZIL_DEFAULT_CENTER[0],
        lng: BRAZIL_DEFAULT_CENTER[1],
        zoom: BRAZIL_DEFAULT_ZOOM,
        key: `ALL-${Date.now()}`,
      });
      return;
    }
    const found = states.find((s) => s.uf === uf);
    if (found && found.hubLat !== null && found.hubLng !== null) {
      setMapMode('flags');
      setCameraTarget({
        lat: found.hubLat,
        lng: found.hubLng,
        zoom: found.hasExactGps ? 8 : 7,
        key: `${uf}-${Date.now()}`,
      });
    }
  };

  const handleFilterCityFromPopup = (uf: string, cityName: string) => {
    setSelectedState(uf);
    setQuery(cityName);
    setVisibleListLimit(60);
    const listEl = document.getElementById('beaches-search-section');
    listEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFocusBeach = (beach: BeachPoint) => {
    setMapMode('flags');
    if (beach.lat !== null && beach.lng !== null) {
      setCameraTarget({
        lat: beach.lat,
        lng: beach.lng,
        zoom: 13,
        key: `${beach.id}-${Date.now()}`,
      });
      const marker = markerLookupRef.current[beach.id];
      if (marker) marker.openPopup();
      mapContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const cityKey = `${beach.state}::${beach.city}`;
    const cityCoords = cityCoordsIndex[cityKey];
    if (cityCoords) {
      setCameraTarget({
        lat: cityCoords.lat,
        lng: cityCoords.lng,
        zoom: 10,
        key: `${cityKey}-${Date.now()}`,
      });
      const marker = cityLookupRef.current[cityKey];
      if (marker) {
        window.setTimeout(() => marker.openPopup(), 250);
      }
      mapContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    handleSelectState(beach.state);
  };

  // Mount Leaflet map once container appears
  const hasData = Boolean(data);
  useEffect(() => {
    if (!hasData || !mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: BRAZIL_DEFAULT_CENTER,
      zoom: BRAZIL_DEFAULT_ZOOM,
      minZoom: 3,
      maxZoom: 18,
      scrollWheelZoom: true,
    });

    // Free, open-source OpenStreetMap tiles (zero API key, zero cost)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
      markerLookupRef.current = {};
      cityLookupRef.current = {};
    };
  }, [hasData]);

  // Render flags or state summary pills whenever filters, mode, or state change
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;

    group.clearLayers();
    const nextExactLookup: Record<string, L.Marker> = {};
    const nextCityLookup: Record<string, L.Marker> = {};

    if (mapMode === 'states') {
      for (const st of mapStateHubs) {
        if (st.hubLat === null || st.hubLng === null) continue;
        const offset =
          selectedState === 'ALL'
            ? (OVERVIEW_HUB_OFFSETS[st.uf] ?? { dx: 0, dy: 0 })
            : { dx: 0, dy: 0 };
        const hubMarker = L.marker([st.hubLat, st.hubLng], {
          icon: buildStateHubIcon(st, offset),
          zIndexOffset: 500,
          title: `${st.name}: ${st.proprias} aptas, ${st.improprias} bandera roja`,
        });
        hubMarker.bindPopup(buildSafeHubPopup(st, handleSelectState));
        hubMarker.addTo(group);
      }
      markerLookupRef.current = nextExactLookup;
      cityLookupRef.current = nextCityLookup;
      return;
    }

    // Mode 'flags': exact GPS beach flags (SC & BA)
    for (const pt of mapExactMarkers) {
      if (pt.lat === null || pt.lng === null) continue;
      const ui = getStatusUi(pt.status);
      const marker = L.marker([pt.lat, pt.lng], {
        icon: buildBeachFlagIcon(pt.status),
        zIndexOffset: pt.status === 'impropria' ? 350 : 200,
        title: `${pt.name} (${ui.short})`,
      });
      marker.bindTooltip(`${pt.name} · ${ui.short}`, { direction: 'top', offset: [4, -18] });
      marker.bindPopup(buildSafeBeachPopup(pt));
      marker.addTo(group);
      nextExactLookup[pt.id] = marker;
    }

    // Mode 'flags': municipality coastal flags across the other 12 states
    const showBadge = selectedState !== 'ALL';
    for (const entry of mapCityFlags) {
      const marker = L.marker([entry.lat, entry.lng], {
        icon: buildCityFlagIcon(entry, showBadge),
        zIndexOffset: entry.filteredImproprias > 0 ? 420 : 300,
        title: `${entry.city.name} (${entry.state.uf}): ${entry.filteredProprias} aptas, ${entry.filteredImproprias} bandera roja`,
      });
      marker.bindTooltip(
        `${entry.city.name} (${entry.state.uf}) · ${entry.filteredProprias} aptas / ${entry.filteredImproprias} rojas`,
        { direction: 'top', offset: [4, -20] },
      );
      marker.bindPopup(buildSafeCityPopup(entry, handleFilterCityFromPopup));
      marker.addTo(group);
      nextCityLookup[entry.key] = marker;
    }

    markerLookupRef.current = nextExactLookup;
    cityLookupRef.current = nextCityLookup;
  }, [mapMode, mapExactMarkers, mapCityFlags, mapStateHubs, selectedState]);

  // Smooth pan/zoom when cameraTarget updates
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !cameraTarget || cameraTarget.key === lastCameraKeyRef.current) return;
    lastCameraKeyRef.current = cameraTarget.key;
    map.setView([cameraTarget.lat, cameraTarget.lng], cameraTarget.zoom, { animate: true });
  }, [cameraTarget]);

  const statsScope = activeStateObj
    ? {
        total: activeStateObj.total,
        proprias: activeStateObj.proprias,
        improprias: activeStateObj.improprias,
        label: activeStateObj.name,
      }
    : {
        total: data?.totals.points ?? 0,
        proprias: data?.totals.proprias ?? 0,
        improprias: data?.totals.improprias ?? 0,
        label: `${data?.totals.states ?? 0} estados`,
      };

  const properPct =
    statsScope.total > 0 ? Math.round((statsScope.proprias / statsScope.total) * 100) : 0;

  const totalFlagsOnMap = mapExactMarkers.length + mapCityFlags.length;

  return (
    <div className="space-y-5">
      {/* Editorial Intro */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-[#006B3F] dark:text-[#34D399]">
            Análisis bacteriológico oficial · CONAMA 274/2000
          </p>
          <h1 className="mt-0.5 font-display text-2xl sm:text-[1.85rem] font-extrabold tracking-tight text-[#1C1917] dark:text-[#F3F4F2] [text-wrap:balance]">
            Mapa de playas aptas y bacterias en el agua
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#57534E] dark:text-[#A3ACA6] max-w-3xl">
            Estas banderas muestran <strong>análisis oficiales de bacterias (E. coli y enterococos)</strong> en laboratorio,
            no solo clima o marea. Cubrimos {states.length || 14} estados de Brasil con banderas por playa y municipio.
          </p>
        </div>
      </div>

      {/* Loading / Error State */}
      {loading && !data && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] px-6 py-16 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#006B3F] dark:text-[#34D399]" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-[#1C1917] dark:text-[#F3F4F2]">
            Consultando análisis bacteriológicos oficiales de Brasil…
          </p>
          <p className="mt-1 text-xs text-[#57534E] dark:text-[#A3ACA6]">
            Reuniendo reportes de IMA-SC, INEMA-BA, INEA-RJ, CETESB-SP, IAT-PR, FEPAM-RS y más estados.
          </p>
        </div>
      )}

      {!loading && error && !data && (
        <div className="rounded-3xl border border-[#FECACA] dark:border-[#7F1D1D]/60 bg-[#FEF2F2] dark:bg-[#2A1516] p-6 text-center">
          <AlertTriangle className="mx-auto h-7 w-7 text-[#DC2626] dark:text-[#F87171]" aria-hidden="true" />
          <p className="mt-2 text-sm font-bold text-[#991B1B] dark:text-[#FCA5A5]">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-2xl bg-[#006B3F] px-5 text-sm font-semibold text-white hover:bg-[#005230]"
          >
            Reintentar
          </button>
        </div>
      )}

      {data && (
        <>
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#78716C] dark:text-[#8B9690]">
                Puntos relevados
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold font-tabular text-[#1C1917] dark:text-[#F3F4F2]">
                {statsScope.total}
              </p>
              <p className="text-xs text-[#57534E] dark:text-[#A3ACA6]">{statsScope.label}</p>
            </div>
            <div className="rounded-2xl border border-[#BBF7D0] dark:border-[#34D399]/30 bg-[#E8F3EE]/60 dark:bg-[#11251B] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#006B3F] dark:text-[#6EE7B7]">
                Aptas (bacterias OK)
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold font-tabular text-[#006B3F] dark:text-[#34D399]">
                {statsScope.proprias}
              </p>
              <p className="text-xs font-medium text-[#006B3F] dark:text-[#6EE7B7] font-tabular">{properPct}% del total</p>
            </div>
            <div className="rounded-2xl border border-[#FECACA] dark:border-[#F87171]/35 bg-[#FEE2E2]/55 dark:bg-[#2A1516] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#B91C1C] dark:text-[#FCA5A5]">
                Bandera roja
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold font-tabular text-[#B91C1C] dark:text-[#F87171]">
                {statsScope.improprias}
              </p>
              <p className="text-xs text-[#991B1B] dark:text-[#FCA5A5]">Exceso de bacterias</p>
            </div>
            <div className="rounded-2xl border border-[#FDE68A] dark:border-[#F59E0B]/30 bg-[#FEF3C7]/60 dark:bg-[#2A2210] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#92400E] dark:text-[#FCD34D]">
                Regla de lluvia
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-[#92400E] dark:text-[#FBBF24] leading-tight">
                Esperar 24–48 h
              </p>
              <p className="text-xs text-[#92400E] dark:text-[#FCD34D]">tras lluvias intensas</p>
            </div>
          </div>

          {/* Concise Bacteria / CONAMA Explainer */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] px-4 py-3 text-xs text-[#44403C] dark:text-[#CBD3CE]">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EE] dark:bg-[#143024] text-[#006B3F] dark:text-[#34D399]">
              <Microscope className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="leading-relaxed">
              <strong className="text-[#1C1917] dark:text-[#F3F4F2]">¿Qué evalúan estas banderas?</strong>{' '}
              Cada organismo estatal analiza muestras semanales de agua en laboratorio buscando bacterias fecales
              (<em>Escherichia coli</em> y enterococos) bajo la norma federal <strong>CONAMA 274/2000</strong>.
              Incluso con bandera verde, evitá meterte cerca de desagües pluviales o ríos durante las 24–48 h posteriores a lluvias fuertes.
            </p>
          </div>

          {/* State filter chips */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por estado">
            <button
              type="button"
              onClick={() => handleSelectState('ALL')}
              aria-pressed={selectedState === 'ALL'}
              className={`min-h-[36px] rounded-xl px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] ${
                selectedState === 'ALL'
                  ? 'bg-[#006B3F] text-white'
                  : 'border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] text-[#57534E] dark:text-[#A3ACA6] hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45 hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
              }`}
            >
              Todo Brasil ({data.totals.points})
            </button>
            {states.map((st) => {
              const isActive = selectedState === st.uf;
              return (
                <button
                  key={st.uf}
                  type="button"
                  onClick={() => handleSelectState(st.uf)}
                  aria-pressed={isActive}
                  className={`min-h-[36px] rounded-xl px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] dark:focus-visible:ring-[#34D399] font-tabular ${
                    isActive
                      ? 'bg-[#006B3F] text-white'
                      : 'border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] text-[#57534E] dark:text-[#A3ACA6] hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45 hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
                  }`}
                >
                  {st.uf} ({st.improprias}{' '}
                  <span className="sr-only">bandera roja</span>
                  <span aria-hidden="true" className={isActive ? 'text-[#FECACA]' : 'text-[#DC2626] dark:text-[#F87171]'}>
                    ●
                  </span>
                  )
                </button>
              );
            })}
          </div>

          {/* Unified Interactive OpenStreetMap / Leaflet Map (100% Free, No API Key) */}
          <section
            aria-label="Mapa unificado de banderas de playas de Brasil"
            className="rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] overflow-hidden"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E7E5E4] dark:border-[#2A332E] px-4 py-3 sm:px-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-[#006B3F] dark:text-[#6EE7B7]">
                  <Flag className="h-3.5 w-3.5 fill-[#006B3F] dark:fill-[#10B981]" aria-hidden="true" />
                  Apta
                </span>
                <span className="inline-flex items-center gap-1 text-[#B91C1C] dark:text-[#FCA5A5]">
                  <Flag className="h-3.5 w-3.5 fill-[#DC2626] dark:fill-[#EF4444]" aria-hidden="true" />
                  Bandera roja (bacterias)
                </span>
                <span className="inline-flex items-center gap-1 text-[#B45309] dark:text-[#FCD34D]">
                  <Flag className="h-3.5 w-3.5 fill-[#D97706] dark:fill-[#F59E0B]" aria-hidden="true" />
                  Ciudad mixta
                </span>
                <span className="inline-flex items-center gap-1 text-[#57534E] dark:text-[#A3ACA6]">
                  <Flag className="h-3.5 w-3.5 fill-[#78716C]" aria-hidden="true" />
                  Sin datos
                </span>
                {mapMode === 'flags' && (
                  <span className="text-[#78716C] dark:text-[#8B9690] font-normal font-tabular">
                    · {totalFlagsOnMap} banderas visibles
                  </span>
                )}
              </div>

              <div
                role="group"
                aria-label="Modo del mapa"
                className="inline-flex items-center rounded-xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#0E1110] p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={mapMode === 'flags'}
                  onClick={() => setMapMode('flags')}
                  className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    mapMode === 'flags'
                      ? 'bg-white dark:bg-[#1F2622] text-[#1C1917] dark:text-[#F3F4F2] shadow-sm'
                      : 'text-[#57534E] dark:text-[#A3ACA6] hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
                  }`}
                >
                  Banderas
                </button>
                <button
                  type="button"
                  aria-pressed={mapMode === 'states'}
                  onClick={() => setMapMode('states')}
                  className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    mapMode === 'states'
                      ? 'bg-white dark:bg-[#1F2622] text-[#1C1917] dark:text-[#F3F4F2] shadow-sm'
                      : 'text-[#57534E] dark:text-[#A3ACA6] hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
                  }`}
                >
                  Por estado
                </button>
              </div>
            </div>

            <div
              ref={mapContainerRef}
              aria-label="Mapa interactivo de banderas bacteriológicas en playas de Brasil"
              className="h-[400px] sm:h-[500px] lg:h-[540px] w-full relative"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6]/70 dark:bg-[#121614] px-4 py-2 text-[11px] text-[#57534E] dark:text-[#A3ACA6]">
              <span>
                Banderas exactas punto por punto en SC y BA; banderas por municipio en los otros{' '}
                {states.filter((s) => !s.hasExactGps).length || 12} estados. Tocá cualquier bandera para ver el detalle.
              </span>
              <span className="font-medium text-[#78716C] dark:text-[#8B9690]">
                OpenStreetMap gratuito
              </span>
            </div>
          </section>

          {/* Searchable Beach List */}
          <section
            id="beaches-search-section"
            className="rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] overflow-hidden"
          >
            <div className="border-b border-[#E7E5E4] dark:border-[#2A332E] px-5 py-4 sm:px-6 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1C1917] dark:text-[#F3F4F2]">
                    {activeStateObj ? `Playas de ${activeStateObj.name}` : 'Buscador de playas en Brasil'}
                  </h2>
                  <p className="text-xs text-[#57534E] dark:text-[#A3ACA6] font-tabular">
                    {filteredList.length} resultados
                    {activeStateObj ? ` · ${activeStateObj.agency} (${activeStateObj.updatedAt})` : ''}
                  </p>
                </div>

                {/* Status filter */}
                <div className="inline-flex w-fit items-center rounded-xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#0E1110] p-1">
                  {(
                    [
                      { id: 'all', label: 'Todas' },
                      { id: 'propria', label: 'Aptas' },
                      { id: 'impropria', label: 'Bandera roja' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setStatusFilter(tab.id);
                        setVisibleListLimit(60);
                      }}
                      aria-pressed={statusFilter === tab.id}
                      className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                        statusFilter === tab.id
                          ? 'bg-white dark:bg-[#1F2622] text-[#1C1917] dark:text-[#F3F4F2] shadow-sm'
                          : 'text-[#57534E] dark:text-[#A3ACA6] hover:text-[#1C1917] dark:hover:text-[#F3F4F2]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C] dark:text-[#8B9690]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleListLimit(60);
                  }}
                  placeholder="Buscar por playa o ciudad (ej. Jurerê, Copacabana, Bombinhas, Aracaju, São Luís)…"
                  aria-label="Buscar playa o ciudad"
                  className="h-11 w-full rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#0E1110] pl-10 pr-4 text-sm text-[#1C1917] dark:text-[#F3F4F2] placeholder:text-[#78716C] dark:placeholder:text-[#6B756F] focus:border-[#006B3F] dark:focus:border-[#34D399] focus:bg-white dark:focus:bg-[#121714] focus:outline-none focus:ring-2 focus:ring-[#006B3F]/20"
                />
              </div>
            </div>

            {filteredList.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[#57534E] dark:text-[#A3ACA6]">
                No encontramos playas que coincidan con ese filtro.
              </div>
            ) : (
              <ul className="divide-y divide-[#E7E5E4] dark:divide-[#2A332E]">
                {filteredList.slice(0, visibleListLimit).map((beach) => {
                  const ui = getStatusUi(beach.status);
                  const Icon =
                    beach.status === 'propria'
                      ? CheckCircle2
                      : beach.status === 'impropria'
                        ? Flag
                        : HelpCircle;
                  const canFocusMap =
                    (beach.lat !== null && beach.lng !== null) ||
                    Boolean(cityCoordsIndex[`${beach.state}::${beach.city}`]);
                  return (
                    <li
                      key={beach.id}
                      className="flex items-start justify-between gap-3 px-5 py-3.5 sm:px-6 hover:bg-[#FAF9F6] dark:hover:bg-[#1C221E] transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${ui.softBgClass} ${ui.textClass}`}
                          aria-hidden="true"
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-semibold text-sm text-[#1C1917] dark:text-[#F3F4F2]">
                              {beach.name}
                            </span>
                            <span className={`text-[11px] font-bold ${ui.textClass}`}>
                              {ui.short}
                            </span>
                          </div>
                          <p className="text-xs text-[#57534E] dark:text-[#A3ACA6]">
                            {beach.city}, {beach.state} · {beach.locationRef}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#78716C] dark:text-[#8B9690]">
                            {beach.agency} · {beach.updatedAt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {canFocusMap && (
                          <button
                            type="button"
                            onClick={() => handleFocusBeach(beach)}
                            aria-label={`Ver ${beach.name} en el mapa`}
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] px-2.5 text-xs font-semibold text-[#1C1917] dark:text-[#F3F4F2] hover:border-[#006B3F]/50 dark:hover:border-[#34D399]/50 hover:text-[#006B3F] dark:hover:text-[#34D399]"
                          >
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Mapa</span>
                          </button>
                        )}
                        <a
                          href={beach.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Abrir sitio oficial de ${beach.agency}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] text-[#57534E] dark:text-[#A3ACA6] hover:border-[#006B3F]/50 dark:hover:border-[#34D399]/50 hover:text-[#006B3F] dark:hover:text-[#34D399]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {filteredList.length > visibleListLimit && (
              <div className="border-t border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6] dark:bg-[#121614] px-5 py-3 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleListLimit((prev) => prev + 60)}
                  className="min-h-[40px] rounded-xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#1F2622] px-4 text-xs font-semibold text-[#1C1917] dark:text-[#F3F4F2] hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45 hover:text-[#006B3F] dark:hover:text-[#34D399]"
                >
                  Mostrar más ({filteredList.length - visibleListLimit} restantes)
                </button>
              </div>
            )}
          </section>

          {/* Official State Agencies Directory */}
          <section className="rounded-3xl border border-[#E7E5E4] dark:border-[#2A332E] bg-white dark:bg-[#161B18] p-5 sm:p-6">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#F3F4F2]">
              Organismos oficiales consultados ({states.length} con feed en vivo)
            </h2>
            <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#A3ACA6]">
              Cada estado publica semanalmente análisis bacteriológicos (E. coli y enterococos) bajo la Resolución CONAMA 274/2000.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {states.map((st) => (
                <a
                  key={st.uf}
                  href={st.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[#E7E5E4] dark:border-[#2A332E] bg-[#FAF9F6]/70 dark:bg-[#1F2622] px-3.5 py-2.5 transition-colors hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45 hover:bg-white dark:hover:bg-[#242D28]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1C1917] dark:text-[#F3F4F2] truncate">
                      {st.name} ({st.agency})
                    </p>
                    <p className="text-[11px] text-[#57534E] dark:text-[#A3ACA6] font-tabular">
                      {st.updatedAt} · {st.proprias} aptas / {st.improprias} rojas
                    </p>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#78716C] dark:text-[#8B9690]" aria-hidden="true" />
                </a>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-[#E7E5E4] dark:border-[#2A332E]">
              <p className="text-xs font-semibold text-[#57534E] dark:text-[#A3ACA6]">
                Otros estados costeros (consulta directa en su portal oficial):
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {EXTRA_OFFICIAL_PORTALS.map((portal) => (
                  <a
                    key={portal.uf}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-2xl border border-dashed border-[#D6D3D1] dark:border-[#3A453F] bg-[#FAF9F6]/50 dark:bg-[#1A201D] px-3.5 py-2.5 transition-colors hover:border-[#006B3F]/45 dark:hover:border-[#34D399]/45"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1C1917] dark:text-[#F3F4F2] truncate">
                        {portal.name} ({portal.agency})
                      </p>
                      <p className="text-[11px] text-[#57534E] dark:text-[#A3ACA6] truncate">
                        {portal.note}
                      </p>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#78716C] dark:text-[#8B9690]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
