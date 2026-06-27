import { useState } from "react";
import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { useRuntimeContext, error } from "@campaign/component-sdk";
import type { PropertyError } from "@campaign/component-sdk";

export interface Prize {
  id: string;
  name: string;
  image: string;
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
// A prize's id (1..8) selects its perimeter slot: slot = id - 1.
const SLOT_PERIMETER = [0, 1, 2, 7, -1, 3, 6, 5, 4];

export default function SpinWheel({ poolId, buttonText, prizes }: SpinWheelProps) {
  const { services } = useRuntimeContext();
  const [spinning, setSpinning] = useState(false);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [resultName, setResultName] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const prizeAt = (perim: number) => prizes.find((p) => Number(p.id) === perim + 1);

  async function onSpin() {
    if (spinning) return;
    setSpinning(true);
    setModalVisible(false);

    let draw;
    try {
      draw = await services.lottery.draw({ poolId });
    } catch {
      setSpinning(false);
      return;
    }

    const wonId = draw.prizeId;
    const won = prizes.find((p) => Number(p.id) === wonId);
    const wonName = won ? won.name : wonId == null ? "no-prize" : String(wonId);
    const landPerim =
      wonId != null && wonId >= 1 && wonId <= 8
        ? wonId - 1
        : Math.floor(Math.random() * 8);
    const totalSteps = 8 * 3 + landPerim;

    // Schedule every animation step upfront at its absolute offset so a single
    // timer-tick (e.g. t.mock.timers.tick in tests) fires them all.
    let cumulativeDelay = 0;
    for (let step = 0; step <= totalSteps; step++) {
      const s = step;
      const delay = cumulativeDelay;
      setTimeout(() => {
        setHighlight(s % 8);
        if (s >= totalSteps) {
          setResultName(wonName);
          setModalVisible(true);
          setSpinning(false);
          services.track({ name: "spin", payload: { poolId, prizeId: wonId } });
        }
      }, delay);
      if (step < totalSteps) {
        const remaining = totalSteps - step;
        cumulativeDelay += remaining <= 8 ? 90 + (8 - remaining) * 35 : 80;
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
              const prize = prizeAt(perim);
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
                  {prize?.image ? (
                    <Image
                      testID={`prize-image-${prize.id}`}
                      source={{ uri: prize.image }}
                      style={styles.cellImage}
                    />
                  ) : null}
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
  cellImage: { width: 40, height: 40, marginBottom: 2 },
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
