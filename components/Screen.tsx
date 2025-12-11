import { Colors, FontSizes, Spacing } from "@/src/theme";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type ScreenProps = {
  title: string;
  children: React.ReactNode;
  /** 
   * Ob der Inhalt gescrollt werden soll.
   * Für Screens mit FlatList/SectionList: scroll={false}
   */
  scroll?: boolean;
};

export default function Screen({ title, children, scroll = true }: ScreenProps) {
  const inner = (
    <>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerText}>{title}</Text>
      </View>

      {/* SCREEN CONTENT */}
      <View style={styles.content}>{children}</View>
    </>
  );

  if (scroll) {
    return (
      <ScrollView
        style={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {inner}
      </ScrollView>
    );
  }

  // Variante ohne Scrollen (für FlatList etc.)
  return <View style={styles.container}>{inner}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    width: "100%",
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
    marginTop: 30, // wie Tailwind "pt-12"
  },
  headerText: {
    fontSize: FontSizes.title,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
  },
  content: {
    flex: 1,
    padding: Spacing.m,
  },
});
