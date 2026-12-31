import type { MascotCharacter, TravelTip, WeatherResponse } from '../types/travel';
import { formatTemperature, type TemperatureUnit } from './settings';

export interface WeatherCodeInfo {
  label: string;
  kind: 'clear' | 'partly' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'storm';
}

export function describeWeatherCode(code: number, isDay = true): WeatherCodeInfo {
  if (code === 0) return { label: isDay ? 'Despejado' : 'Noche despejada', kind: 'clear' };
  if (code === 1) return { label: isDay ? 'Mayormente soleado' : 'Mayormente despejado', kind: 'partly' };
  if (code === 2) return { label: 'Parcialmente nublado', kind: 'partly' };
  if (code === 3) return { label: 'Nublado', kind: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Neblina', kind: 'fog' };
  if (code >= 51 && code <= 57) return { label: 'Llovizna', kind: 'drizzle' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'Lluvia', kind: 'rain' };
  }
  if (code >= 95 && code <= 99) return { label: 'Tormenta eléctrica', kind: 'storm' };
  return { label: 'Variable', kind: 'partly' };
}

export function isSunnyOrClearCondition(code: number, isDay = true, label?: string): boolean {
  const normalized = (label ?? describeWeatherCode(code, isDay).label).toLowerCase();
  if (/nublado|lluv|lloviz|torment|neblin|niebl|cloud|rain|storm|fog|drizzle|snow|overcast/.test(normalized)) {
    return false;
  }
  if (code === 0) return true;
  if (code === 1) return isDay;
  if (code >= 2) return false;
  return /\b(soleado|despejado|despejada|sunny|clear)\b/.test(normalized);
}

export type WeatherMood = 'sunny' | 'night' | 'partly' | 'cloudy' | 'rain' | 'storm';

export interface WeatherMoodMeta {
  mood: WeatherMood;
  caption: string;
  ariaLabel: string;
}

export function getWeatherMoodMeta(
  code: number,
  isDay = true,
  character: MascotCharacter = 'neymar',
): WeatherMoodMeta {
  const who = character === 'messi' ? 'Messi' : character === 'paredes' ? 'Paredes' : 'Neymar';
  const cupHint =
    character === 'messi'
      ? ' con la Copa del Mundo'
      : character === 'paredes'
        ? ' con la Copa Sudamericana'
        : '';

  if (code >= 95 && code <= 99) {
    return {
      mood: 'storm',
      caption: '¡Ojo con la tormenta!',
      ariaLabel: `${who} sorprendido por tormenta eléctrica con rayos y lluvia${cupHint}`,
    };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      mood: 'rain',
      caption: '¡A sacar el paraguas!',
      ariaLabel: `${who} con paraguas bajo la lluvia${cupHint}`,
    };
  }
  if (code === 3 || code === 45 || code === 48) {
    return {
      mood: 'cloudy',
      caption: code === 3 ? 'Día gris, relax' : 'Neblina en la costa',
      ariaLabel: `${who} tranquilo bajo un día nublado o con neblina${cupHint}`,
    };
  }
  if (code === 0 || (code === 1 && isDay)) {
    return isDay
      ? {
          mood: 'sunny',
          caption:
            character === 'messi'
              ? '¡Sol, playa y la Copa!'
              : character === 'paredes'
                ? '¡Sol, playa y Sudamericana!'
                : '¡A full de sol y playa!',
          ariaLabel: `${who} festejando con lentes de sol en un día soleado${cupHint}`,
        }
      : {
          mood: 'night',
          caption: 'Noche despejada y chill',
          ariaLabel: `${who} disfrutando de una noche despejada y estrellada${cupHint}`,
        };
  }
  if (code === 1 && !isDay) {
    return {
      mood: 'night',
      caption: 'Noche fresca y serena',
      ariaLabel: `${who} disfrutando de una noche mayormente despejada${cupHint}`,
    };
  }
  return {
    mood: 'partly',
    caption: 'Sol entre nubes',
    ariaLabel: `${who} de buen ánimo con sol y nubes${cupHint}`,
  };
}

export function getUvCategory(uv: number): { label: string; colorClass: string } {
  const safe = Number.isFinite(uv) ? Math.max(0, uv) : 0;
  if (safe >= 11) return { label: 'Extremo', colorClass: 'text-[#991B1B] dark:text-[#FCA5A5]' };
  if (safe >= 8) return { label: 'Muy alto', colorClass: 'text-[#B91C1C] dark:text-[#F87171]' };
  if (safe >= 6) return { label: 'Alto', colorClass: 'text-[#C2410C] dark:text-[#FB923C]' };
  if (safe >= 3) return { label: 'Moderado', colorClass: 'text-[#B45309] dark:text-[#FBBF24]' };
  return { label: 'Bajo', colorClass: 'text-[#006B3F] dark:text-[#34D399]' };
}

/**
 * Generates clear, actionable clothing and health recommendations for tourists
 * based on current conditions, UV index, wind, rain, and tonight's temperature drop.
 */
export function buildTravelTips(
  weather: WeatherResponse,
  temperatureUnit: TemperatureUnit = 'C',
): TravelTip[] {
  const tips: TravelTip[] = [];
  const { current, daily, hourly } = weather;
  const today = daily[0];
  const fmtTemp = (celsius: number) => `${formatTemperature(celsius, temperatureUnit)}${temperatureUnit}`;

  const maxUvToday = today ? Math.max(current.uvIndex, today.uvIndexMax) : current.uvIndex;
  const maxRainNext6h = hourly
    .slice(0, 6)
    .reduce((max, h) => Math.max(max, h.precipitationProbability), 0);
  const rainProbToday = today ? Math.max(maxRainNext6h, today.precipitationProbabilityMax) : maxRainNext6h;
  const minNightTemp = today ? today.tempMin : current.temperature;
  const tempDrop = current.temperature - minNightTemp;
  const isStorm = current.weatherCode >= 95;
  const isRainingNow =
    current.precipitation > 0.2 || (current.weatherCode >= 51 && current.weatherCode <= 82);

  // 1. UV / Sunscreen guidance
  if (current.isDay && current.uvIndex >= 8) {
    tips.push({
      id: 'uv-extreme',
      icon: 'sun',
      severity: 'alert',
      title: `Radiación UV ${current.uvIndex >= 11 ? 'extrema' : 'muy alta'} (${current.uvIndex.toFixed(0)})`,
      detail:
        'Ponete protector solar FPS 50+, gorra y lentes con filtro UV. Reaplicá cada 2 horas y buscá sombra entre las 11 y las 16 h.',
    });
  } else if (current.isDay && current.uvIndex >= 6) {
    tips.push({
      id: 'uv-high',
      icon: 'sun',
      severity: 'caution',
      title: `Radiación UV alta (${current.uvIndex.toFixed(0)})`,
      detail:
        'Usá protector solar FPS 30 o 50 antes de bajar a la playa y reaplicá después de meterte al mar.',
    });
  } else if (current.isDay && current.uvIndex >= 3) {
    tips.push({
      id: 'uv-mod',
      icon: 'sun',
      severity: 'info',
      title: `Radiación UV moderada (${current.uvIndex.toFixed(0)})`,
      detail:
        maxUvToday >= 7
          ? `Ahora está moderada, pero hoy llega a UV ${maxUvToday.toFixed(0)}: llevá protector solar en la mochila.`
          : 'Conviene aplicar protector solar liviano si vas a estar varias horas al aire libre.',
    });
  } else if (!current.isDay && maxUvToday >= 7) {
    tips.push({
      id: 'night-info',
      icon: 'moon',
      severity: 'info',
      title: 'Ya cayó el sol',
      detail: 'No hace falta protector solar ahora. Si mañana arrancás temprano en la playa, prepará el FPS 50+.',
    });
  }

  // 2. Evening chill / Jacket recommendation
  if (!current.isDay && current.temperature <= 21) {
    tips.push({
      id: 'jacket-now',
      icon: 'jacket',
      severity: 'caution',
      title: 'Salí con campera o buzo liviano',
      detail: `Hacen ${fmtTemp(current.temperature)} de noche y puede bajar hasta ${fmtTemp(minNightTemp)} cerca de la costa.`,
    });
  } else if (tempDrop >= 6 || minNightTemp <= 19) {
    tips.push({
      id: 'jacket-later',
      icon: 'jacket',
      severity: 'caution',
      title: 'Va a refrescar a la noche: llevá abrigo',
      detail: `De ${fmtTemp(current.temperature)} ahora baja a ${fmtTemp(minNightTemp)}. Un buzo o rompevientos te salva si volvés tarde.`,
    });
  }

  // 3. Rain / Thunderstorm + Beach bathing quality warning
  if (isStorm) {
    tips.push({
      id: 'storm',
      icon: 'rain',
      severity: 'alert',
      title: 'Tormenta eléctrica en la zona',
      detail:
        'Evitá el mar y espacios abiertos. Esperá a que pase la tormenta y recordá que tras lluvias fuertes la calidad del agua baja por 24 a 48 h.',
    });
  } else if (isRainingNow || rainProbToday >= 60) {
    tips.push({
      id: 'rain-likely',
      icon: 'rain',
      severity: 'caution',
      title: isRainingNow ? 'Lluvia ahora: llevá piloto o paraguas' : `Alta chance de lluvia (${Math.round(rainProbToday)}%)`,
      detail:
        'Guardá el celular en funda impermeable y tené un plan bajo techo. Después de lluvias intensas evitá bañarte cerca de canales o ríos.',
    });
  }

  // 4. Heat & Hydration
  if (current.feelsLike >= 31 || current.temperature >= 30) {
    tips.push({
      id: 'heat-water',
      icon: 'water',
      severity: 'caution',
      title: `Mucho calor (ST ${fmtTemp(current.feelsLike)})`,
      detail:
        'Tomá agua seguido incluso sin sed, alterná playa con sombra y evitá caminar largo tramo al sol del mediodía.',
    });
  }

  // 5. Wind alert
  if (current.windSpeed >= 28) {
    tips.push({
      id: 'wind-strong',
      icon: 'wind',
      severity: 'caution',
      title: `Viento fuerte (${Math.round(current.windSpeed)} km/h)`,
      detail:
        'Asegurá bien la sombrilla en la arena y llevá un rompevientos liviano si paseás por la rambla o miradores.',
    });
  }

  // 6. Nice beach day fallback
  if (tips.length === 0) {
    tips.push({
      id: 'great-weather',
      icon: 'beach',
      severity: 'good',
      title: 'Condiciones agradables para salir',
      detail: `Temperatura cómoda (${fmtTemp(current.temperature)}), viento moderado y baja chance de lluvia. ¡Buen momento para disfrutar tus vacaciones!`,
    });
  }

  return tips;
}

export const POPULAR_BRAZIL_CITIES = [
  { name: 'Florianópolis', state: 'SC', lat: -27.5954, lng: -48.548 },
  { name: 'Balneário Camboriú', state: 'SC', lat: -26.9906, lng: -48.6348 },
  { name: 'Bombinhas', state: 'SC', lat: -27.1394, lng: -48.4906 },
  { name: 'Garopaba', state: 'SC', lat: -28.0273, lng: -48.6139 },
  { name: 'Siriú', state: 'SC', lat: -27.9761, lng: -48.6287 },
  { name: 'Ferrugem', state: 'SC', lat: -28.0792, lng: -48.6317 },
  { name: 'Praia do Rosa', state: 'SC', lat: -28.1288, lng: -48.6456 },
  { name: 'Torres', state: 'RS', lat: -29.3353, lng: -49.7269 },
  { name: 'Tramandaí', state: 'RS', lat: -30.01, lng: -50.1516 },
  { name: 'Río de Janeiro', state: 'RJ', lat: -22.9068, lng: -43.1729 },
  { name: 'Búzios', state: 'RJ', lat: -22.7469, lng: -41.8817 },
  { name: 'Arraial do Cabo', state: 'RJ', lat: -22.9661, lng: -42.0278 },
  { name: 'Ubatuba', state: 'SP', lat: -23.4336, lng: -45.0838 },
  { name: 'Ilhabela', state: 'SP', lat: -23.7781, lng: -45.3581 },
  { name: 'Salvador', state: 'BA', lat: -12.9714, lng: -38.5014 },
  { name: 'Porto de Galinhas', state: 'PE', lat: -8.5008, lng: -35.0001 },
  { name: 'Maceió', state: 'AL', lat: -9.6658, lng: -35.7353 },
  { name: 'Fortaleza', state: 'CE', lat: -3.7319, lng: -38.5267 },
];
