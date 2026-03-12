import {
  CloudSun,
  Gauge,
  MapPin,
  Sun,
  Thermometer,
  Wind,
} from "lucide-react";
import type { ReactNode } from "react";
import type { WeatherData } from "@/lib/types";
import { IconForOwm } from "@/lib/owmIcon";

function Stat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/10 backdrop-blur-xl">
      <div className="grid size-9 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-xs text-slate-300/80">{label}</div>
        <div className="truncate text-sm font-semibold text-slate-100">
          {value}
        </div>
      </div>
    </div>
  );
}

function HourPill({
  hour,
  icon,
  temp,
}: {
  hour: string;
  icon: ReactNode;
  temp: string;
}) {
  return (
    <div className="flex w-[92px] flex-col items-center gap-2 rounded-2xl bg-white/5 px-3 py-3 ring-1 ring-white/10 backdrop-blur-xl">
      <div className="text-xs text-slate-200/90">{hour}</div>
      <div className="grid size-10 place-items-center rounded-2xl bg-sky-400/10 ring-1 ring-sky-200/15">
        {icon}
      </div>
      <div className="text-sm font-semibold text-slate-100">{temp}</div>
    </div>
  );
}

export function WeatherCard({
  data,
  loading,
  error,
}: {
  data?: WeatherData;
  loading?: boolean;
  error?: string | null;
}) {
  const hourly = data?.hourly24h ?? [];

  return (
    <div className="w-full max-w-2xl">
      <div className="rounded-3xl border border-glass-border bg-glass-bg shadow-glass backdrop-blur-2xl">
        <div className="p-6 sm:p-8">
          {error ? (
            <div className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-100 ring-1 ring-rose-200/20 backdrop-blur-xl">
              {error}
            </div>
          ) : null}

          {!data && !loading ? (
            <div className="rounded-2xl bg-white/5 px-4 py-3 text-sm text-slate-200/90 ring-1 ring-white/10 backdrop-blur-xl">
              Nhập tên thành phố ở thanh tìm kiếm hoặc cho phép truy cập vị trí để
              xem thời tiết.
            </div>
          ) : null}

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs text-slate-200 ring-1 ring-white/10">
                <MapPin className="size-3.5 text-sky-200" />
                <span>
                  {data?.place.country
                    ? `${data.place.name}, ${data.place.country}`
                    : data?.place.name ?? "—"}
                </span>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {loading
                  ? "Mạnh Trần Weather App đang tải…"
                  : data?.current.description ?? "Mạnh Trần Weather App"}
              </h1>
              <p className="text-sm text-slate-300/80">
                {data?.updatedAtLocalText ?? " "}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="grid size-14 place-items-center rounded-2xl bg-sky-400/10 ring-1 ring-sky-200/15">
                <IconForOwm
                  code={data?.current.icon}
                  className="size-7 text-sky-200"
                />
              </div>
              <div>
                <div className="text-4xl font-semibold tracking-tight">
                  {data ? (
                    <>
                      {data.current.tempC}
                      <span className="align-top text-2xl">°</span>
                    </>
                  ) : (
                    <>
                      —<span className="align-top text-2xl">°</span>
                    </>
                  )}
                </div>
                <div className="text-sm text-slate-300/80">
                  {data ? `Cảm giác như ${data.current.feelsLikeC}°` : " "}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Stat
              icon={<Thermometer className="size-4 text-sky-200" />}
              label="Độ ẩm"
              value={data ? `${data.metrics.humidityPct}%` : "—"}
            />
            <Stat
              icon={<Wind className="size-4 text-sky-200" />}
              label="Gió"
              value={data ? `${Math.round(data.metrics.windSpeedMs * 3.6)} km/h` : "—"}
            />
            <Stat
              icon={<Sun className="size-4 text-sky-200" />}
              label="Chỉ số UV"
              value={
                data?.metrics.uvi === null || data?.metrics.uvi === undefined
                  ? "—"
                  : String(data.metrics.uvi)
              }
            />
            <Stat
              icon={<Gauge className="size-4 text-sky-200" />}
              label="Áp suất"
              value={data ? `${data.metrics.pressureHpa} hPa` : "—"}
            />
          </div>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                Dự báo theo giờ (24h)
              </h2>
              <div className="text-xs text-slate-300/70">Cuộn ngang để xem</div>
            </div>

            <div className="-mx-2 overflow-x-auto px-2 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="flex w-max gap-3">
                {hourly.map((h) => (
                  <HourPill
                    key={h.time}
                    hour={h.time}
                    icon={<IconForOwm code={h.icon} className="size-5 text-sky-200" />}
                    temp={`${h.tempC}°`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-xl text-center text-xs text-slate-300/70">
        Dữ liệu được lấy từ OpenWeatherMap. Cho phép vị trí để tự động hiển thị
        thời tiết khu vực của bạn.
      </div>
    </div>
  );
}

