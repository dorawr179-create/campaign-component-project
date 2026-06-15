// src/index.tsx
import { View, Text, StyleSheet } from "react-native";
import { useRuntimeContext } from "@campaign/component-sdk";
import { jsx, jsxs } from "react/jsx-runtime";
function PageContainer({
  title,
  backgroundColor = "#ffffff"
}) {
  const { childInstanceIds, renderChild } = useRuntimeContext();
  return /* @__PURE__ */ jsxs(View, { style: [styles.root, { backgroundColor }], testID: "page-container", children: [
    title ? /* @__PURE__ */ jsx(Text, { style: styles.title, testID: "page-title", children: title }) : null,
    childInstanceIds.map(renderChild)
  ] });
}
var styles = StyleSheet.create({
  root: { flex: 1, width: "100%" },
  title: { fontSize: 20, fontWeight: "700", padding: 16 }
});
export {
  PageContainer as default
};
