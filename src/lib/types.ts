export type WeatherHourlyItem = {
  time: string; // e.g. "13:00"
  tempC: number;
  icon: string; // internal icon key, e.g. "d-0" (day-clear), "n-61" (night-rain)
};

export type WeatherData = {
  place: {
    name: string;
    country?: string;
  };
  updatedAtLocalText: string;
  current: {
    tempC: number;
    feelsLikeC: number;
    description: string;
    icon: string; // internal icon key, e.g. "d-0"
  };
  metrics: {
    humidityPct: number;
    windSpeedMs: number;
    uvi?: number | null;
    pressureHpa: number;
  };
  hourly24h: WeatherHourlyItem[];
};

