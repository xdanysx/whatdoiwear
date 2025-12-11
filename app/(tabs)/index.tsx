import Screen from "@/components/Screen";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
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
  ClothingCategory,
  ClothingColor,
  ClothingMaterial,
} from "../../data/clothingStorage";

export default function AddClothingScreen() {
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === "web" && width >= 800; // z. B. ab 800px Breite „Desktop-Layout“

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ClothingCategory>("T-Shirt");
  const [material, setMaterial] = useState<ClothingMaterial>("Baumwolle"); // muss in CLOTHING_MATERIALS enthalten sein
  const [color, setColor] = useState<ClothingColor>("Schwarz");
  const [rainproof, setRainproof] = useState(false);
  const [windproof, setWindproof] = useState(false);

  // Bild aus Galerie auswählen (oder Kamera, wenn du willst)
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

  const handleSave = async () => {
    if (!name || !category || !imageUri) {
      Alert.alert("Fehlende Daten", "Bitte Bild, Name und Kategorie angeben.");
      return;
    }

    Alert.alert("Speichern", "Kleidungsstück wird gespeichert...");
    try {
      await addClothingItem({
        name,
        category,
        material,
        rainproof,
        windproof,
        color,
        imageUri,
      });

      Alert.alert("Gespeichert", "Kleidungsstück wurde gespeichert.");

      // Formular zurücksetzen
      setName("");
      setCategory("T-Shirt");
      setMaterial("Baumwolle");
      setColor("Schwarz");
      setRainproof(false);
      setWindproof(false);
      setImageUri(null);
    } catch (e) {
      Alert.alert("Fehler", "Konnte Kleidungsstück nicht speichern.");
    }
  };

  return (
    <Screen title="Kleidung hinzufügen">
      <View style={[styles.cardColumn, isWide && styles.card]}>
        {/* Bild-Vorschau */}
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
          {/* Name */}
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="z.B. Schwarzer Hoodie"
            value={name}
            onChangeText={setName}
          />

          {/* Kategorie */}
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

          {/* Farbe */}
          <Text style={styles.label}>Farbe</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={color}
              onValueChange={(value) => setColor(value as ClothingColor)}
            >
              {CLOTHING_COLORS.map((c) => (
                <Picker.Item key={c} label={c} value={c} />
              ))}
            </Picker>
          </View>

          {/* Material */}
          <Text style={styles.label}>Material</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={material}
              onValueChange={(value) => setMaterial(value as ClothingMaterial)}
            >
              {CLOTHING_MATERIALS.map((m) => (
                <Picker.Item key={m} label={m} value={m} />
              ))}
            </Picker>
          </View>

          {/* Regendicht */}
          <Text style={styles.label}>Regendicht?</Text>
          <View
            style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}
          >
            <Text>Nein</Text>
            <Switch
              value={rainproof}
              onValueChange={setRainproof}
              style={{ marginHorizontal: 8 }}
            />
            <Text>Ja</Text>
          </View>

          {/* Winddicht */}
          <Text style={styles.label}>Winddicht?</Text>
          <View
            style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}
          >
            <Text>Nein</Text>
            <Switch
              value={windproof}
              onValueChange={setWindproof}
              style={{ marginHorizontal: 8 }}
            />
            <Text>Ja</Text>
          </View>

          {/* Speichern-Button */}
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Speichern</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    backgroundColor: "#FFF",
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
    color: "#666",
    alignSelf: "center",
  },
  imageColumn: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#222",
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
  },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 4,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 8,
    marginTop: 4,
    overflow: "hidden",
  },
  saveButton: {
    marginTop: 20,
    backgroundColor: "#3b82f6",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
