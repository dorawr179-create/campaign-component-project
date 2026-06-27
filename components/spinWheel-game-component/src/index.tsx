import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRuntimeContext, error } from "@campaign/component-sdk";
import type { PropertyError } from "@campaign/component-sdk";

export interface Prize {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export interface SpinWheelProps {
  poolId: string;
  buttonText: string;
  prizes: Prize[];
}

export default function SpinWheel({ poolId, buttonText }: SpinWheelProps) {
  const { services } = useRuntimeContext();
  const [result, setResult] = useState<string | null>(null);
  const [spinning, setSpinning] = useState(false);

  async function onSpin() {
    if (spinning) return;
    setSpinning(true);
    try {
      const draw = await services.lottery.draw({ poolId });
      setResult(draw.prizeId ?? "no-prize");
      services.track({ name: "spin", payload: { poolId, prizeId: draw.prizeId } });
    } finally {
      setSpinning(false);
    }
  }

  return (
    <View style={styles.root} testID="spin-wheel">
      {result !== null && <Text testID="spin-result">{result}</Text>}
      <Pressable
        accessibilityRole="button"
        disabled={spinning}
        onPress={onSpin}
        style={styles.button}
      >
        <Text style={styles.buttonText}>{buttonText}</Text>
      </Pressable>
    </View>
  );
}

export function validateProperties(props: SpinWheelProps): PropertyError[] {
  const errors: PropertyError[] = [];
  if (!props.poolId) errors.push(error("poolId", "poolId is required"));
  if (!props.buttonText) errors.push(error("buttonText", "buttonText is required"));
  if (!Array.isArray(props.prizes) || props.prizes.length === 0) {
    errors.push(error("prizes", "prizes must be a non-empty array"));
  }
  return errors;
}

const styles = StyleSheet.create({
  root: { alignItems: "center", padding: 16 },
  button: { backgroundColor: "#e63946", borderRadius: 8, paddingHorizontal: 24, paddingVertical: 12 },
  buttonText: { color: "#fff", fontWeight: "600" },
});
