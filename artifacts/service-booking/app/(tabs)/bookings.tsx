import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BookingCard } from "@/components/BookingCard";
import { Booking, BookingStatus, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const TABS = ["Upcoming", "Past"] as const;

export default function BookingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentUser, getBookingsForCustomer, updateBookingStatus } = useApp();
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>("Upcoming");

  if (!currentUser) {
    return (
      <View style={[styles.authWrap, { backgroundColor: colors.background, paddingTop: (Platform.OS === "web" ? 67 : insets.top) + 60 }]}>
        <Feather name="calendar" size={48} color={colors.border} />
        <Text style={[styles.authTitle, { color: colors.foreground }]}>View Your Bookings</Text>
        <Text style={[styles.authDesc, { color: colors.mutedForeground }]}>Sign in to see your upcoming and past appointments</Text>
        <TouchableOpacity style={[styles.signInBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/login")}>
          <Text style={[styles.signInText, { color: colors.primaryForeground }]}>Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const allBookings = getBookingsForCustomer(currentUser.id);
  const today = new Date().toISOString().split("T")[0];
  const upcoming = allBookings.filter(b => (b.date >= today && b.status !== "cancelled" && b.status !== "rejected" && b.status !== "completed"));
  const past = allBookings.filter(b => (b.date < today || b.status === "completed" || b.status === "cancelled" || b.status === "rejected"));

  const data = activeTab === "Upcoming" ? upcoming : past;

  const handleCancel = (booking: Booking) => {
    Alert.alert("Cancel Booking", "Are you sure you want to cancel this appointment?", [
      { text: "No" },
      {
        text: "Yes, Cancel", style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          updateBookingStatus(booking.id, "cancelled");
        }
      }
    ]);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 12 }]}>
        <Text style={[styles.headerTitle, { color: colors.primaryForeground }]}>My Bookings</Text>
        <View style={[styles.tabBar, { backgroundColor: "rgba(0,0,0,0.15)" }]}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, { color: activeTab === tab ? colors.primary : "rgba(255,255,255,0.8)" }]}>
                {tab} {tab === "Upcoming" ? `(${upcoming.length})` : `(${past.length})`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            actions={
              (item.status === "pending" || item.status === "confirmed") && item.date >= today ? (
                <TouchableOpacity
                  style={[styles.cancelBtn, { borderColor: "#E53935" }]}
                  onPress={() => handleCancel(item)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              ) : undefined
            }
          />
        )}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyWrap}>
            <Feather name="calendar" size={40} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {activeTab === "Upcoming" ? "No upcoming bookings" : "No past bookings"}
            </Text>
            {activeTab === "Upcoming" && (
              <TouchableOpacity style={[styles.exploreBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/(tabs)/explore")}>
                <Text style={[styles.exploreText, { color: colors.primaryForeground }]}>Find Services</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  authWrap: { flex: 1, alignItems: "center", paddingHorizontal: 32, gap: 12 },
  authTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 16 },
  authDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  signInBtn: { borderRadius: 12, paddingHorizontal: 32, paddingVertical: 14, marginTop: 8 },
  signInText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 12 },
  tabBar: { flexDirection: "row", borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: 10 },
  tabActive: { backgroundColor: "#fff" },
  tabText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  list: { paddingHorizontal: 20, paddingTop: 16 },
  cancelBtn: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  cancelText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#E53935" },
  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  exploreBtn: { borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  exploreText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
