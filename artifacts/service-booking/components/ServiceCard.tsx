import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Service } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  service: Service;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  isOwner?: boolean;
}

export function ServiceCard({ service, onPress, onEdit, onDelete, isOwner }: Props) {
  const colors = useColors();
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.top}>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.foreground }]}>{service.name}</Text>
          <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={2}>{service.description}</Text>
        </View>
        {isOwner && (
          <View style={styles.actions}>
            <TouchableOpacity onPress={onEdit} style={[styles.iconBtn, { backgroundColor: colors.muted }]}>
              <Feather name="edit-2" size={14} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onDelete} style={[styles.iconBtn, { backgroundColor: "#FFEBEE" }]}>
              <Feather name="trash-2" size={14} color="#C62828" />
            </TouchableOpacity>
          </View>
        )}
      </View>
      <View style={styles.bottom}>
        <View style={[styles.pill, { backgroundColor: colors.secondary }]}>
          <Feather name="clock" size={12} color={colors.secondaryForeground} />
          <Text style={[styles.pillText, { color: colors.secondaryForeground }]}>{service.duration} min</Text>
        </View>
        <Text style={[styles.price, { color: colors.primary }]}>${service.price}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 10 },
  top: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  info: { flex: 1, marginRight: 8 },
  name: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  desc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  actions: { flexDirection: "row", gap: 8 },
  iconBtn: { width: 30, height: 30, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  bottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pill: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  pillText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  price: { fontSize: 18, fontFamily: "Inter_700Bold" },
});
