// src/components/OutfitView.tsx

import { ClothingCategory, ClothingItem } from "@/data/clothingStorage";
import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type OutfitSlot =
  | "head"
  | "accessories"
  | "jacket"
  | "top"
  | "belt"
  | "pants"
  | "socks"
  | "shoes";

const SLOT_LABELS: Record<OutfitSlot, string> = {
  head: "Kopfbedeckung",
  accessories: "Accessoires",
  jacket: "Jacke",
  top: "Oberteil",
  belt: "Gürtel",
  pants: "Hose / Rock",
  socks: "Strümpfe",
  shoes: "Schuhe",
};

const SLOT_CATEGORIES: Record<OutfitSlot, ClothingCategory[]> = {
  head: ["Kopfbedeckung"],
  accessories: ["Accessoire"],
  jacket: ["Jacke"],
  top: ["T-Shirt", "Pullover"],
  belt: ["Gürtel"],
  pants: ["Hose", "Shorts", "Rock"],
  socks: ["Strümpfe"],
  shoes: ["Sneaker", "Stiefel"], // falls du eigene Kategorien wie "Sneaker" / "Stiefel" einführst, hier ergänzen
};

type Props = {
  wardrobe: ClothingItem[];
  allowedCategories?: ClothingCategory[]; // z.B. nach Wetter gefiltert
};

export function OutfitView({ wardrobe, allowedCategories = [] }: Props) {
  const [slotIndex, setSlotIndex] = React.useState<Record<OutfitSlot, number>>({
    head: 0,
    accessories: 0,
    jacket: 0,
    top: 0,
    belt: 0,
    pants: 0,
    socks: 0,
    shoes: 0,
  });

  const itemsBySlot: Record<OutfitSlot, ClothingItem[]> = React.useMemo(() => {
    const result: Record<OutfitSlot, ClothingItem[]> = {
      head: [],
      accessories: [],
      jacket: [],
      top: [],
      belt: [],
      pants: [],
      socks: [],
      shoes: [],
    };

    (Object.keys(SLOT_CATEGORIES) as OutfitSlot[]).forEach((slot) => {
      result[slot] = wardrobe.filter((item) => {
        const slotMatch = SLOT_CATEGORIES[slot].includes(item.category);
        const allowedMatch =
          !allowedCategories.length ||
          allowedCategories.includes(item.category);
        return slotMatch && allowedMatch;
      });
    });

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

  return (
    <View>
      {/* Kopfbedeckung + Accessoires */}
      <View style={styles.row}>
        <View style={styles.rowHalf}>{renderSlot("head")}</View>
        <View style={styles.rowHalf}>{renderSlot("accessories")}</View>
      </View>

      {/* Jacke + Oberteil */}
      <View style={styles.row}>
        <View style={styles.rowHalf}>{renderSlot("jacket")}</View>
        <View style={styles.rowHalf}>{renderSlot("top")}</View>
      </View>

      {/* Gürtel */}
      {renderSlot("belt")}

      {/* Hose + Strümpfe */}
      <View style={styles.row}>
        <View style={styles.rowHalf}>{renderSlot("pants")}</View>
        <View style={styles.rowHalf}>{renderSlot("socks")}</View>
      </View>

      {/* Schuhe */}
      {renderSlot("shoes")}
    </View>
  );
}

const styles = StyleSheet.create({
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
