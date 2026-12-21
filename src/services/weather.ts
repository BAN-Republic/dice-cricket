/**
 * Live weather for a venue from Open-Meteo (free, no key, called straight from the
 * browser). Cached for 1 hour per city in `dc_live`. Logic unchanged from legacy
 * `omWeather` / `liveWeather` (minus the Claude-runtime branch, which never ran on a website).
 */
import { VEN } from '../data/venues';
import { ApiError } from './api';
import { lcGet, lcSet } from './cache';

export interface LiveWeather {
  tempC: number;
  condition: 'rain' | 'overcast' | 'cloudy' | 'humid' | 'sunny' | 'clear';
  humidity: number;
  windKph: number;
  summary: string;
  localTime: string;
  sources: { title: string; url: string }[];
}

/** Venue country (VEN[i][2]) → the country name Open-Meteo's geocoder uses. '' = any Caribbean island. */
export const CTRY: Record<string, string> = {
  England: 'United Kingdom',
  Wales: 'United Kingdom',
  Scotland: 'United Kingdom',
  UAE: 'United Arab Emirates',
  USA: 'United States',
  'West Indies': '',
};

/** V = a VEN row: [ground, city, country, …]. */
export async function omWeather(V: any[], sig?: AbortSignal): Promise<LiveWeather> {
  const g = await (
    await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(V[1])}&count=10&language=en&format=json`,
      { signal: sig },
    )
  ).json();
  const want = CTRY[V[2]] ?? V[2],
    R0: any[] = g.results || [],
    hit =
      R0.find((x) => want && x.country === want) ||
      R0.find(
        (x) =>
          !want &&
          /Antigua|Barbados|Jamaica|Trinidad|Guyana|Grenada|Saint|St\.|Dominica/.test(
            x.country || '',
          ),
      ) ||
      R0[0];
  if (!hit) throw new ApiError('bad', 'Venue not found');
  const w = await (
      await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${hit.latitude}&longitude=${hit.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,cloud_cover,wind_speed_10m,is_day,precipitation&timezone=auto`,
        { signal: sig },
      )
    ).json(),
    c = w.current;
  if (!c) throw new ApiError('bad', 'No current weather');
  const code = c.weather_code,
    rain = c.precipitation > 0 || (code >= 51 && code <= 67) || (code >= 80 && code <= 99),
    t = c.temperature_2m,
    h = c.relative_humidity_2m;
  const cond: LiveWeather['condition'] = rain
    ? 'rain'
    : c.cloud_cover >= 85
      ? 'overcast'
      : c.cloud_cover >= 55
        ? 'cloudy'
        : t >= 28 && h > 70
          ? 'humid'
          : c.is_day
            ? 'sunny'
            : 'clear';
  const sum = {
    rain: 'Rain about',
    overcast: 'Heavy cloud cover',
    cloudy: 'Partly cloudy',
    humid: 'Hot and sticky',
    sunny: 'Bright and sunny',
    clear: 'Clear night',
  }[cond];
  return {
    tempC: t,
    condition: cond,
    humidity: h,
    windKph: c.wind_speed_10m,
    summary: sum,
    localTime: String(c.time || '').slice(11, 16),
    sources: [{ title: 'Open-Meteo', url: 'https://open-meteo.com/' }],
  };
}

/** Weather for venue index `v`, cached 1 h per city. */
export async function liveWeather(v: number, sig?: AbortSignal): Promise<LiveWeather> {
  const V = VEN[v],
    k = 'wx:' + V[1];
  const c = lcGet<LiveWeather>(k, 1);
  if (c) return c;
  const r = await omWeather(V, sig);
  lcSet(k, r);
  return r;
}
