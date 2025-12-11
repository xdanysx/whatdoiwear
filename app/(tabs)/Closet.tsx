import Screen from "@/components/Screen";
import {
  CLOTHING_CATEGORIES,
  CLOTHING_COLORS,
  ClothingCategory,
  ClothingColor,
  ClothingItem,
  getAllClothingItems,
} from "@/data/clothingStorage";
import { Picker } from "@react-native-picker/picker";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View
} from "react-native";

export default function WardrobeScreen() {
  const [clothes, setClothes] = useState<ClothingItem[]>([]);

  const [filterCategory, setFilterCategory] = useState<ClothingCategory | "Alle">("Alle");
  const [filterColor, setFilterColor] = useState<ClothingColor | "Alle">("Alle");
  const [onlyRainproof, setOnlyRainproof] = useState(false);
  const [onlyWindproof, setOnlyWindproof] = useState(false);

  const { width } = useWindowDimensions();
  const isWide = Platform.OS === "web" && width >= 900;

  // auf breiten Screens Filter immer offen, auf schmalen einklappbar
  const [showFilters, setShowFilters] = useState(isWide);
  useEffect(() => {
    setShowFilters(isWide); // wenn Fenster breiter/ schmaler wird, anpassen
  }, [isWide]);

  const loadClothes = async () => {
    const items = await getAllClothingItems();
    setClothes(items);
  };

  useEffect(() => {
    loadClothes();
  }, []);

  const resetFilters = () => {
    setFilterCategory("Alle");
    setFilterColor("Alle");
    setOnlyRainproof(false);
    setOnlyWindproof(false);
  };

  const filteredClothes = clothes.filter((item) => {
    if (filterCategory !== "Alle" && item.category !== filterCategory) return false;
    if (filterColor !== "Alle" && item.color !== filterColor) return false;
    if (onlyRainproof && !item.rainproof) return false;
    if (onlyWindproof && !item.windproof) return false;
    return true;
  });

  return (
    <Screen title="Dein Kleiderschrank">
      {/* FILTER-BEREICH */}
      <View style={styles.filterCard}>
        <View style={styles.filterHeader}>
          <Text style={styles.filterTitle}>Filter</Text>

          {/* Toggle nur auf Handy / schmalen Screens */}
          {!isWide && (
            <TouchableOpacity onPress={() => setShowFilters((prev) => !prev)}>
              <Text style={styles.filterToggleText}>
                {showFilters ? "Verbergen ▲" : "Anzeigen ▼"}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {(isWide || showFilters) && (
          <View
            style={[
              styles.filterContent,
              isWide && styles.filterContentRow,
            ]}
          >
            {/* Kategorie */}
            <View style={[styles.filterBlock, isWide && styles.filterBlockGrow]}>
              <Text style={styles.filterLabel}>Kategorie</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={filterCategory}
                  onValueChange={(val) => setFilterCategory(val)}
                >
                  <Picker.Item label="Alle" value="Alle" />
                  {CLOTHING_CATEGORIES.map((cat) => (
                    <Picker.Item key={cat} label={cat} value={cat} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Farbe */}
            <View style={[styles.filterBlock, isWide && styles.filterBlockGrow]}>
              <Text style={styles.filterLabel}>Farbe</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={filterColor}
                  onValueChange={(val) => setFilterColor(val)}
                >
                  <Picker.Item label="Alle" value="Alle" />
                  {CLOTHING_COLORS.map((c) => (
                    <Picker.Item key={c} label={c} value={c} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Switches + Reset */}
            <View
              style={[
                styles.filterBlock,
                isWide && styles.filterBlockToggles,
              ]}
            >
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Nur regendicht</Text>
                <Switch
                  value={onlyRainproof}
                  onValueChange={setOnlyRainproof}
                />
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Nur winddicht</Text>
                <Switch
                  value={onlyWindproof}
                  onValueChange={setOnlyWindproof}
                />
              </View>

              <TouchableOpacity
                style={styles.resetButton}
                onPress={resetFilters}
              >
                <Text style={styles.resetButtonText}>Filter zurücksetzen</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* GRID */}
      <FlatList
        data={filteredClothes}
        keyExtractor={(item) => item.id}
        numColumns={3}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={styles.imageContainer}>
              <Image source={{ uri: item.imageUri }} style={styles.image} />
              <Text style={styles.imageText} numberOfLines={1}>
                {item.name}
              </Text>
            </View>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filterCard: {
    backgroundColor: "#181818",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#333",
  },
  filterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  filterTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  filterToggleText: {
    color: "#3b82f6",
    fontSize: 13,
  },
  filterContent: {
    gap: 8,
  },
  // auf breiten Screens: alles in einer Zeile
  filterContentRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    columnGap: 12,
  },
  filterBlock: {
    flexDirection: "column",
  },
  filterBlockGrow: {
    flex: 1,
  },
  filterBlockToggles: {
    minWidth: 160,
  },
  filterLabel: {
    color: "#fff",
    fontSize: 13,
    marginBottom: 4,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#444",
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#111",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  switchLabel: {
    color: "#fff",
    fontSize: 13,
    marginRight: 8,
    flexShrink: 1,
  },
  resetButton: {
    marginTop: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#555",
  },
  resetButtonText: {
    color: "#fff",
    fontSize: 12,
  },

  // Rest wie vorher:
  grid: {
    paddingBottom: 40,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 8,
  },
  item: {
    width: "32%",
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    aspectRatio: 1,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#333",
    justifyContent: "flex-end",
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  imageText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    padding: 4,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
});
