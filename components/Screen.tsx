import { Colors, FontSizes, Spacing } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

type ScreenProps = {
  title: string;
  children: React.ReactNode;
  scroll?: boolean;
};

export default function Screen({ title, children, scroll = true }: ScreenProps) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

  // Styles aus Theme ableiten – useMemo ist optional, aber ok
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: theme.background,
        },
        header: {
          width: "100%",
          paddingVertical: Spacing.m,
          paddingHorizontal: Spacing.m,
          borderBottomWidth: 1,
          borderBottomColor: theme.accent,
          backgroundColor: theme.background,
          marginTop: 30,
        },
        headerText: {
          fontSize: FontSizes.title,
          fontWeight: "bold",
          color: theme.text,
          textAlign: "center",
        },
        content: {
          flex: 1,
          padding: Spacing.m,
        },
      }),
    [theme]
  );

  const inner = (
    <>
      <View style={styles.header}>
        <Text style={styles.headerText}>{title}</Text>
      </View>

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

  return <View style={styles.container}>{inner}</View>;
}
