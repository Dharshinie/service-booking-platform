import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { CategoryBadge } from "./CategoryBadge";
import { StarRating } from "./StarRating";
import { Business } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_IMAGES = [
  require("@/assets/images/salon.png"),
  require("@/assets/images/clinic.png"),
  require("@/assets/images/gym.png"),
  require("@/assets/images/studio.png"),
];

interface Props {
  business: Business;
  onPress: () => void;
}

export function BusinessCard({ business, onPress }: Props) {
  const colors = useColors();
  const img = CATEGORY_IMAGES[business.imageIndex % CATEGORY_IMAGES.length];
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Image source={img} style={styles.image} resizeMode="cover" />
      <View style={styles.content}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>{business.name}</Text>
        <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={2}>{business.description}</Text>
        <View style={styles.footer}>
          <CategoryBadge category={business.category} size="sm" />
          <StarRating rating={business.rating} reviewCount={business.reviewCount} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden", marginBottom: 12 },
  image: { width: "100%", height: 140 },
  content: { padding: 14 },
  name: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 4 },
  desc: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 10, lineHeight: 18 },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});
