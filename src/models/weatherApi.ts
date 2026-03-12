import type { WeatherData } from "@/lib/types";

type ApiError = { error?: string };

async function parseJson<T>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

export async function fetchWeatherByCity(city: string): Promise<WeatherData> {
  const q = city.trim();
  const res = await fetch(`/api/weather?city=${encodeURIComponent(q)}`);
  const json = await parseJson<WeatherData | ApiError>(res);
  if (!res.ok) {
    throw new Error((json as ApiError).error ?? "Không tìm thấy thành phố.");
  }
  return json as WeatherData;
}

export async function fetchWeatherByCoords(
  lat: number,
  lon: number
): Promise<WeatherData> {
  const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
  const json = await parseJson<WeatherData | ApiError>(res);
  if (!res.ok) {
    throw new Error((json as ApiError).error ?? "Không tải được dữ liệu.");
  }
  return json as WeatherData;
}

