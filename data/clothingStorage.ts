import AsyncStorage from "@react-native-async-storage/async-storage";

// Kleidungskategorien
export const CLOTHING_CATEGORIES = [
  "Kopfbedeckung",
  "Jacke",
  "T-Shirt",
  "Hoodie",
  "Pullover",
  "Gürtel",
  "Hose",
  "Shorts",
  "Rock",
  "Strümpfe",
  "Sneaker",
  "Stiefel",
  "Kleid",
  "Accessoire",
] as const;

export type ClothingCategory = (typeof CLOTHING_CATEGORIES)[number];

// Farben
export const CLOTHING_COLORS = [
  "Rot",
  "Grün",
  "Blau",
  "Gelb",
  "Lila",
  "Pink",
  "Orange",
  "Schwarz",
  "Weiß",
  "Grau",
  "Braun",
  "Beige",
] as const;

// Materialien
export const CLOTHING_MATERIALS = [
  "Baumwolle",
  "Wolle",
  "Merinowolle",
  "Polyester",
  "Nylon",
  "Daune",
  "Fleece",
  "Leinen",
  "Softshell",
  "Hardshell",
  "Leder",
] as const;

export const CLOTHING_STYLES = [
  "Casual",
  "Sportlich",
  "Elegant",
  "Business",
  "Outdoor",
] as const;

export type ClothingStyle = (typeof CLOTHING_STYLES)[number];
export type ClothingMaterial = (typeof CLOTHING_MATERIALS)[number];
export type ClothingColor = (typeof CLOTHING_COLORS)[number];

export type ClothingItem = {
  id: string;
  name: string;
  category: ClothingCategory;
  colors: ClothingColor[];        
  materials: ClothingMaterial[]; 
  styles: ClothingStyle[];     
  rainproof: boolean;
  windproof: boolean;
  imageUri: string;
};


const STORAGE_KEY = "clothing_items_v1";

export async function getAllClothingItems(): Promise<ClothingItem[]> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (!json) return [];
    const data = JSON.parse(json);
    if (!Array.isArray(data)) return [];
    return data as ClothingItem[];
  } catch (e) {
    console.error("Error loading clothes", e);
    return [];
  }
}

export async function addClothingItem(
  item: Omit<ClothingItem, "id">
): Promise<ClothingItem> {
  try {
    const existing = await getAllClothingItems();
    const newItem: ClothingItem = {
      id: Date.now().toString(),
      ...item,
    };
    const updated = [newItem, ...existing];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return newItem;
  } catch (e) {
    console.error("Error saving clothing item", e);
    throw e;
  }
}

export async function clearAllClothingItems(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Error clearing clothing items", e);
  }
}
