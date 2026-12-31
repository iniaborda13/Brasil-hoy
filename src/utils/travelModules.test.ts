import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterBeachesByStatusAndQuery,
  formatIsoDateToBR,
  normalizeStatus,
  parseImaScHtml,
  parseInemaBaMarkers,
  parsePraiaLimpaStateHtml,
} from './beachParser';
import { resolveBrazilCityCoords } from './brazilCityCoords';
import { resolveBrazilCityCoords } from './brazilCityCoords';
import {
  POPULAR_BRAZIL_CITIES,
  buildTravelTips,
  describeWeatherCode,
  getUvCategory,
  getWeatherMoodMeta,
  isSunnyOrClearCondition,
} from './weatherTips';
import type { WeatherResponse } from '../types/travel';

test('normalizeStatus distinguishes propria, impropria, and unknown', () => {
  assert.equal(normalizeStatus('PRÓPRIO'), 'propria');
  assert.equal(normalizeStatus('Própria'), 'propria');
  assert.equal(normalizeStatus('IMPRÓPRIO'), 'impropria');
  assert.equal(normalizeStatus('Imprópria'), 'impropria');
  assert.equal(normalizeStatus('SUSPENSO'), 'indisponivel');
  assert.equal(normalizeStatus(''), 'indisponivel');
});

test('parseImaScHtml extracts points and formats latest collection date', () => {
  const sample = `
    <script>
      var pts = [{"CODIGO":"1","MUNICIPIO":"FLORIANÓPOLIS","PONTO_NOME":"Ponto 01","BALNEARIO":"Jurerê","LOCALIZACAO":"Em frente ao posto","LATITUDE":"-27.436","LONGITUDE":"-48.498","ULTIMA_COLETA":"2026-12-21","CONDICAO":"PRÓPRIO"},{"CODIGO":"2","MUNICIPIO":"FLORIANÓPOLIS","PONTO_NOME":"Ponto 02","BALNEARIO":"Canasvieiras","LOCALIZACAO":"Rua X","LATITUDE":"-27.427","LONGITUDE":"-48.458","ULTIMA_COLETA":"2026-12-19","CONDICAO":"IMPRÓPRIO"}];
    </script>
  `;
  const result = parseImaScHtml(sample);
  assert.equal(result.points.length, 2);
  assert.equal(result.updatedAt, '21/12/2026');
  assert.equal(result.points[0].status, 'propria');
  assert.equal(result.points[1].status, 'impropria');
  assert.equal(result.points[0].lat, -27.436);
  assert.equal(result.points[0].coordPrecision, 'exact');
});

test('parseInemaBaMarkers maps categoria 1 to impropria, 2 to propria, and keeps unique IDs', () => {
  const parsed = parseInemaBaMarkers([
    { id: 10, praia: 'Barra', ref: 'Farol', latlng: [-13.01, -38.53], categoria: 2 },
    { id: 10, praia: 'Barra', ref: 'Porto', latlng: [-13.009, -38.525], categoria: 1 },
    { id: 12, praia: 'Sem dados', ref: 'Norte', latlng: [-12.9, -38.4], categoria: 0 },
  ]);
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].status, 'propria');
  assert.equal(parsed[1].status, 'impropria');
  assert.equal(parsed[2].status, 'indisponivel');
  assert.equal(new Set(parsed.map((p) => p.id)).size, 3);
});

test('parsePraiaLimpaStateHtml groups beaches by city with accurate counts', () => {
  const html = `
    <p>Atualizado em 21/12/2026</p>
    <h2><a href="/rj/rio">Rio de Janeiro</a></h2>
    <div class="beach"><div class="status propria">Própria</div><div class="name"><a href="/p1">Copacabana</a></div><div class="location">Posto 4</div></div>
    <div class="beach"><div class="status impropria">Imprópria</div><div class="name"><a href="/p2">Botafogo</a></div><div class="location">Frente à rua X</div></div>
    <h2><a href="/rj/buzios">Búzios</a></h2>
    <div class="beach"><div class="status propria">Própria</div><div class="name"><a href="/p3">Geribá</a></div><div class="location">Meio da praia</div></div>
    <div class="beach"><div class="status impropria">Imprópria</div><div class="name"><a href="/p4">Praça dos Orixás</a> <span class="area">(Lago)</span></div><div class="location">Ponto 04</div></div>
  `;
  const result = parsePraiaLimpaStateHtml(html, {
    uf: 'RJ',
    stateName: 'Rio de Janeiro',
    agency: 'INEA-RJ',
    officialUrl: 'https://www.inea.rj.gov.br/',
  });
  assert.equal(result.updatedAt, '21/12/2026');
  assert.equal(result.cities.length, 2);
  assert.equal(result.cities[0].proprias, 1);
  assert.equal(result.cities[0].improprias, 1);
  assert.equal(result.cities[1].name, 'Búzios');
  assert.equal(result.cities[1].improprias, 1);
  assert.match(result.cities[1].beaches[1].locationRef, /\(Lago\).*Ponto 04/);
  assert.ok(typeof result.cities[0].lat === 'number' && typeof result.cities[0].lng === 'number');
  assert.ok(typeof result.cities[1].lat === 'number' && typeof result.cities[1].lng === 'number');
  assert.equal(result.cities[0].beaches[0].coordPrecision, 'city');
});

test('resolveBrazilCityCoords resolves coastal cities, aliases, and returns null for unknown', () => {
  const rio = resolveBrazilCityCoords('RJ', 'Rio de Janeiro');
  assert.ok(rio && rio[0] < -22 && rio[0] > -24);
  const aliased = resolveBrazilCityCoords('PE', 'Cabo de Sto Agostinho');
  assert.ok(aliased && aliased[0] < -8 && aliased[0] > -9);
  const aj = resolveBrazilCityCoords('SE', "Itaporanga D'Ajuda");
  assert.ok(aj && aj[0] < -10 && aj[0] > -12);
  const sl = resolveBrazilCityCoords('MA', 'São Luís');
  assert.ok(sl && sl[0] < -2 && sl[0] > -3);
  assert.equal(resolveBrazilCityCoords('XX', 'Ciudad Inventada'), null);
});

test('filterBeachesByStatusAndQuery handles accents and status filter', () => {
  const pts = parseInemaBaMarkers([
    { id: 1, praia: 'Jurerê Internacional', ref: 'Norte', latlng: [-27.43, -48.5], categoria: 2 },
    { id: 2, praia: 'Jurerê Tradicional', ref: 'Sul', latlng: [-27.44, -48.49], categoria: 1 },
  ]);
  const res = filterBeachesByStatusAndQuery(pts, 'impropria', 'jurere');
  assert.equal(res.length, 1);
  assert.equal(res[0].name, 'Jurerê Tradicional');
  assert.equal(formatIsoDateToBR('2026-12-25'), '25/12/2026');
});

function makeWeather(overrides: Partial<WeatherResponse['current']> = {}, minTemp = 22): WeatherResponse {
  return {
    lat: -27.59,
    lng: -48.54,
    locationName: 'Florianópolis',
    regionLabel: 'SC, Brasil',
    timezone: 'America/Sao_Paulo',
    fetchedAt: Date.now(),
    current: {
      time: '2026-12-27T12:00',
      temperature: 26,
      feelsLike: 27,
      humidity: 68,
      windSpeed: 12,
      precipitation: 0,
      weatherCode: 0,
      uvIndex: 2,
      isDay: true,
      ...overrides,
    },
    hourly: [
      { time: '2026-12-27T12:00', hourLabel: '12:00', temperature: 26, precipitationProbability: 10, weatherCode: 0, uvIndex: 2 },
    ],
    daily: [
      { date: '2026-12-27', dayLabel: 'Hoy', tempMax: 28, tempMin: minTemp, precipitationProbabilityMax: 10, uvIndexMax: 5, weatherCode: 0, sunrise: '05:25', sunset: '19:18' },
    ],
  };
}

test('buildTravelTips recommends sunscreen for high UV during day', () => {
  const tips = buildTravelTips(makeWeather({ uvIndex: 9, isDay: true }));
  assert.ok(tips.some((t) => t.id === 'uv-extreme'));
});

test('buildTravelTips recommends jacket when night is cool or temp drops', () => {
  const nightTips = buildTravelTips(makeWeather({ isDay: false, temperature: 18 }, 16));
  assert.ok(nightTips.some((t) => t.id === 'jacket-now'));

  const dropTips = buildTravelTips(makeWeather({ isDay: true, temperature: 29 }, 19));
  assert.ok(dropTips.some((t) => t.id === 'jacket-later'));
});

test('buildTravelTips alerts on storm, heat, wind, and falls back to pleasant day', () => {
  const stormTips = buildTravelTips(makeWeather({ weatherCode: 95, feelsLike: 33, windSpeed: 35 }));
  assert.ok(stormTips.some((t) => t.id === 'storm'));
  assert.ok(stormTips.some((t) => t.id === 'heat-water'));
  assert.ok(stormTips.some((t) => t.id === 'wind-strong'));

  const stormTipsF = buildTravelTips(makeWeather({ weatherCode: 95, feelsLike: 33, windSpeed: 35 }), 'F');
  const heatTipF = stormTipsF.find((t) => t.id === 'heat-water');
  assert.ok(heatTipF && heatTipF.title.includes('91°F'), `Expected °F in heat tip, got: ${heatTipF?.title}`);

  const calmTips = buildTravelTips(makeWeather({ uvIndex: 1, temperature: 25, feelsLike: 25, windSpeed: 10 }, 22));
  assert.equal(calmTips.length, 1);
  assert.equal(calmTips[0].id, 'great-weather');
});

test('describeWeatherCode and getUvCategory return expected metadata', () => {
  assert.equal(describeWeatherCode(0, false).label, 'Noche despejada');
  assert.equal(describeWeatherCode(63, true).kind, 'rain');
  assert.equal(getUvCategory(11.4).label, 'Extremo');
  assert.equal(getUvCategory(1).label, 'Bajo');
});

test('isSunnyOrClearCondition returns true only for sunny or clear conditions', () => {
  assert.equal(isSunnyOrClearCondition(0, true), true);
  assert.equal(isSunnyOrClearCondition(0, false), true);
  assert.equal(isSunnyOrClearCondition(1, true), true);
  assert.equal(isSunnyOrClearCondition(1, false), false);
  assert.equal(isSunnyOrClearCondition(2, true), false);
  assert.equal(isSunnyOrClearCondition(3, true), false);
  assert.equal(isSunnyOrClearCondition(45, true), false);
  assert.equal(isSunnyOrClearCondition(51, true), false);
  assert.equal(isSunnyOrClearCondition(63, true), false);
  assert.equal(isSunnyOrClearCondition(95, true), false);
  assert.equal(isSunnyOrClearCondition(99, true, 'Sunny'), false);
  assert.equal(isSunnyOrClearCondition(0, true, 'Nublado'), false);
});

test('getWeatherMoodMeta maps WMO codes and day/night to distinct moods', () => {
  assert.equal(getWeatherMoodMeta(0, true).mood, 'sunny');
  assert.equal(getWeatherMoodMeta(1, true).mood, 'sunny');
  assert.equal(getWeatherMoodMeta(0, false).mood, 'night');
  assert.equal(getWeatherMoodMeta(1, false).mood, 'night');
  assert.equal(getWeatherMoodMeta(2, true).mood, 'partly');
  assert.equal(getWeatherMoodMeta(3, true).mood, 'cloudy');
  assert.equal(getWeatherMoodMeta(45, true).mood, 'cloudy');
  assert.equal(getWeatherMoodMeta(53, true).mood, 'rain');
  assert.equal(getWeatherMoodMeta(63, true).mood, 'rain');
  assert.equal(getWeatherMoodMeta(95, true).mood, 'storm');
  assert.match(getWeatherMoodMeta(0, true, 'messi').ariaLabel, /Messi.*Copa del Mundo/);
  assert.match(getWeatherMoodMeta(0, true, 'paredes').ariaLabel, /Paredes.*Copa Sudamericana/);
  assert.equal(getWeatherMoodMeta(0, true, 'paredes').caption, '¡Sol, playa y Sudamericana!');
  assert.match(getWeatherMoodMeta(0, true, 'neymar').ariaLabel, /Neymar/);
});

test('POPULAR_BRAZIL_CITIES includes requested SC and RS beach destinations with valid coordinates', () => {
  const names = POPULAR_BRAZIL_CITIES.map((c) => c.name);
  assert.equal(new Set(names).size, names.length, 'Preset city names should be unique');

  const expected = [
    { name: 'Garopaba', state: 'SC' },
    { name: 'Siriú', state: 'SC' },
    { name: 'Ferrugem', state: 'SC' },
    { name: 'Praia do Rosa', state: 'SC' },
    { name: 'Torres', state: 'RS' },
    { name: 'Tramandaí', state: 'RS' },
  ];

  for (const item of expected) {
    const found = POPULAR_BRAZIL_CITIES.find((c) => c.name === item.name);
    assert.ok(found, `Missing preset destination: ${item.name}`);
    assert.equal(found.state, item.state);
    assert.ok(found.lat < -27 && found.lat > -31, `Unexpected latitude for ${item.name}: ${found.lat}`);
    assert.ok(found.lng < -48 && found.lng > -51, `Unexpected longitude for ${item.name}: ${found.lng}`);
  }
});
