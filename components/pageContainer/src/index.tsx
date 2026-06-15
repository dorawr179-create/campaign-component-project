import { View, Text, StyleSheet } from "react-native";
import { useRuntimeContext } from "@campaign/component-sdk";

export interface PageContainerProps {
  title?: string;
  backgroundColor?: string;
}

export default function PageContainer({
  title,
  backgroundColor = "#ffffff",
}: PageContainerProps) {
  const { childInstanceIds, renderChild } = useRuntimeContext();
  return (
    <View style={[styles.root, { backgroundColor }]} testID="page-container">
      {title ? (
        <Text style={styles.title} testID="page-title">
          {title}
        </Text>
      ) : null}
      {childInstanceIds.map(renderChild)}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, width: "100%" },
  title: { fontSize: 20, fontWeight: "700", padding: 16 },
});
