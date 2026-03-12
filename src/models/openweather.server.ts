import type { WeatherData } from "@/lib/types";

type GeoDirectItem = {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
};

type GeoReverseItem = {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
};

type OneCallResponse = {
  timezone_offset: number;
  current: {
    dt: number;
    temp: number;
    feels_like: number;
    pressure: number;
    humidity: number;
    wind_speed: number;
    uvi?: number;
    weather: Array<{
      description: string;
      icon: string;
    }>;
  };
  hourly: Array<{
    dt: number;
    temp: number;
    weather: Array<{
      icon: string;
    }>;
  }>;
};

const OWM_BASE = "https://api.openweathermap.org";

function requireApiKey() {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) {
    throw new Error(
      "Missing OPENWEATHER_API_KEY. Add it to your .env.local on the server."
    );
  }
  return key;
}

function asQuery(params: Record<string, string | number | undefined>) {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue;
    usp.set(k, String(v));
  }
  return usp.toString();
}

function formatTimeHHMM(unixSeconds: number, timezoneOffsetSeconds: number) {
  const ms = (unixSeconds + timezoneOffsetSeconds) * 1000;
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function formatUpdatedText(unixSeconds: number, timezoneOffsetSeconds: number) {
  const ms = (unixSeconds + timezoneOffsetSeconds) * 1000;
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `Cập nhật: ${hh}:${mm}`;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const err = new Error(
      `OpenWeatherMap request failed (${res.status}). ${text}`
    );
    // @ts-expect-error attach status for route handler
    err.status = res.status;
    throw err;
  }
  return (await res.json()) as T;
}

export async function getWeatherByCity(city: string): Promise<WeatherData> {
  const key = requireApiKey();
  const q = city.trim();
  const geoUrl = `${OWM_BASE}/geo/1.0/direct?${asQuery({
    q,
    limit: 1,
    appid: key,
  })}`;
  const geo = await fetchJson<GeoDirectItem[]>(geoUrl);
  if (!geo?.length) {
    const err = new Error("CITY_NOT_FOUND");
    // @ts-expect-error attach status for route handler
    err.status = 404;
    throw err;
  }
  const { lat, lon, name, country } = geo[0];
  return await getWeatherByCoords(lat, lon, { name, country });
}

export async function getWeatherByCoords(
  lat: number,
  lon: number,
  placeHint?: { name?: string; country?: string }
): Promise<WeatherData> {
  const key = requireApiKey();
  const oneCallUrl = `${OWM_BASE}/data/3.0/onecall?${asQuery({
    lat,
    lon,
    exclude: "minutely,daily,alerts",
    units: "metric",
    lang: "vi",
    appid: key,
  })}`;

  const onecall = await fetchJson<OneCallResponse>(oneCallUrl);
  const tzOff = onecall.timezone_offset ?? 0;

  let placeName = placeHint?.name;
  let placeCountry = placeHint?.country;

  if (!placeName) {
    const reverseUrl = `${OWM_BASE}/geo/1.0/reverse?${asQuery({
      lat,
      lon,
      limit: 1,
      appid: key,
    })}`;
    const reverse = await fetchJson<GeoReverseItem[]>(reverseUrl);
    if (reverse?.length) {
      placeName = reverse[0].name;
      placeCountry = reverse[0].country;
    }
  }

  const hourly24h = (onecall.hourly ?? []).slice(0, 24).map((h) => ({
    time: formatTimeHHMM(h.dt, tzOff),
    tempC: Math.round(h.temp),
    icon: h.weather?.[0]?.icon ?? "03d",
  }));

  return {
    place: {
      name: placeName ?? "Vị trí hiện tại",
      country: placeCountry,
    },
    updatedAtLocalText: formatUpdatedText(onecall.current.dt, tzOff),
    current: {
      tempC: Math.round(onecall.current.temp),
      feelsLikeC: Math.round(onecall.current.feels_like),
      description: onecall.current.weather?.[0]?.description ?? "—",
      icon: onecall.current.weather?.[0]?.icon ?? "03d",
    },
    metrics: {
      humidityPct: onecall.current.humidity,
      windSpeedMs: onecall.current.wind_speed,
      uvi: onecall.current.uvi ?? null,
      pressureHpa: onecall.current.pressure,
    },
    hourly24h,
  };
}

