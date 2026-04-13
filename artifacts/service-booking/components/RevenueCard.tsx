import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface Props {
  label: string;
  amount: number;
  icon: React.ComponentProps<typeof Feather>["name"];
  trend?: string;
}

export function RevenueCard({ label, amount, icon, trend }: Props) {
  const colors = useColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.iconWrap, { backgroundColor: colors.secondary }]}>
        <Feather name={icon} size={20} color={colors.primary} />
      </View>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.amount, { color: colors.foreground }]}>${amount.toFixed(0)}</Text>
      {trend && <Text style={[styles.trend, { color: "#2E7D32" }]}>{trend}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, padding: 16, flex: 1 },
  iconWrap: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center", marginBottom: 10 },
  label: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 4 },
  amount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  trend: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 2 },
});
