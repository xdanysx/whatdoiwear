import Screen from "@/components/Screen";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import {
  addClothingItem,
  CLOTHING_CATEGORIES,
  CLOTHING_COLORS,
  CLOTHING_MATERIALS,
  CLOTHING_STYLES,
  ClothingCategory,
  ClothingColor,
  ClothingMaterial,
  ClothingStyle,
} from "../../data/clothingStorage";

export default function AddClothingScreen() {
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === "web" && width >= 800;

  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

   const styles = useMemo(
    () =>
      StyleSheet.create({
        scrollView: {
      backgroundColor: theme.background,
    },
    cardColumn: {
      flexDirection: "column",
      gap: 12,
      width: "100%",
    },
    card: {
      flexDirection: "row",
      width: "100%",
    },
    containerColumn: {
      width: "100%",
      padding: 40,
      justifyContent: "center",
    },
    container: {
      width: "50%",
      padding: 40,
      justifyContent: "center",
    },
    imageText: {
      color: theme.text,
      alignSelf: "center",
    },
    imageColumn: {
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.accent,
      width: "80%",
    },
    image: {
      width: "80%",
      aspectRatio: 4 / 3,
      marginRight: 16,
      alignSelf: "center",
    },
    label: {
      fontSize: 16,
      fontWeight: "600",
      marginTop: 8,
      color: theme.text,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.accent,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 8,
      marginTop: 4,
      color: theme.text,
      backgroundColor: theme.background,
    },
    pickerWrapper: {
      borderWidth: 1,
      borderColor: theme.accent,
      borderRadius: 8,
      marginTop: 4,
      overflow: "hidden",
    },
    chipContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 6,
    },
    chip: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.accent,
      backgroundColor: theme.background
    },
    chipActive: {
      backgroundColor: theme.accent,
      borderColor: theme.accent,
    },
    chipText: {
      color: theme.text,
      fontSize: 13,
    },
    chipTextActive: {
      color: theme.text,
      fontWeight: "600",
    },
    switchRowInline: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 4,
    },
    switchLabel: {
      color: theme.text,
    },
    saveButton: {
      marginTop: 20,
      backgroundColor: theme.accent,
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: "center",
    },
    saveButtonText: {
      color: theme.text,
      fontWeight: "bold",
      fontSize: 16,
    },
      }),
    [theme]
  );


  const [imageUri, setImageUri] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ClothingCategory>("T-Shirt");
  const [selectedColors, setSelectedColors] = useState<ClothingColor[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<ClothingMaterial[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<ClothingStyle[]>([]);

  const [rainproof, setRainproof] = useState(false);
  const [windproof, setWindproof] = useState(false);

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "Zugriff verweigert",
        "Ohne Medienzugriff kannst du kein Bild auswählen."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const toggleColor = (c: ClothingColor) => {
    setSelectedColors((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const toggleMaterial = (m: ClothingMaterial) => {
    setSelectedMaterials((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
    );
  };

  const toggleStyle = (s: ClothingStyle) => {
    setSelectedStyles((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleSave = async () => {
    if (!name || !category || !imageUri) {
      Alert.alert("Fehlende Daten", "Bitte Bild, Name und Kategorie angeben.");
      return;
    }

    if (!selectedColors.length) {
      Alert.alert("Fehlende Farbe", "Bitte wähle mindestens eine Farbe aus.");
      return;
    }

    if (!selectedMaterials.length) {
      Alert.alert(
        "Fehlendes Material",
        "Bitte wähle mindestens ein Material aus."
      );
      return;
    }

    if (!selectedStyles.length) {
      Alert.alert("Fehlender Stil", "Bitte wähle mindestens einen Stil aus.");
      return;
    }

    Alert.alert("Speichern", "Kleidungsstück wird gespeichert...");
    try {
      await addClothingItem({
        name,
        category,
        colors: selectedColors,
        materials: selectedMaterials,
        styles: selectedStyles,
        rainproof,
        windproof,
        imageUri,
      });

      Alert.alert("Gespeichert", "Kleidungsstück wurde gespeichert.");

      setName("");
      setCategory("T-Shirt");
      setSelectedColors([]);
      setSelectedMaterials([]);
      setSelectedStyles([]);
      setRainproof(false);
      setWindproof(false);
      setImageUri(null);
    } catch {
      Alert.alert("Fehler", "Konnte Kleidungsstück nicht speichern.");
    }
  };

  return (
    <Screen title="Kleidung hinzufügen">
      <View style={[styles.cardColumn, isWide && styles.card]}>
        <TouchableOpacity
          style={[styles.containerColumn, isWide && styles.container]}
          onPress={pickImage}
        >
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={[styles.imageColumn, isWide && styles.image]}
            />
          ) : (
            <Text style={styles.imageText}>Bild auswählen</Text>
          )}
        </TouchableOpacity>

        <View style={[styles.containerColumn, isWide && styles.container]}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="z.B. Schwarzer Hoodie"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Typ</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={category}
              onValueChange={(value) => setCategory(value as ClothingCategory)}
            >
              {CLOTHING_CATEGORIES.map((cat) => (
                <Picker.Item key={cat} label={cat} value={cat} />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>Farben</Text>
          <View style={styles.chipContainer}>
            {CLOTHING_COLORS.map((c) => {
              const active = selectedColors.includes(c);
              return (
                <TouchableOpacity
                  key={c}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => toggleColor(c)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {c}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Materialien</Text>
          <View style={styles.chipContainer}>
            {CLOTHING_MATERIALS.map((m) => {
              const active = selectedMaterials.includes(m);
              return (
                <TouchableOpacity
                  key={m}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => toggleMaterial(m)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {m}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Stil</Text>
          <View style={styles.chipContainer}>
            {CLOTHING_STYLES.map((s) => {
              const active = selectedStyles.includes(s);
              return (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => toggleStyle(s)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {s}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Regendicht?</Text>
          <View style={styles.switchRowInline}>
            <Text style={styles.switchLabel}>Nein</Text>
            <Switch
              value={rainproof}
              onValueChange={setRainproof}
              style={{ marginHorizontal: 8 }}
            />
            <Text style={styles.switchLabel}>Ja</Text>
          </View>

          <Text style={styles.label}>Winddicht?</Text>
          <View style={styles.switchRowInline}>
            <Text style={styles.switchLabel}>Nein</Text>
            <Switch
              value={windproof}
              onValueChange={setWindproof}
              style={{ marginHorizontal: 8 }}
            />
            <Text style={styles.switchLabel}>Ja</Text>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Speichern</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
}