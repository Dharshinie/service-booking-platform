import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { ServiceCategory } from "@/context/AppContext";

const CATEGORY_ICONS: Record<ServiceCategory, string> = {
  Salon: "✂",
  Clinic: "⚕",
  Gym: "💪",
  Studio: "📷",
};

export function CategoryBadge({ category, size = "md" }: { category: ServiceCategory; size?: "sm" | "md" }) {
  const colors = useColors();
  const small = size === "sm";
  return (
    <View style={[styles.badge, { backgroundColor: colors.secondary }, small && styles.badgeSm]}>
      <Text style={[styles.icon, small && styles.iconSm]}>{CATEGORY_ICONS[category]}</Text>
      <Text style={[styles.text, { color: colors.secondaryForeground }, small && styles.textSm]}>{category}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
  },
  badgeSm: { paddingHorizontal: 8, paddingVertical: 3 },
  icon: { fontSize: 13 },
  iconSm: { fontSize: 11 },
  text: { fontSize: 12, fontFamily: "Inter_500Medium" },
  textSm: { fontSize: 11 },
});
