import Screen from "@/components/Screen";
import {
  CLOTHING_CATEGORIES,
  ClothingCategory,
} from "@/data/clothingStorage";
import {
  CategoryTemperaturePrefs,
  DEFAULT_CATEGORY_PREFS,
  loadCategoryPrefs,
  saveCategoryPrefs,
} from "@/data/settings";
import Slider from "@react-native-community/slider";
import React, { useEffect, useState } from "react";
import { Button, ScrollView, StyleSheet, Text, View } from "react-native";

export default function CategoryTemperatureSettingsScreen() {
  const [prefs, setPrefs] = useState<CategoryTemperaturePrefs>(
    DEFAULT_CATEGORY_PREFS
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const loaded = await loadCategoryPrefs();
      setPrefs(loaded);
      setLoading(false);
    })();
  }, []);

  const updateCategory = (cat: ClothingCategory, value: number) => {
    setPrefs((prev) => ({
      ...prev,
      [cat]: Math.round(value), // rund auf ganze °C
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await saveCategoryPrefs(prefs);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Screen title="Temperatur-Einstellungen">
        <Text style={{ color: "#fff" }}>Lade Einstellungen…</Text>
      </Screen>
    );
  }

  return (
    <Screen title="Temperatur-Einstellungen">
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.info}>
          Stelle für jede Kategorie ein, ab welcher Temperatur du diese Teile
          tragen möchtest. Die App kann das später nutzen, um passende Outfits
          zu empfehlen.
        </Text>

        {CLOTHING_CATEGORIES.map((cat) => (
          <View key={cat} style={styles.card}>
            <Text style={styles.categoryLabel}>{cat}</Text>
            <Text style={styles.valueLabel}>
              ab weniger als {prefs[cat]}°C
            </Text>
            <Slider
              style={{ width: "100%", height: 40 }}
              minimumValue={-10}
              maximumValue={35}
              step={1}
              value={prefs[cat]}
              onValueChange={(val) => updateCategory(cat, val)}
              minimumTrackTintColor="#3b82f6"
              maximumTrackTintColor="#555"
              thumbTintColor="#3b82f6"
            />
          </View>
        ))}

        <Button
          title={saving ? "Speichern…" : "Einstellungen speichern"}
          onPress={handleSave}
          disabled={saving}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
    gap: 12,
  },
  info: {
    color: "#ccc",
    fontSize: 13,
    marginBottom: 8,
  },
  card: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#1b1b1b",
    borderWidth: 1,
    borderColor: "#333",
  },
  categoryLabel: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 4,
  },
  valueLabel: {
    color: "#bbb",
    fontSize: 13,
    marginBottom: 4,
  },
});
