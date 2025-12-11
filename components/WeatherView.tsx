// src/components/WeatherPanel.tsx

import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Button,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";

import {
    getWeatherByCity,
    getWeatherByCoords,
    type WeatherResult,
} from "@/data/weatherAPI"; // Pfad anpassen

type WeatherPanelProps = {
  defaultCity?: string;
  onWeatherChange?: (weather: WeatherResult | null) => void;
  title?: string;
};

const DEFAULT_CITY_FALLBACK = "Cologne";

export const WeatherPanel: React.FC<WeatherPanelProps> = ({
  defaultCity = DEFAULT_CITY_FALLBACK,
  onWeatherChange,
  title = "Wetter",
}) => {
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [useLocation, setUseLocation] = useState<boolean>(true);
  const [cityInput, setCityInput] = useState<string>("");

  // Wenn sich das interne weather ändert → nach außen melden
  useEffect(() => {
    if (onWeatherChange) onWeatherChange(weather);
  }, [weather, onWeatherChange]);

  async function loadWeatherWithLocation() {
    try {
      setLoading(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Standortzugriff wurde verweigert.");
        setWeather(null);
        return;
      }

      const pos = await Location.getCurrentPositionAsync({});
      const result = await getWeatherByCoords(
        pos.coords.latitude,
        pos.coords.longitude
      );
      setWeather(result);
    } catch (e: any) {
      console.error(e);
      setError(e?.message ?? "Fehler beim Laden von Standort/Wetter");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }

  async function loadWeatherWithCity() {
    try {
      setLoading(true);
      setError(null);

      const city = cityInput.trim() || defaultCity;
      const result = await getWeatherByCity(city);
      setWeather(result);
    } catch (e: any) {
      console.error(e);
      setError(e?.message ?? "Fehler beim Laden des Wetters für die Stadt");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleLoadWeather() {
    if (useLocation) {
      await loadWeatherWithLocation();
    } else {
      await loadWeatherWithCity();
    }
  }

  useEffect(() => {
    // beim ersten Render direkt versuchen, Wetter zu laden
    handleLoadWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function formatWind(speedMs: number | undefined): string {
    if (speedMs == null) return "-";
    const kmh = speedMs * 3.6;
    return `${kmh.toFixed(1)} km/h`;
  }

  const currentCityName =
    weather?.cityName ?? (cityInput || defaultCity);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>

      {/* Toggle Stadt vs Standort */}
      <View style={styles.toggleRow}>
        <Text style={styles.text}>Stadt wählen</Text>
        <Switch value={useLocation} onValueChange={setUseLocation} />
        <Text style={styles.text}>Standort verwenden</Text>
      </View>

      {/* Stadt-Eingabe nur, wenn NICHT Standort */}
      {!useLocation && (
        <TextInput
          style={styles.input}
          placeholder="Stadt eingeben (z.B. Cologne)"
          value={cityInput}
          onChangeText={setCityInput}
        />
      )}

      <Button title="Wetter aktualisieren" onPress={handleLoadWeather} />

      {loading && (
        <ActivityIndicator size="small" style={{ marginTop: 8 }} />
      )}

      {error && (
        <Text style={[styles.text, styles.error]}>{error}</Text>
      )}

      {weather && (
        <View style={styles.weatherBox}>
          <Text style={styles.subtitle}>Wetterdaten</Text>
          <Text style={styles.text}>Ort: {currentCityName}</Text>
          <Text style={styles.text}>
            Temperatur: {weather.temp.toFixed(1)}°C
          </Text>
          <Text style={styles.text}>
            Gefühlt: {weather.feelsLike.toFixed(1)}°C
          </Text>
          <Text style={styles.text}>
            Wetter:{" "}
            {weather.description.charAt(0).toUpperCase() +
              weather.description.slice(1)}
          </Text>
          <Text style={styles.text}>
            Regen: {weather.isRaining ? "Ja" : "Nein"}
          </Text>
          <Text style={styles.text}>
            Wind: {formatWind(weather.windSpeed)}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginTop: 8,
    marginBottom: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#444",
    backgroundColor: "#111",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "500",
    color: "#fff",
    marginBottom: 4,
  },
  text: {
    fontSize: 13,
    color: "#ddd",
  },
  error: {
    color: "tomato",
    marginTop: 6,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#555",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 8,
    color: "#fff",
  },
  weatherBox: {
    marginTop: 10,
    gap: 2,
  },
});
