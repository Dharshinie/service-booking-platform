import React from "react";
import { StyleSheet, Text, View } from "react-native";

export function StarRating({ rating, reviewCount }: { rating: number; reviewCount: number }) {
  return (
    <View style={styles.row}>
      <Text style={styles.star}>★</Text>
      <Text style={styles.rating}>{rating.toFixed(1)}</Text>
      <Text style={styles.count}>({reviewCount})</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 3 },
  star: { color: "#FFB300", fontSize: 14 },
  rating: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#0F1115" },
  count: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#8A929E" },
});
