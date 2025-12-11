import { OutfitView } from "@/components/OutfitView";
import { Colors, FontSizes, Spacing } from "@/constants/theme";
import { useColorScheme } from '@/hooks/use-color-scheme';
import Screen from "@/components/Screen";
import { WeatherPanel } from "@/components/WeatherView";
import {
  ClothingCategory,
  ClothingItem,
  getAllClothingItems,
} from "@/data/clothingStorage";
import {
  CategoryTemperaturePrefs,
  DEFAULT_CATEGORY_PREFS,
  loadCategoryPrefs,
} from "@/data/settings";
import { WeatherResult } from "@/data/weatherAPI";
import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

const ClothingGeneratorScreen: React.FC = () => {
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [wardrobe, setWardrobe] = useState<ClothingItem[]>([]);

  // Temperatur-Settings (Slider)
  const [prefs, setPrefs] =
    useState<CategoryTemperaturePrefs>(DEFAULT_CATEGORY_PREFS);
  const [prefsLoaded, setPrefsLoaded] = useState(false);

  // aus Wetter + Prefs abgeleitete Empfehlung
  const [allowedCategories, setAllowedCategories] = useState<
    ClothingCategory[]
  >([]);
  const [suggestion, setSuggestion] = useState<string | null>(null);

  // Prefs aus AsyncStorage laden
  useEffect(() => {
    (async () => {
      const loaded = await loadCategoryPrefs();
      setPrefs(loaded);
      setPrefsLoaded(true);
    })();
  }, []);

  // Kleiderschrank laden
  useEffect(() => {
    (async () => {
      const items = await getAllClothingItems();
      setWardrobe(items);
    })();
  }, []);

  // kleiner Wind-Chill Offset
  function windChillOffset(windSpeed: number | undefined): number {
    if (!windSpeed || windSpeed < 3) return 0;
    if (windSpeed < 8) return 2;
    return 4;
  }

  // hier passiert die „Magie“: aus Wetter + Prefs -> Kategorien + Text
  const recomputeRecommendation = useCallback(
    (w: WeatherResult | null, p: CategoryTemperaturePrefs) => {
      if (!w) {
        setAllowedCategories([]);
        setSuggestion(null);
        return;
      }

      const effectiveTemp = w.temp - windChillOffset(w.windSpeed);

      const cats = Object.entries(p)
        .filter(([, limit]) => effectiveTemp < limit)
        .map(([cat]) => cat as ClothingCategory);

      setAllowedCategories(cats);

      if (cats.length === 0) {
        setSuggestion(
          `Bei ${effectiveTemp.toFixed(
            1
          )}°C hast du noch keine passenden Kategorien in deinen Temperatureinstellungen hinterlegt.`
        );
      } else {
        setSuggestion(
          `Bei ${effectiveTemp.toFixed(
            1
          )}°C passen besonders: ${cats.join(", ")}.`
        );
      }
    },
    []
  );

  // wird vom WeatherPanel aufgerufen, wenn sich das Wetter ändert
  const handleWeatherChange = useCallback(
    (w: WeatherResult | null) => {
      setWeather(w);
      if (prefsLoaded) {
        recomputeRecommendation(w, prefs);
      }
    },
    [prefsLoaded, prefs, recomputeRecommendation]
  );

  // falls der User die Prefs später ändert (in anderen Screen),
  // kannst du bei erneutem Laden hier nochmal neu berechnen
  useEffect(() => {
    if (prefsLoaded) {
      recomputeRecommendation(weather, prefs);
    }
  }, [prefsLoaded, prefs, weather, recomputeRecommendation]);

  return (
    <Screen title="Clothing Generator">
      {/* Wetter-Steuerung + Anzeige */}
      <WeatherPanel
        defaultCity="Cologne"
        onWeatherChange={handleWeatherChange}
        title="Aktuelles Wetter"
      />

      {!prefsLoaded && (
        <Text style={styles.info}>
          Lade deine Temperatur-Einstellungen…
        </Text>
      )}

      {/* Outfit-Vorschlag basierend auf allowedCategories */}
      <View style={{ marginTop: 16 }}>
        <Text style={styles.subtitle}>Outfit-Vorschlag</Text>
        <OutfitView
          wardrobe={wardrobe}
          allowedCategories={allowedCategories}
        />
      </View>
    </Screen>
  );
};

export default ClothingGeneratorScreen;

const styles = StyleSheet.create({
  info: {
    color: "#aaa",
    marginTop: 8,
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
  subtitle: {
    fontSize: 18,
    fontWeight: "500",
    marginBottom: 4,
    color: "#fff",
  },
});
