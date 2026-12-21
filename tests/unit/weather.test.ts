import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// fresh module graph each test: the dc_live cache is read once at import
async function load() {
  vi.resetModules();
  return import('../../src/services/weather');
}
const json = (b: unknown) =>
  new Response(JSON.stringify(b), { headers: { 'content-type': 'application/json' } });
const current = (o: Record<string, number | string>) => ({
  current: {
    temperature_2m: 22,
    relative_humidity_2m: 50,
    weather_code: 0,
    cloud_cover: 10,
    wind_speed_10m: 12,
    is_day: 1,
    precipitation: 0,
    time: '2026-12-21T14:30',
    ...o,
  },
});

function mock(geo: unknown[], cur: Record<string, number | string> = {}) {
  const f = vi.fn((url: string) =>
    url.includes('geocoding') ? json({ results: geo }) : json(current(cur)),
  );
  vi.stubGlobal('fetch', f);
  return f;
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe('omWeather', () => {
  it('picks the geocoder hit in the venue country (England → United Kingdom)', async () => {
    const { omWeather } = await load();
    const f = mock([
      { country: 'Canada', latitude: 1, longitude: 1 },
      { country: 'United Kingdom', latitude: 51.5, longitude: -0.1 },
    ]);
    await omWeather(["Lord's", 'London', 'England']);
    expect(f.mock.calls[1][0]).toContain('latitude=51.5&longitude=-0.1');
  });

  it('for West Indies venues, picks a Caribbean island', async () => {
    const { omWeather } = await load();
    const f = mock([
      { country: 'United States', latitude: 1, longitude: 1 },
      { country: 'Saint Lucia', latitude: 14, longitude: -61 },
    ]);
    await omWeather(['Daren Sammy', 'Gros Islet', 'West Indies']);
    expect(f.mock.calls[1][0]).toContain('latitude=14&longitude=-61');
  });

  it.each([
    [{ precipitation: 0.4 }, 'rain'],
    [{ weather_code: 61 }, 'rain'],
    [{ cloud_cover: 90 }, 'overcast'],
    [{ cloud_cover: 60 }, 'cloudy'],
    [{ temperature_2m: 31, relative_humidity_2m: 80 }, 'humid'],
    [{}, 'sunny'],
    [{ is_day: 0 }, 'clear'],
  ])('maps %j to %s', async (cur, cond) => {
    const { omWeather } = await load();
    mock([{ country: 'India', latitude: 19, longitude: 72 }], cur as any);
    const w = await omWeather(['Wankhede Stadium', 'Mumbai', 'India']);
    expect(w.condition).toBe(cond);
    expect(w.localTime).toBe('14:30');
    expect(w.sources[0].url).toBe('https://open-meteo.com/');
  });

  it('rejects with code "bad" when the venue is not found', async () => {
    const { omWeather } = await load();
    mock([]);
    await expect(omWeather(['X', 'Nowhere', 'India'])).rejects.toMatchObject({ code: 'bad' });
  });
});

describe('liveWeather', () => {
  it('caches per city for an hour (second call makes no request)', async () => {
    const { liveWeather } = await load();
    const f = mock([{ country: 'India', latitude: 19, longitude: 72 }]);
    const a = await liveWeather(0);
    const b = await liveWeather(0);
    expect(b).toEqual(a);
    expect(f).toHaveBeenCalledTimes(2); // geocode + forecast, once
    expect(JSON.parse(localStorage.getItem('dc_live')!)['wx:Mumbai'].v).toEqual(a);
  });
});
