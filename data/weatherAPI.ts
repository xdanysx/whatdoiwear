// src/data/weatherAPI.ts (oder src/services/weather.ts – wie du es nennst)

const API_KEY = "f94057470cc8a5de80ca05b6a5ca66ca";

export type WeatherResult = {
  temp: number;
  feelsLike: number;
  description: string;
  isRaining: boolean;
  cityName?: string;
  windSpeed: number; // m/s
};

function parseWeather(data: any): WeatherResult {
  const weatherArray = data.weather as Array<{ main: string }>;

  const isRaining = weatherArray.some((w) =>
    ["Rain", "Drizzle", "Thunderstorm"].includes(w.main)
  );

  const windSpeed = data.wind?.speed ?? 0; // m/s

  return {
    temp: data.main.temp,
    feelsLike: data.main.feels_like,
    description: data.weather[0].description,
    isRaining,
    cityName: data.name,
    windSpeed,
  };
}

export async function getWeatherByCity(city: string): Promise<WeatherResult> {
  const url =
    `https://api.openweathermap.org/data/2.5/weather` +
    `?q=${encodeURIComponent(city)}` +
    `&appid=${API_KEY}&units=metric&lang=de`;

  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`HTTP Fehler: ${res.status}`);
  }

  const data = await res.json();
  return parseWeather(data);
}

export async function getWeatherByCoords(
  lat: number,
  lon: number
): Promise<WeatherResult> {
  const url =
    `https://api.openweathermap.org/data/2.5/weather` +
    `?lat=${lat}&lon=${lon}` +
    `&appid=${API_KEY}&units=metric&lang=de`;

  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`HTTP Fehler: ${res.status}`);
  }

  const data = await res.json();
  return parseWeather(data);
}
