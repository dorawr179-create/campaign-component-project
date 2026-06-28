import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import type { Cell } from "../types/cell";

// Row-major slot -> perimeter index; -1 marks the center draw button.
//   0 1 2
//   7 C 3
//   6 5 4
// A cell's id (1..8) selects its perimeter slot: slot = id - 1.
const SLOT_PERIMETER = [0, 1, 2, 7, -1, 3, 6, 5, 4];

export interface GridProps {
  cells: Cell[];
  buttonText: string;
  highlight: number | null;
  disabled: boolean;
  onSpin: () => void;
}

export function Grid({ cells, buttonText, highlight, disabled, onSpin }: GridProps) {
  return (
    <View style={styles.root}>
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
                    disabled={disabled}
                    onPress={onSpin}
                    style={styles.centerCell}
                  >
                    <Text style={styles.centerText}>{buttonText}</Text>
                  </Pressable>
                );
              }
              const cell = cells.find((c) => c.id === perim + 1);
              const lit = highlight === perim;
              return (
                <View
                  key={colIdx}
                  testID={`prize-cell-${perim}`}
                  style={[
                    styles.cell,
                    { backgroundColor: cell?.color ?? "#f1f5f9" },
                    lit ? styles.cellLit : null,
                  ]}
                >
                  {cell?.image ? (
                    <Image
                      testID={`prize-image-${cell.id}`}
                      source={{ uri: cell.image }}
                      style={styles.cellImage}
                    />
                  ) : null}
                  <Text style={styles.cellName}>{cell?.label ?? ""}</Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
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
});
