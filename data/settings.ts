import AsyncStorage from "@react-native-async-storage/async-storage";
import { CLOTHING_CATEGORIES, ClothingCategory } from "./clothingStorage";

export type CategoryTemperaturePrefs = Record<ClothingCategory, number>;

const PREF_KEY = "category_temp_prefs_v1";

// Standardwerte – kannst du anpassen
const DEFAULT_VALUES: Partial<CategoryTemperaturePrefs> = {
  Jacke: 12,
  Pullover: 15,
  Kopfbedeckung: 5,
  Shorts: 20,
  Rock: 18,
  "T-Shirt": 15,
};

export const DEFAULT_CATEGORY_PREFS: CategoryTemperaturePrefs =
  CLOTHING_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = DEFAULT_VALUES[cat] ?? 15;
    return acc;
  }, {} as CategoryTemperaturePrefs);

export async function loadCategoryPrefs(): Promise<CategoryTemperaturePrefs> {
  try {
    const json = await AsyncStorage.getItem(PREF_KEY);
    if (!json) return DEFAULT_CATEGORY_PREFS;
    const parsed = JSON.parse(json) as Partial<CategoryTemperaturePrefs>;

    return {
      ...DEFAULT_CATEGORY_PREFS,
      ...parsed,
    };
  } catch (e) {
    console.error("Error loading category prefs", e);
    return DEFAULT_CATEGORY_PREFS;
  }
}

export async function saveCategoryPrefs(
  prefs: CategoryTemperaturePrefs
): Promise<void> {
  try {
    await AsyncStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  } catch (e) {
    console.error("Error saving category prefs", e);
  }
}
