"use client";

import { useEffect, useMemo, useState } from "react";
import { SearchBar } from "@/components/SearchBar";
import { WeatherCard } from "@/components/WeatherCard";
import type { WeatherData } from "@/lib/types";
import { fetchWeatherByCity, fetchWeatherByCoords } from "@/models/weatherApi";

export default function HomePage() {
  const [city, setCity] = useState("");
  const [data, setData] = useState<WeatherData | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => city.trim().length > 0, [city]);

  async function fetchByCity(name: string) {
    const q = name.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      const next = await fetchWeatherByCity(q);
      setData(next);
    } catch (e) {
      setData(undefined);
      setError(e instanceof Error ? e.message : "Không thể kết nối để tải dữ liệu thời tiết.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchByCoords(lat: number, lon: number) {
    setLoading(true);
    setError(null);
    try {
      const next = await fetchWeatherByCoords(lat, lon);
      setData(next);
    } catch (e) {
      setData(undefined);
      setError(e instanceof Error ? e.message : "Không thể kết nối để tải dữ liệu thời tiết.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!("geolocation" in navigator)) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchByCoords(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        // Ignore (user denied or unavailable). UI can still search by city.
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 5 * 60 * 1000 }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="flex flex-1 flex-col gap-10">
      <header className="sticky top-0 z-10">
        <SearchBar
          value={city}
          onChange={setCity}
          loading={loading}
          onSubmit={() => {
            if (!canSubmit) return;
            fetchByCity(city);
          }}
        />
      </header>

      <section className="flex flex-1 items-center justify-center pb-10">
        <WeatherCard data={data} loading={loading} error={error} />
      </section>
    </main>
  );
}

