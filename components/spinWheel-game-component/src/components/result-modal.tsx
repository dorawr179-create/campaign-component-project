import { View, Text, Pressable, StyleSheet } from "react-native";

export interface ResultModalProps {
  visible: boolean;
  name: string | null;
  onClose: () => void;
}

export function ResultModal({ visible, name, onClose }: ResultModalProps) {
  if (!visible) return null;
  return (
    <View style={styles.overlay} testID="spin-modal">
      <View style={styles.modalCard}>
        <Text style={styles.modalTitle}>🎉 中奖</Text>
        <Text style={styles.modalPrize} testID="spin-result">
          {name}
        </Text>
        <Pressable
          accessibilityRole="button"
          testID="spin-close"
          onPress={onClose}
          style={styles.modalButton}
        >
          <Text style={styles.modalButtonText}>收下</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
