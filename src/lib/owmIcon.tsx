"use client";

import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";

const DEFAULT_ICON: LucideIcon = Cloud;

// Supports:
// - Legacy OWM icon codes: "01d", "09n", ...
// - Open-Meteo internal keys: "d-0", "n-61", ...
export function iconFromOwm(code?: string): LucideIcon {
  if (!code) return DEFAULT_ICON;

  // New: "d-<wmo>" / "n-<wmo>"
  const m = /^([dn])-(\d+)$/.exec(code);
  if (m) {
    const dayNight = m[1];
    const wmo = Number(m[2]);

    if (wmo === 0) return dayNight === "d" ? Sun : Moon;
    if (wmo >= 1 && wmo <= 2) return dayNight === "d" ? CloudSun : CloudMoon;
    if (wmo === 3) return Cloud;
    if (wmo === 45 || wmo === 48) return CloudFog;
    if ((wmo >= 51 && wmo <= 57) || wmo === 77) return CloudDrizzle;
    if ((wmo >= 61 && wmo <= 67) || (wmo >= 80 && wmo <= 82)) return CloudRain;
    if (wmo === 71 || wmo === 73 || wmo === 75 || wmo === 85 || wmo === 86) return CloudSnow;
    if (wmo === 95) return CloudLightning;
    if (wmo === 96 || wmo === 99) return CloudHail;
    return DEFAULT_ICON;
  }

  // Legacy: OpenWeatherMap icon codes
  switch (code) {
    case "01d":
      return Sun;
    case "01n":
      return Moon;
    case "02d":
      return CloudSun;
    case "02n":
      return CloudMoon;
    case "03d":
    case "03n":
      return Cloud;
    case "04d":
    case "04n":
      return Cloud;
    case "09d":
    case "09n":
      return CloudDrizzle;
    case "10d":
    case "10n":
      return CloudRain;
    case "11d":
    case "11n":
      return CloudLightning;
    case "13d":
    case "13n":
      return CloudSnow;
    case "50d":
    case "50n":
      return CloudFog;
    default:
      return DEFAULT_ICON;
  }
}

export function IconForOwm({
  code,
  className,
}: {
  code?: string;
  className?: string;
}) {
  const Icon = iconFromOwm(code);
  return <Icon className={className} />;
}

