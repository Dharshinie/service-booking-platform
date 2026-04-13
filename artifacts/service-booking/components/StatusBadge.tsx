import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { BookingStatus } from "@/context/AppContext";

const STATUS_CONFIG: Record<BookingStatus, { label: string; bg: string; text: string }> = {
  pending: { label: "Pending", bg: "#FFF8E1", text: "#F57F17" },
  confirmed: { label: "Confirmed", bg: "#E8F5E9", text: "#2E7D32" },
  completed: { label: "Completed", bg: "#E3F2FD", text: "#1565C0" },
  cancelled: { label: "Cancelled", bg: "#FAFAFA", text: "#757575" },
  rejected: { label: "Rejected", bg: "#FFEBEE", text: "#C62828" },
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.text, { color: cfg.text }]}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  text: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
