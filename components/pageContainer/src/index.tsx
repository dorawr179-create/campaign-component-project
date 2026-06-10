import { View, StyleSheet } from "react-native";
import { useRuntimeContext } from "@campaign/component-sdk";

export interface PageContainerProps {
  backgroundColor?: string;
}

export default function PageContainer({
  backgroundColor = "#ffffff",
}: PageContainerProps) {
  const { childInstanceIds, renderChild } = useRuntimeContext();
  return (
    <View style={[styles.root, { backgroundColor }]} testID="page-container">
      {childInstanceIds.map(renderChild)}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, width: "100%" },
});
