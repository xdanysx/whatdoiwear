import { Colors, FontSizes, Spacing } from "@/constants/theme";
import { useColorScheme } from '@/hooks/use-color-scheme';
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
  scroll?: boolean; // für FlatList-Screens: scroll={false}
};

export default function Screen({ title, children, scroll = true }: ScreenProps) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

  const inner = (
    <>
      {/* HEADER */}
      <View
        style={[
          baseStyles.header,
          {
            borderBottomColor: theme.accent,
            backgroundColor: theme.background,
          },
        ]}
      >
        <Text
          style={[
            baseStyles.headerText,
            { color: theme.text },
          ]}
        >
          {title}
        </Text>
      </View>

      {/* CONTENT */}
      <View style={baseStyles.content}>{children}</View>
    </>
  );

  if (scroll) {
    return (
      <ScrollView
        style={[
          baseStyles.container,
          { backgroundColor: theme.background },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {inner}
      </ScrollView>
    );
  }

  return (
    <View
      style={[
        baseStyles.container,
        { backgroundColor: theme.background },
      ]}
    >
      {inner}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    width: "100%",
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.m,
    borderBottomWidth: 1,
    marginTop: 30, // wie pt-12
  },
  headerText: {
    fontSize: FontSizes.title,
    fontWeight: "bold",
    textAlign: "center",
  },
  content: {
    flex: 1,
    padding: Spacing.m,
  },
});
