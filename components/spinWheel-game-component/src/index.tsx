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

// Row-major slot -> perimeter index; -1 marks the center draw button.
//   0 1 2
//   7 C 3
//   6 5 4
const SLOT_PERIMETER = [0, 1, 2, 7, -1, 3, 6, 5, 4];

export default function SpinWheel({ poolId, buttonText, prizes }: SpinWheelProps) {
  const { services } = useRuntimeContext();
  const [spinning, setSpinning] = useState(false);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [resultName, setResultName] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const perimeterCount = Math.min(8, prizes.length);

  async function onSpin() {
    if (spinning || perimeterCount === 0) return;
    setSpinning(true);
    setModalVisible(false);

    let draw: { prizeId: string | null };
    try {
      draw = await services.lottery.draw({ poolId });
    } catch {
      setSpinning(false);
      return;
    }
    const found = prizes.findIndex((p) => p.id === draw.prizeId);
    const wonName = found >= 0 ? prizes[found].name : draw.prizeId ?? "no-prize";
    const landIndex =
      found >= 0 && found < perimeterCount
        ? found
        : Math.floor(Math.random() * perimeterCount);
    const totalSteps = perimeterCount * 3 + landIndex;

    // Schedule every animation step upfront at its absolute offset so that a
    // single timer-tick call (e.g. t.mock.timers.tick in tests) fires them all
    // without requiring nested-setTimeout support.
    let cumulativeDelay = 0;
    for (let step = 0; step <= totalSteps; step++) {
      const s = step;
      const delay = cumulativeDelay;
      setTimeout(() => {
        setHighlight(s % perimeterCount);
        if (s >= totalSteps) {
          setResultName(wonName);
          setModalVisible(true);
          setSpinning(false);
          services.track({ name: "spin", payload: { poolId, prizeId: draw.prizeId } });
        }
      }, delay);
      if (step < totalSteps) {
        const remaining = totalSteps - step;
        cumulativeDelay += remaining <= perimeterCount ? 90 + (perimeterCount - remaining) * 35 : 80;
      }
    }
  }

  return (
    <View style={styles.root} testID="spin-wheel">
      <View style={styles.grid}>
        {[0, 1, 2].map((rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {[0, 1, 2].map((colIdx) => {
              const perim = SLOT_PERIMETER[rowIdx * 3 + colIdx];
              if (perim === -1) {
                return (
                  <Pressable
                    key={colIdx}
                    accessibilityRole="button"
                    testID="spin-button"
                    disabled={spinning}
                    onPress={onSpin}
                    style={styles.centerCell}
                  >
                    <Text style={styles.centerText}>{buttonText}</Text>
                  </Pressable>
                );
              }
              const prize = prizes[perim];
              const lit = highlight === perim;
              return (
                <View
                  key={colIdx}
                  testID={`prize-cell-${perim}`}
                  style={[
                    styles.cell,
                    { backgroundColor: prize?.color ?? "#f1f5f9" },
                    lit ? styles.cellLit : null,
                  ]}
                >
                  <Text style={styles.cellEmoji}>{prize?.emoji ?? ""}</Text>
                  <Text style={styles.cellName}>{prize?.name ?? ""}</Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      {modalVisible ? (
        <View style={styles.overlay} testID="spin-modal">
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>🎉 中奖</Text>
            <Text style={styles.modalPrize} testID="spin-result">
              {resultName}
            </Text>
            <Pressable
              accessibilityRole="button"
              testID="spin-close"
              onPress={() => setModalVisible(false)}
              style={styles.modalButton}
            >
              <Text style={styles.modalButtonText}>收下</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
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
  grid: { gap: 6 },
  row: { flexDirection: "row", gap: 6 },
  cell: {
    width: 84,
    height: 84,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  cellLit: { borderColor: "#e63946", transform: [{ scale: 1.04 }] },
  cellEmoji: { fontSize: 24 },
  cellName: { fontSize: 12, color: "#0f172a", marginTop: 4 },
  centerCell: {
    width: 84,
    height: 84,
    borderRadius: 10,
    backgroundColor: "#e63946",
    alignItems: "center",
    justifyContent: "center",
  },
  centerText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 32,
    paddingVertical: 24,
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 8 },
  modalPrize: { fontSize: 18, color: "#e63946", marginBottom: 16 },
  modalButton: {
    backgroundColor: "#e63946",
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  modalButtonText: { color: "#fff", fontWeight: "600" },
});
