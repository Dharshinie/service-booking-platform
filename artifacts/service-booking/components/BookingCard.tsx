import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBadge } from "./StatusBadge";
import { Booking } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  booking: Booking;
  showCustomer?: boolean;
  onPress?: () => void;
  actions?: React.ReactNode;
}

export function BookingCard({ booking, showCustomer = false, onPress, actions }: Props) {
  const colors = useColors();
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.serviceName, { color: colors.foreground }]}>{booking.serviceName}</Text>
          <Text style={[styles.businessName, { color: colors.primary }]}>{booking.businessName}</Text>
        </View>
        <StatusBadge status={booking.status} />
      </View>
      {showCustomer && (
        <View style={styles.row}>
          <Feather name="user" size={13} color={colors.mutedForeground} />
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>{booking.customerName}</Text>
        </View>
      )}
      <View style={styles.row}>
        <Feather name="calendar" size={13} color={colors.mutedForeground} />
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>{booking.date}</Text>
        <Feather name="clock" size={13} color={colors.mutedForeground} style={{ marginLeft: 8 }} />
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>{booking.time}</Text>
      </View>
      <View style={styles.footer}>
        <Text style={[styles.price, { color: colors.primary }]}>${booking.servicePrice}</Text>
        {actions}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 10 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 },
  headerLeft: { flex: 1, marginRight: 8 },
  serviceName: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  businessName: { fontSize: 13, fontFamily: "Inter_500Medium" },
  row: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 4 },
  meta: { fontSize: 13, fontFamily: "Inter_400Regular" },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  price: { fontSize: 16, fontFamily: "Inter_700Bold" },
});
