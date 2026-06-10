import { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRuntimeContext, error } from "@campaign/component-sdk";
import type { PropertyError } from "@campaign/component-sdk";

export interface OrientedLogicProps {
  condition: "loggedIn" | "always";
  fallbackText?: string;
}

export default function OrientedLogic({
  condition,
  fallbackText = "",
}: OrientedLogicProps) {
  const { services, childInstanceIds, renderChild } = useRuntimeContext();
  const [show, setShow] = useState(condition === "always");

  useEffect(() => {
    let active = true;
    if (condition === "loggedIn") {
      services.identity().then(
        (identity) => active && setShow(Boolean(identity?.userId)),
        () => active && setShow(false),
      );
    } else {
      setShow(true);
    }
    return () => {
      active = false;
    };
  }, [condition, services]);

  if (!show) {
    return fallbackText
      ? <Text testID="logic-fallback" style={styles.fallback}>{fallbackText}</Text>
      : null;
  }
  return <View testID="logic-children">{childInstanceIds.map(renderChild)}</View>;
}

export function validateProperties(props: OrientedLogicProps): PropertyError[] {
  if (props.condition !== "loggedIn" && props.condition !== "always") {
    return [error("condition", "condition must be 'loggedIn' or 'always'")];
  }
  return [];
}

const styles = StyleSheet.create({
  fallback: { color: "#999", padding: 8 },
});
