import type { WeatherData } from "@/lib/types";

type GeoSearchResponse = {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
  }>;
};

type ForecastResponse = {
  timezone?: string;
  current?: {
    time: string; // ISO local time when timezone=auto
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    surface_pressure: number;
    uv_index?: number;
    is_day: number;
    weather_code: number;
  };
  hourly?: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
  };
};

const GEO_BASE = "https://geocoding-api.open-meteo.com/v1";
const WEATHER_BASE = "https://api.open-meteo.com/v1";

function asQuery(params: Record<string, string | number | boolean | undefined>) {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue;
    usp.set(k, String(v));
  }
  return usp.toString();
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const err = new Error(`Open-Meteo request failed (${res.status}). ${text}`);
    // @ts-expect-error attach status for route handler
    err.status = res.status;
    throw err;
  }
  return (await res.json()) as T;
}

function formatTimeHHMM(isoLocal: string) {
  // ISO like "2026-03-12T13:00" when timezone=auto
  const t = isoLocal.split("T")[1] ?? "";
  return t.slice(0, 5) || "—";
}

function formatUpdatedText(isoLocal: string) {
  const hhmm = formatTimeHHMM(isoLocal);
  return `Cập nhật: ${hhmm}`;
}

function wmoDescriptionVi(code: number): string {
  // https://open-meteo.com/en/docs (WMO weather interpretation codes)
  switch (code) {
    case 0:
      return "trời quang";
    case 1:
      return "ít mây";
    case 2:
      return "mây rải rác";
    case 3:
      return "nhiều mây";
    case 45:
    case 48:
      return "sương mù";
    case 51:
    case 53:
    case 55:
      return "mưa phùn";
    case 56:
    case 57:
      return "mưa phùn đóng băng";
    case 61:
    case 63:
    case 65:
      return "mưa";
    case 66:
    case 67:
      return "mưa đóng băng";
    case 71:
    case 73:
    case 75:
      return "tuyết";
    case 77:
      return "hạt tuyết";
    case 80:
    case 81:
    case 82:
      return "mưa rào";
    case 85:
    case 86:
      return "tuyết rào";
    case 95:
      return "dông";
    case 96:
    case 99:
      return "dông mưa đá";
    default:
      return "thời tiết";
  }
}

function iconKeyFromWmo(code: number, isDay: boolean) {
  // Keep a stable string for UI icon mapping
  return `${isDay ? "d" : "n"}-${code}`;
}

export async function getWeatherByCity(city: string): Promise<WeatherData> {
  const q = city.trim();
  const geoUrl = `${GEO_BASE}/search?${asQuery({
    name: q,
    count: 1,
    language: "vi",
    format: "json",
  })}`;
  const geo = await fetchJson<GeoSearchResponse>(geoUrl);
  const first = geo.results?.[0];
  if (!first) {
    const err = new Error("CITY_NOT_FOUND");
    // @ts-expect-error attach status for route handler
    err.status = 404;
    throw err;
  }

  const placeName = first.admin1 ? `${first.name}, ${first.admin1}` : first.name;
  return await getWeatherByCoords(first.latitude, first.longitude, {
    name: placeName,
    country: first.country,
  });
}

export async function getWeatherByCoords(
  lat: number,
  lon: number,
  placeHint?: { name?: string; country?: string }
): Promise<WeatherData> {
  const forecastUrl = `${WEATHER_BASE}/forecast?${asQuery({
    latitude: lat,
    longitude: lon,
    timezone: "auto",
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m,surface_pressure,uv_index",
    hourly: "temperature_2m,weather_code",
    forecast_days: 2,
  })}`;

  const f = await fetchJson<ForecastResponse>(forecastUrl);
  const cur = f.current;
  if (!cur) {
    const err = new Error("Missing current weather");
    // @ts-expect-error attach status for route handler
    err.status = 502;
    throw err;
  }

  let placeName = placeHint?.name;
  let placeCountry = placeHint?.country;
  // Open-Meteo geocoding API does not support reverse lookups.
  // For coordinates, we keep the generic label unless the caller provides a hint.

  const isDay = cur.is_day === 1;
  const hourlyTimes = f.hourly?.time ?? [];
  const hourlyTemps = f.hourly?.temperature_2m ?? [];
  const hourlyCodes = f.hourly?.weather_code ?? [];

  const hourly24h = hourlyTimes.slice(0, 24).map((t, i) => ({
    time: formatTimeHHMM(t),
    tempC: Math.round(hourlyTemps[i] ?? cur.temperature_2m),
    icon: iconKeyFromWmo(Number(hourlyCodes[i] ?? cur.weather_code), isDay),
  }));

  return {
    place: {
      name: placeName ?? "Vị trí hiện tại",
      country: placeCountry,
    },
    updatedAtLocalText: formatUpdatedText(cur.time),
    current: {
      tempC: Math.round(cur.temperature_2m),
      feelsLikeC: Math.round(cur.apparent_temperature),
      description: wmoDescriptionVi(cur.weather_code),
      icon: iconKeyFromWmo(cur.weather_code, isDay),
    },
    metrics: {
      humidityPct: Math.round(cur.relative_humidity_2m),
      windSpeedMs: (cur.wind_speed_10m ?? 0) / 3.6,
      uvi: cur.uv_index ?? null,
      pressureHpa: Math.round(cur.surface_pressure),
    },
    hourly24h,
  };
}

