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
  Search,
} from 'lucide-react';
import type {
  BeachPoint,
  BeachStateSummary,
  BeachStatus,
  BeachesResponse,
} from '../types/travel';
import { filterBeachesByStatusAndQuery } from '../utils/beachParser';

const BRAZIL_DEFAULT_CENTER: [number, number] = [-19.5, -40.5];
const BRAZIL_DEFAULT_ZOOM = 4;

// Subtle visual pill offsets (px) when viewing all of Brazil so neighboring coastal hubs never overlap
const OVERVIEW_HUB_OFFSETS: Record<string, { dx: number; dy: number }> = {
  CE: { dx: 18, dy: -22 },
  PB: { dx: 52, dy: -16 },
  PE: { dx: 64, dy: 4 },
  AL: { dx: 50, dy: 24 },
  ES: { dx: 50, dy: -6 },
  RJ: { dx: 56, dy: 6 },
  SP: { dx: -50, dy: 4 },
  PR: { dx: -46, dy: 12 },
  RS: { dx: -38, dy: 20 },
};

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

function getStatusUi(status: BeachStatus) {
  if (status === 'propria') {
    return {
      label: 'Apta para baño',
      short: 'Apta',
      bg: '#006B3F',
      border: '#FFFFFF',
      textClass: 'text-[#006B3F]',
      softBgClass: 'bg-[#E8F3EE]',
    };
  }
  if (status === 'impropria') {
    return {
      label: 'Bandera roja — No apta',
      short: 'Bandera roja',
      bg: '#DC2626',
      border: '#FFFFFF',
      textClass: 'text-[#B91C1C]',
      softBgClass: 'bg-[#FEE2E2]',
    };
  }
  return {
    label: 'Sin datos / Suspendida',
    short: 'Sin datos',
    bg: '#78716C',
    border: '#FFFFFF',
    textClass: 'text-[#57534E]',
    softBgClass: 'bg-[#F5F5F4]',
  };
}

function buildSafeBeachPopup(pt: BeachPoint): HTMLElement {
  const ui = getStatusUi(pt.status);
  const wrap = document.createElement('div');
  wrap.className = 'text-[#1C1917] space-y-1.5 min-w-[200px] max-w-[250px]';

  const statusRow = document.createElement('div');
  statusRow.className = 'flex items-center gap-1.5';
  const dot = document.createElement('span');
  dot.className = 'inline-block h-2.5 w-2.5 rounded-full shrink-0';
  dot.style.backgroundColor = ui.bg;
  const statusText = document.createElement('span');
  statusText.className = `text-xs font-extrabold ${ui.textClass}`;
  statusText.textContent = ui.label;
  statusRow.append(dot, statusText);

  const title = document.createElement('p');
  title.className = 'font-display text-sm font-extrabold leading-tight m-0';
  title.textContent = pt.name;

  const city = document.createElement('p');
  city.className = 'text-xs text-[#57534E] m-0';
  city.textContent = `${pt.city}, ${pt.state}`;

  const ref = document.createElement('p');
  ref.className = 'text-[11px] text-[#44403C] leading-snug m-0';
  ref.textContent = pt.locationRef;

  const source = document.createElement('p');
  source.className = 'text-[11px] text-[#78716C] m-0';
  source.textContent = `Fuente: ${pt.agency} · ${pt.updatedAt}`;

  wrap.append(statusRow, title, city, ref, source);

  if (/^https?:\/\//i.test(pt.officialUrl)) {
    const link = document.createElement('a');
    link.href = pt.officialUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'inline-block pt-0.5 text-xs font-semibold text-[#006B3F] underline';
    link.textContent = 'Ver boletín oficial ↗';
    wrap.append(link);
  }

  return wrap;
}

function buildSafeHubPopup(st: BeachStateSummary, onFilterState: (uf: string) => void): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'text-[#1C1917] space-y-1.5 min-w-[195px]';

  const title = document.createElement('p');
  title.className = 'font-display text-sm font-extrabold m-0';
  title.textContent = `${st.name} (${st.uf})`;

  const counts = document.createElement('p');
  counts.className = 'text-xs m-0 font-tabular';
  const okSpan = document.createElement('strong');
  okSpan.className = 'text-[#006B3F]';
  okSpan.textContent = `${st.proprias} aptas`;
  const sep = document.createTextNode(' · ');
  const badSpan = document.createElement('strong');
  badSpan.className = 'text-[#B91C1C]';
  badSpan.textContent = `${st.improprias} bandera roja`;
  counts.append(okSpan, sep, badSpan);

  const meta = document.createElement('p');
  meta.className = 'text-[11px] text-[#78716C] m-0';
  meta.textContent = `${st.agency} · Boletín del ${st.updatedAt}`;

  const actions = document.createElement('div');
  actions.className = 'flex items-center gap-3 pt-1';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'text-xs font-semibold text-[#006B3F] underline cursor-pointer';
  btn.textContent = 'Ver lista de playas';
  btn.addEventListener('click', () => onFilterState(st.uf));
  actions.append(btn);

  if (/^https?:\/\//i.test(st.officialUrl)) {
    const link = document.createElement('a');
    link.href = st.officialUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'text-xs font-semibold text-[#57534E] underline';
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
  const [cameraTarget, setCameraTarget] = useState<CameraTarget | null>(null);
  const [visibleListLimit, setVisibleListLimit] = useState(60);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markerLookupRef = useRef<Record<string, L.CircleMarker>>({});
  const lastCameraKeyRef = useRef<string>('');

  const states = data?.states ?? [];
  const activeStateObj = useMemo(
    () => (selectedState === 'ALL' ? null : states.find((s) => s.uf === selectedState) ?? null),
    [states, selectedState],
  );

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

  // Exact GPS markers rendered on Leaflet
  const mapExactMarkers = useMemo(() => {
    if (!data) return [];
    const scoped =
      selectedState === 'ALL'
        ? data.exactPoints
        : data.exactPoints.filter((p) => p.state === selectedState);
    return filterBeachesByStatusAndQuery(scoped, statusFilter, query);
  }, [data, selectedState, statusFilter, query]);

  // State hub pins for official states without per-point public GPS JSON
  const mapStateHubs = useMemo(() => {
    if (!data) return [];
    return data.states.filter(
      (s) =>
        !s.hasExactGps &&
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
      setCameraTarget({
        lat: found.hubLat,
        lng: found.hubLng,
        zoom: found.hasExactGps ? 8 : 7,
        key: `${uf}-${Date.now()}`,
      });
    }
  };

  const handleFocusBeach = (beach: BeachPoint) => {
    if (beach.lat !== null && beach.lng !== null) {
      setCameraTarget({
        lat: beach.lat,
        lng: beach.lng,
        zoom: 13,
        key: `${beach.id}-${Date.now()}`,
      });
      const marker = markerLookupRef.current[beach.id];
      if (marker) {
        marker.openPopup();
      }
      mapContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      handleSelectState(beach.state);
    }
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
    };
  }, [hasData]);

  // Render markers whenever filtered points or state hubs change
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;

    group.clearLayers();
    const nextLookup: Record<string, L.CircleMarker> = {};

    // Render exact beach GPS points (SC & BA)
    for (const pt of mapExactMarkers) {
      if (pt.lat === null || pt.lng === null) continue;
      const ui = getStatusUi(pt.status);
      const marker = L.circleMarker([pt.lat, pt.lng], {
        radius: pt.status === 'impropria' ? 6.5 : 5.5,
        fillColor: ui.bg,
        color: ui.border,
        weight: 1.75,
        opacity: 1,
        fillOpacity: 0.95,
      });
      marker.bindTooltip(`${pt.name} (${ui.short})`, { direction: 'top', offset: [0, -4] });
      marker.bindPopup(buildSafeBeachPopup(pt));
      marker.addTo(group);
      nextLookup[pt.id] = marker;
    }
    markerLookupRef.current = nextLookup;

    // Render clickable coastal state hubs for the other 9 states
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
  }, [mapExactMarkers, mapStateHubs, selectedState]);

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

  return (
    <div className="space-y-5">
      {/* Editorial Intro */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-[#006B3F]">
            Balneabilidad oficial unificada
          </p>
          <h1 className="mt-0.5 font-display text-2xl sm:text-[1.85rem] font-extrabold tracking-tight text-[#1C1917] [text-wrap:balance]">
            Mapa de playas aptas y banderas rojas en Brasil
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#57534E] max-w-2xl">
            Datos oficiales de los organismos ambientales de cada estado (Resolución CONAMA 274/2000).
            Tocá cualquier punto o estado en el mapa para ver el estado del agua y la fecha del último boletín.
          </p>
        </div>
      </div>

      {/* Loading / Error State */}
      {loading && !data && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E7E5E4] bg-white px-6 py-16 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#006B3F]" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-[#1C1917]">
            Consultando boletines oficiales de Brasil…
          </p>
          <p className="mt-1 text-xs text-[#57534E]">
            Reuniendo reportes de IMA-SC, INEMA-BA, INEA-RJ, CETESB-SP y más estados.
          </p>
        </div>
      )}

      {!loading && error && !data && (
        <div className="rounded-3xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-center">
          <AlertTriangle className="mx-auto h-7 w-7 text-[#DC2626]" aria-hidden="true" />
          <p className="mt-2 text-sm font-bold text-[#991B1B]">{error}</p>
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
            <div className="rounded-2xl border border-[#E7E5E4] bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#78716C]">
                Puntos relevados
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold font-tabular text-[#1C1917]">
                {statsScope.total}
              </p>
              <p className="text-xs text-[#57534E]">{statsScope.label}</p>
            </div>
            <div className="rounded-2xl border border-[#BBF7D0] bg-[#E8F3EE]/60 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#006B3F]">
                Aptas para baño
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold font-tabular text-[#006B3F]">
                {statsScope.proprias}
              </p>
              <p className="text-xs font-medium text-[#006B3F] font-tabular">{properPct}% del total</p>
            </div>
            <div className="rounded-2xl border border-[#FECACA] bg-[#FEE2E2]/55 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#B91C1C]">
                Bandera roja
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold font-tabular text-[#B91C1C]">
                {statsScope.improprias}
              </p>
              <p className="text-xs text-[#991B1B]">No aptas para bañarse</p>
            </div>
            <div className="rounded-2xl border border-[#FDE68A] bg-[#FEF3C7]/60 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#92400E]">
                Regla de lluvia
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-[#92400E] leading-tight">
                Esperar 24–48 h
              </p>
              <p className="text-xs text-[#92400E]">tras lluvias intensas</p>
            </div>
          </div>

          {/* State filter chips */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por estado">
            <button
              type="button"
              onClick={() => handleSelectState('ALL')}
              aria-pressed={selectedState === 'ALL'}
              className={`min-h-[36px] rounded-xl px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] ${
                selectedState === 'ALL'
                  ? 'bg-[#006B3F] text-white'
                  : 'border border-[#E7E5E4] bg-white text-[#57534E] hover:border-[#006B3F]/45 hover:text-[#1C1917]'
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
                  className={`min-h-[36px] rounded-xl px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B3F] font-tabular ${
                    isActive
                      ? 'bg-[#006B3F] text-white'
                      : 'border border-[#E7E5E4] bg-white text-[#57534E] hover:border-[#006B3F]/45 hover:text-[#1C1917]'
                  }`}
                >
                  {st.uf} ({st.improprias} <span className="sr-only">bandera roja</span>
                  <span aria-hidden="true" className={isActive ? 'text-[#FECACA]' : 'text-[#DC2626]'}>
                    ●
                  </span>
                  )
                </button>
              );
            })}
          </div>

          {/* Unified Interactive OpenStreetMap / Leaflet Map (100% Free, No API Key) */}
          <section
            aria-label="Mapa unificado de playas de Brasil"
            className="rounded-3xl border border-[#E7E5E4] bg-white overflow-hidden"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E5E4] px-4 py-3 sm:px-6">
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-[#006B3F]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#006B3F]" aria-hidden="true" />
                  Apta
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#B91C1C]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
                  Bandera roja
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#57534E]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#78716C]" aria-hidden="true" />
                  Sin datos
                </span>
                <span className="text-[#78716C] font-normal">
                  · Pins exactos en SC y BA; resumen estatal clicable en los otros 9 estados.
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#78716C]">
                Mapa abierto gratuito (OpenStreetMap)
              </span>
            </div>

            <div
              ref={mapContainerRef}
              aria-label="Mapa interactivo de playas aptas y con bandera roja en Brasil"
              className="h-[380px] sm:h-[480px] lg:h-[520px] w-full relative"
            />
          </section>

          {/* Searchable Beach List */}
          <section className="rounded-3xl border border-[#E7E5E4] bg-white overflow-hidden">
            <div className="border-b border-[#E7E5E4] px-5 py-4 sm:px-6 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1C1917]">
                    {activeStateObj ? `Playas de ${activeStateObj.name}` : 'Buscador de playas en Brasil'}
                  </h2>
                  <p className="text-xs text-[#57534E] font-tabular">
                    {filteredList.length} resultados
                    {activeStateObj ? ` · ${activeStateObj.agency} (${activeStateObj.updatedAt})` : ''}
                  </p>
                </div>

                {/* Status filter */}
                <div className="inline-flex w-fit items-center rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-1">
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
                          ? 'bg-white text-[#1C1917] shadow-sm'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleListLimit(60);
                  }}
                  placeholder="Buscar por playa o ciudad (ej. Jurerê, Copacabana, Bombinhas, Ubatuba)…"
                  aria-label="Buscar playa o ciudad"
                  className="h-11 w-full rounded-2xl border border-[#E7E5E4] bg-[#FAF9F6] pl-10 pr-4 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#006B3F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#006B3F]/20"
                />
              </div>
            </div>

            {filteredList.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[#57534E]">
                No encontramos playas que coincidan con ese filtro.
              </div>
            ) : (
              <ul className="divide-y divide-[#E7E5E4]">
                {filteredList.slice(0, visibleListLimit).map((beach) => {
                  const ui = getStatusUi(beach.status);
                  const Icon =
                    beach.status === 'propria'
                      ? CheckCircle2
                      : beach.status === 'impropria'
                        ? Flag
                        : HelpCircle;
                  return (
                    <li
                      key={beach.id}
                      className="flex items-start justify-between gap-3 px-5 py-3.5 sm:px-6 hover:bg-[#FAF9F6] transition-colors"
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
                            <span className="font-semibold text-sm text-[#1C1917]">{beach.name}</span>
                            <span className={`text-[11px] font-bold ${ui.textClass}`}>{ui.short}</span>
                          </div>
                          <p className="text-xs text-[#57534E]">
                            {beach.city}, {beach.state} · {beach.locationRef}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#78716C]">
                            {beach.agency} · {beach.updatedAt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {beach.lat !== null && beach.lng !== null && (
                          <button
                            type="button"
                            onClick={() => handleFocusBeach(beach)}
                            aria-label={`Ver ${beach.name} en el mapa`}
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#E7E5E4] bg-white px-2.5 text-xs font-semibold text-[#1C1917] hover:border-[#006B3F]/50 hover:text-[#006B3F]"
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
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E7E5E4] bg-white text-[#57534E] hover:border-[#006B3F]/50 hover:text-[#006B3F]"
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
              <div className="border-t border-[#E7E5E4] bg-[#FAF9F6] px-5 py-3 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleListLimit((prev) => prev + 60)}
                  className="min-h-[40px] rounded-xl border border-[#E7E5E4] bg-white px-4 text-xs font-semibold text-[#1C1917] hover:border-[#006B3F]/45 hover:text-[#006B3F]"
                >
                  Mostrar más ({filteredList.length - visibleListLimit} restantes)
                </button>
              </div>
            )}
          </section>

          {/* Official State Agencies Directory */}
          <section className="rounded-3xl border border-[#E7E5E4] bg-white p-5 sm:p-6">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#1C1917]">
              Organismos oficiales consultados
            </h2>
            <p className="mt-0.5 text-xs text-[#57534E]">
              Cada estado publica su boletín oficial semanal bajo los criterios de calidad del agua de CONAMA 274/2000.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {states.map((st) => (
                <a
                  key={st.uf}
                  href={st.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[#E7E5E4] bg-[#FAF9F6]/70 px-3.5 py-2.5 transition-colors hover:border-[#006B3F]/45 hover:bg-white"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1C1917] truncate">
                      {st.name} ({st.agency})
                    </p>
                    <p className="text-[11px] text-[#57534E] font-tabular">
                      {st.updatedAt} · {st.proprias} aptas / {st.improprias} rojas
                    </p>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#78716C]" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
