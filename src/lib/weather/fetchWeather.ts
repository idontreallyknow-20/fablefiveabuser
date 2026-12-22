import { weatherCodeInfo } from "@/lib/weather/codes";
import type { WeatherData } from "@/lib/weather/useWeather";

/** Current conditions and forecast from Open-Meteo, which needs no key. */
export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  // NB: visibility is an hourly-only variable on Open-Meteo; requesting it in
  // `current` makes the whole call 400.
  url.searchParams.set(
    "current",
    "temperature_2m,apparent_temperature,weather_code,precipitation,snowfall,cloud_cover,wind_speed_10m,is_day,relative_humidity_2m",
  );
  url.searchParams.set(
    "daily",
    "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max",
  );
  url.searchParams.set("hourly", "temperature_2m,weather_code,precipitation_probability,visibility");
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set("timezone", "auto");

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`open-meteo ${res.status}: ${detail.slice(0, 300)}`);
  }
  const raw = (await res.json()) as {
    current: {
      temperature_2m: number;
      apparent_temperature: number;
      weather_code: number;
      precipitation: number;
      snowfall: number;
      cloud_cover: number;
      wind_speed_10m: number;
      is_day: number;
      relative_humidity_2m: number;
    };
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      sunrise: string[];
      sunset: string[];
      precipitation_probability_max: (number | null)[];
    };
    hourly: {
      time: string[];
      temperature_2m: number[];
      weather_code: number[];
      precipitation_probability: (number | null)[];
      visibility?: (number | null)[];
    };
    timezone: string;
  };

  const info = weatherCodeInfo(raw.current.weather_code);
  // visibility is hourly-only; take the current hour, fall back to a
  // cloud-cover estimate so fog scenes still react without the field
  const nowIso = new Date().toISOString().slice(0, 13);
  const hourIdx = Math.max(0, raw.hourly.time.findIndex((t) => t.startsWith(nowIso)));
  const visibilityM =
    raw.hourly.visibility?.[hourIdx] ??
    (info.kind === "fog" ? 2000 : 24000 - raw.current.cloud_cover * 120);
  return {
    current: {
      temperature: raw.current.temperature_2m,
      feelsLike: raw.current.apparent_temperature,
      code: raw.current.weather_code,
      label: info.label,
      kind: info.kind,
      isStorm: info.isStorm,
      precipitation: raw.current.precipitation,
      snowfall: raw.current.snowfall,
      cloudCover: raw.current.cloud_cover / 100,
      visibility: Math.min(1, visibilityM / 20000),
      windKph: raw.current.wind_speed_10m,
      humidity: raw.current.relative_humidity_2m,
      isDay: raw.current.is_day === 1,
    },
    daily: raw.daily.time.map((t, i) => ({
      date: t,
      code: raw.daily.weather_code[i],
      label: weatherCodeInfo(raw.daily.weather_code[i]).label,
      kind: weatherCodeInfo(raw.daily.weather_code[i]).kind,
      max: raw.daily.temperature_2m_max[i],
      min: raw.daily.temperature_2m_min[i],
      sunrise: raw.daily.sunrise[i],
      sunset: raw.daily.sunset[i],
      precipProbability: raw.daily.precipitation_probability_max[i] ?? null,
    })),
    hourly: raw.hourly.time.slice(0, 48).map((t, i) => ({
      time: t,
      temperature: raw.hourly.temperature_2m[i],
      code: raw.hourly.weather_code[i],
      precipProbability: raw.hourly.precipitation_probability[i] ?? null,
    })),
    timezone: raw.timezone,
    fetchedAt: new Date().toISOString(),
  };
}
