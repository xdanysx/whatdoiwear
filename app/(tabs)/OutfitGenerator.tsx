import { OutfitView } from "@/components/OutfitView";
import Screen from "@/components/Screen";
import {
  CLOTHING_CATEGORIES,
  ClothingCategory,
  ClothingItem,
  getAllClothingItems,
} from "@/data/clothingStorage";
import {
  CategoryTemperaturePrefs,
  DEFAULT_CATEGORY_PREFS,
  loadCategoryPrefs,
} from "@/data/settings"; // oder clothingPreferences, je nach Dateiname
import * as Location from "expo-location";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Button,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  getWeatherByCity,
  getWeatherByCoords,
  WeatherResult,
} from "../../data/weatherAPI";


const DEFAULT_CITY = "Cologne";

// Outfit-Slots wie im RPG
type OutfitSlot = "head" | "top" | "bottom" | "shoes";

const SLOT_LABELS: Record<OutfitSlot, string> = {
  head: "Kopf",
  top: "Oberteil",
  bottom: "Unterteil",
  shoes: "Schuhe",
};

const SLOT_CATEGORIES: Record<OutfitSlot, ClothingCategory[]> = {
  head: ["Kopfbedeckung"],
  top: ["Jacke", "T-Shirt", "Pullover"],
  bottom: ["Hose", "Shorts", "Rock"],
  shoes: ["Sneaker", "Stiefel"],
};

const ClothingGeneratorScreen: React.FC = () => {
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [loadingPrefs, setLoadingPrefs] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [useLocation, setUseLocation] = useState<boolean>(true);
  const [cityInput, setCityInput] = useState<string>("");
  const [wardrobe, setWardrobe] = useState<ClothingItem[]>([]);
  const [allowedCategories, setAllowedCategories] = useState<ClothingCategory[]>([]);


  // Temperatur-Einstellungen
  const [prefs, setPrefs] =
    useState<CategoryTemperaturePrefs>(DEFAULT_CATEGORY_PREFS);

  // Kleiderschrank

  // welche Kategorien laut Wetter gerade „dran“ sind

  // Slot-Index (für Durchklicken)
  const [slotIndex, setSlotIndex] = useState<Record<OutfitSlot, number>>({
    head: 0,
    top: 0,
    bottom: 0,
    shoes: 0,
  });

  // Prefs laden
  useEffect(() => {
    (async () => {
      const loaded = await loadCategoryPrefs();
      setPrefs(loaded);
      setLoadingPrefs(false);
    })();
  }, []);

  // Kleidung laden
  useEffect(() => {
    (async () => {
      const items = await getAllClothingItems();
      setWardrobe(items);
    })();
  }, []);

  function windChillOffset(windSpeed: number): number {
    if (windSpeed < 3) return 0;
    if (windSpeed < 8) return 2;
    return 4;
  }

  function computeMatchingCategories(
    result: WeatherResult,
    prefs: CategoryTemperaturePrefs
  ): { effectiveTemp: number; cats: ClothingCategory[] } {
    const offset = windChillOffset(result.windSpeed ?? 0);
    const effectiveTemp = result.feelsLike - offset;

    // Deine Logik: „zeige Kleidungstyp, wenn Temperatur niedriger als eingestellter Wert“
    const cats = CLOTHING_CATEGORIES.filter(
      (cat) => effectiveTemp < prefs[cat]
    );

    return { effectiveTemp, cats };
  }

  function buildSuggestion(
    result: WeatherResult,
    effectiveTemp: number,
    cats: ClothingCategory[]
  ): string {
    if (cats.length === 0) {
      return `Es sind gefühlt ca. ${effectiveTemp.toFixed(
        1
      )}°C. Laut deinen Einstellungen wird aktuell nichts Spezielles vorgeschlagen.`;
    }

    const list = cats.join(", ");
    const rainPart = result.isRaining
      ? "Es regnet, nimm lieber etwas Regendichtes dazu. "
      : "";

    return `Es sind gefühlt ca. ${effectiveTemp.toFixed(
      1
    )}°C. Laut deinen Temperatur-Einstellungen passen besonders diese Kategorien: ${list}. ${rainPart}`;
  }

  async function loadWeatherWithLocation() {
    try {
      setLoadingWeather(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Standortzugriff wurde verweigert.");
        setLoadingWeather(false);
        return;
      }

      const pos = await Location.getCurrentPositionAsync({});
      const result = await getWeatherByCoords(
        pos.coords.latitude,
        pos.coords.longitude
      );

      setWeather(result);
      const { effectiveTemp, cats } = computeMatchingCategories(result, prefs);
      setAllowedCategories(cats);
      setSuggestion(buildSuggestion(result, effectiveTemp, cats));
    } catch (e: any) {
      console.error(e);
      setError(e.message ?? "Fehler beim Laden des Standorts/ Wetters");
    } finally {
      setLoadingWeather(false);
    }
  }

  async function loadWeatherWithCity() {
    try {
      setLoadingWeather(true);
      setError(null);

      const city = cityInput.trim() || DEFAULT_CITY;

      const result = await getWeatherByCity(city);
      setWeather(result);

      const { effectiveTemp, cats } = computeMatchingCategories(result, prefs);
      setAllowedCategories(cats);
      setSuggestion(buildSuggestion(result, effectiveTemp, cats));
    } catch (e: any) {
      console.error(e);
      setError(e.message ?? "Fehler beim Laden des Wetters für die Stadt");
    } finally {
      setLoadingWeather(false);
    }
  }

  async function loadWeather() {
    if (useLocation) {
      await loadWeatherWithLocation();
    } else {
      await loadWeatherWithCity();
    }
  }

  // beim ersten Start: erst Prefs laden, dann Wetter holen
  useEffect(() => {
    if (!loadingPrefs) {
      loadWeather();
    }
  }, [loadingPrefs]);

  // m/s -> km/h
  function formatWind(speedMs: number | undefined): string {
    if (speedMs == null) return "-";
    const kmh = speedMs * 3.6;
    return `${kmh.toFixed(1)} km/h`;
  }

  // passende Items für jeden Slot: nur Kategorien, die auch allowedCategories sind
  const itemsBySlot: Record<OutfitSlot, ClothingItem[]> = useMemo(() => {
    const result: Record<OutfitSlot, ClothingItem[]> = {
      head: [],
      top: [],
      bottom: [],
      shoes: [],
    };

    for (const slot of Object.keys(SLOT_CATEGORIES) as OutfitSlot[]) {
      result[slot] = wardrobe.filter(
        (item) =>
          SLOT_CATEGORIES[slot].includes(item.category) &&
          (allowedCategories.length === 0 ||
            allowedCategories.includes(item.category))
      );
    }

    return result;
  }, [wardrobe, allowedCategories]);

  const currentItemForSlot = (slot: OutfitSlot): ClothingItem | null => {
    const list = itemsBySlot[slot];
    if (!list.length) return null;
    const idx = slotIndex[slot] ?? 0;
    return list[Math.min(idx, list.length - 1)] ?? null;
  };

  const handleCycleSlot = (slot: OutfitSlot) => {
    const list = itemsBySlot[slot];
    if (!list.length) return;
    setSlotIndex((prev) => {
      const current = prev[slot] ?? 0;
      const next = (current + 1) % list.length;
      return { ...prev, [slot]: next };
    });
  };

  const renderSlot = (slot: OutfitSlot) => {
    const item = currentItemForSlot(slot);
    const list = itemsBySlot[slot];

    return (
      <View key={slot} style={styles.slotContainer}>
        <Text style={styles.slotLabel}>{SLOT_LABELS[slot]}</Text>

        <TouchableOpacity
          style={[styles.slotCard, !item && styles.slotCardEmpty]}
          onPress={() => handleCycleSlot(slot)}
          disabled={!list.length}
        >
          {item ? (
            <>
              {item.imageUri ? (
                <Image
                  source={{ uri: item.imageUri }}
                  style={styles.itemImage}
                />
              ) : (
                <View style={styles.placeholderImage}>
                  <Text style={styles.placeholderText}>Kein Bild</Text>
                </View>
              )}
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.itemMeta}>
                  {item.color} · {item.material}
                </Text>
                <View style={{ flexDirection: "row", gap: 6, marginTop: 4 }}>
                  {item.rainproof && (
                    <Text style={styles.badge}>🌧️ regendicht</Text>
                  )}
                  {item.windproof && (
                    <Text style={styles.badge}>💨 winddicht</Text>
                  )}
                </View>
              </View>
              <Text style={styles.hint}>Tippen zum Wechseln</Text>
            </>
          ) : (
            <View style={styles.emptyContent}>
              <Text style={styles.emptyText}>
                Kein passendes Teil für diesen Slot gefunden.
              </Text>
              <Text style={styles.emptySub}>
                Füge im Kleiderschrank etwas mit Kategorie{" "}
                {SLOT_CATEGORIES[slot].join(" / ")} hinzu.
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const isLoading = loadingWeather || loadingPrefs;

  return (
    <Screen title="Dresscode & Outfit">
      <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      >
      {/* Toggle: Standort oder Stadt */}
      <View style={styles.toggleRow}>
        <Text>Stadt wählen</Text>
        <Switch value={useLocation} onValueChange={setUseLocation} />
        <Text>Standort verwenden</Text>
      </View>

      {!useLocation && (
        <TextInput
          style={styles.input}
          placeholder="Stadt eingeben (z.B. Cologne)"
          value={cityInput}
          onChangeText={setCityInput}
        />
      )}

      <Button title="Wetter aktualisieren" onPress={loadWeather} />

      {isLoading && (
        <ActivityIndicator size="large" style={{ marginTop: 16 }} />
      )}

      {error && <Text style={[styles.text, styles.error]}>{error}</Text>}

      {weather && (
        <View style={styles.box}>
          <Text style={styles.subtitle}>Wetterdaten</Text>
          <Text style={styles.text}>
            Ort: {weather.cityName ?? (cityInput || DEFAULT_CITY)}
          </Text>
          <Text style={styles.text}>
            Temperatur: {weather.temp.toFixed(1)}°C
          </Text>
          <Text style={styles.text}>
            Gefühlt: {weather.feelsLike.toFixed(1)}°C
          </Text>
          <Text style={styles.text}>Wetter: {weather.description}</Text>
          <Text style={styles.text}>
            Regen: {weather.isRaining ? "Ja" : "Nein"}
          </Text>
          <Text style={styles.text}>
            Wind: {formatWind(weather.windSpeed)}
          </Text>
        </View>
      )}
      {/* Outfit-Bereich wie im RPG-Inventar */}
      <View style={[styles.box, { marginTop: 16 }]}>
  <Text style={styles.subtitle}>Outfit basierend auf dem Wetter</Text>
  <Text style={[styles.text, { marginBottom: 8 }]}>
    Basierend auf deinen Temperatur-Einstellungen empfehlen wir dir dieses Setup:
  </Text>

  <OutfitView wardrobe={wardrobe} allowedCategories={allowedCategories} />
</View>

      </ScrollView>
    </Screen>
  );
};

export default ClothingGeneratorScreen;

const styles = StyleSheet.create({
  subtitle: {
    fontSize: 18,
    fontWeight: "500",
    marginBottom: 4,
  },
  box: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    borderColor: "#333",
    backgroundColor: "#111",
  },
  text: {
    fontSize: 14,
    color: "#fff",
  },
  error: {
    color: "red",
    marginTop: 8,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  scrollContent: {
    paddingBottom: 40,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    color: "#fff",
    borderColor: "#555",
  },

  // Outfit-Styles
  slotContainer: {
    marginBottom: 12,
  },
  slotLabel: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  slotCard: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#444",
    backgroundColor: "#1b1b1b",
    padding: 8,
    alignItems: "center",
  },
  slotCardEmpty: {
    borderStyle: "dashed",
    borderColor: "#555",
  },
  itemImage: {
    width: 90,
    height: 90,
    borderRadius: 8,
    marginBottom: 8,
  },
  placeholderImage: {
    width: 90,
    height: 90,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#333",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: "#777",
    fontSize: 12,
  },
  itemInfo: {
    alignItems: "center",
    marginBottom: 4,
  },
  itemName: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  itemMeta: {
    color: "#aaa",
    fontSize: 12,
    marginTop: 2,
  },
  badge: {
    color: "#9ae6b4",
    fontSize: 11,
  },
  hint: {
    color: "#888",
    fontSize: 11,
    marginTop: 4,
  },
  emptyContent: {
    alignItems: "center",
    paddingVertical: 12,
  },
  emptyText: {
    color: "#bbb",
    fontSize: 13,
    textAlign: "center",
  },
  emptySub: {
    color: "#777",
    fontSize: 11,
    textAlign: "center",
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  rowHalf: {
    flex: 1,
  },
});
