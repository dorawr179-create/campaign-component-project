import { View, StyleSheet } from "react-native";
import { useRuntimeContext } from "@campaign/component-sdk";

export interface FlexVerticalLayoutProps {
  gap?: number;
  align?: "flex-start" | "center" | "flex-end";
}

export default function FlexVerticalLayout({
  gap = 0,
  align = "flex-start",
}: FlexVerticalLayoutProps) {
  const { childInstanceIds, renderChild } = useRuntimeContext();
  return (
    <View style={[styles.root, { gap, alignItems: align }]} testID="flex-vertical">
      {childInstanceIds.map(renderChild)}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: "column", width: "100%" },
});
