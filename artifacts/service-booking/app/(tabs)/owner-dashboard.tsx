import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, FlatList, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BookingCard } from "@/components/BookingCard";
import { RevenueCard } from "@/components/RevenueCard";
import { BookingStatus, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const TABS = ["Bookings", "Revenue"] as const;

export default function OwnerDashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentUser, businesses, getBookingsForBusiness, updateBookingStatus, getBusinessRevenue } = useApp();
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>("Bookings");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <View style={[styles.authWrap, { backgroundColor: colors.background, paddingTop: topPad + 60 }]}>
        <Feather name="briefcase" size={48} color={colors.border} />
        <Text style={[styles.authTitle, { color: colors.foreground }]}>Owner Dashboard</Text>
        <Text style={[styles.authDesc, { color: colors.mutedForeground }]}>Sign in as a business owner to access your dashboard</Text>
        <TouchableOpacity style={[styles.signInBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/login")}>
          <Text style={[styles.signInText, { color: colors.primaryForeground }]}>Sign In as Owner</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const myBusiness = businesses.find(b => b.ownerId === currentUser.id);
  if (!myBusiness) {
    return (
      <View style={[styles.authWrap, { backgroundColor: colors.background, paddingTop: topPad + 60 }]}>
        <Feather name="briefcase" size={48} color={colors.border} />
        <Text style={[styles.authTitle, { color: colors.foreground }]}>No Business Found</Text>
      </View>
    );
  }

  const bookings = getBookingsForBusiness(myBusiness.id);
  const revenue = getBusinessRevenue(myBusiness.id);
  const today = new Date().toISOString().split("T")[0];
  const todayRevenue = revenue.daily[today] ?? 0;
  const months = Object.keys(revenue.monthly).sort().reverse();
  const thisMonth = months[0] ?? "";
  const monthRevenue = thisMonth ? revenue.monthly[thisMonth] : 0;

  const filtered = statusFilter === "all" ? bookings : bookings.filter(b => b.status === statusFilter);
  const pending = bookings.filter(b => b.status === "pending").length;

  const handleStatus = (bookingId: string, status: BookingStatus, label: string) => {
    Alert.alert(`${label} Booking`, `Mark this booking as ${label.toLowerCase()}?`, [
      { text: "Cancel" },
      {
        text: label, onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          updateBookingStatus(bookingId, status);
        }
      }
    ]);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 12 }]}>
        <Text style={[styles.headerTitle, { color: colors.primaryForeground }]}>{myBusiness.name}</Text>
        {pending > 0 && (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingText}>{pending} pending</Text>
          </View>
        )}
        <View style={[styles.tabBar, { backgroundColor: "rgba(0,0,0,0.15)" }]}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, { color: activeTab === tab ? colors.primary : "rgba(255,255,255,0.8)" }]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {activeTab === "Revenue" ? (
        <ScrollView contentContainerStyle={[styles.revenueContent, { paddingBottom: insets.bottom + 90 }]} showsVerticalScrollIndicator={false}>
          <View style={styles.revenueRow}>
            <RevenueCard label="Total Revenue" amount={revenue.total} icon="dollar-sign" />
            <View style={{ width: 12 }} />
            <RevenueCard label="Today" amount={todayRevenue} icon="sun" />
          </View>
          <View style={styles.revenueRow}>
            <RevenueCard label="This Month" amount={monthRevenue} icon="calendar" />
            <View style={{ width: 12 }} />
            <RevenueCard label="Avg / Booking" amount={bookings.length ? revenue.total / bookings.filter(b => b.status === "completed" || b.status === "confirmed").length || 0 : 0} icon="trending-up" />
          </View>

          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Monthly Breakdown</Text>
          {months.map(month => (
            <View key={month} style={[styles.monthRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.monthLabel, { color: colors.foreground }]}>{month}</Text>
              <Text style={[styles.monthAmount, { color: colors.primary }]}>${revenue.monthly[month].toFixed(0)}</Text>
            </View>
          ))}
          {months.length === 0 && (
            <Text style={[styles.empty, { color: colors.mutedForeground }]}>No revenue data yet</Text>
          )}
        </ScrollView>
      ) : (
        <View style={styles.bookingContent}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filters}>
            {(["all", "pending", "confirmed", "completed", "cancelled", "rejected"] as const).map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, {
                  backgroundColor: statusFilter === f ? colors.primary : colors.card,
                  borderColor: statusFilter === f ? colors.primary : colors.border,
                }]}
                onPress={() => setStatusFilter(f)}
              >
                <Text style={[styles.filterText, { color: statusFilter === f ? colors.primaryForeground : colors.foreground }]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <FlatList
            data={filtered}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <BookingCard
                booking={item}
                showCustomer
                actions={
                  <View style={styles.actionBtns}>
                    {item.status === "pending" && (
                      <>
                        <TouchableOpacity
                          style={[styles.actionBtn, { backgroundColor: "#E8F5E9" }]}
                          onPress={() => handleStatus(item.id, "confirmed", "Confirm")}
                        >
                          <Feather name="check" size={14} color="#2E7D32" />
                          <Text style={[styles.actionText, { color: "#2E7D32" }]}>Accept</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.actionBtn, { backgroundColor: "#FFEBEE" }]}
                          onPress={() => handleStatus(item.id, "rejected", "Reject")}
                        >
                          <Feather name="x" size={14} color="#C62828" />
                          <Text style={[styles.actionText, { color: "#C62828" }]}>Reject</Text>
                        </TouchableOpacity>
                      </>
                    )}
                    {item.status === "confirmed" && (
                      <>
                        <TouchableOpacity
                          style={[styles.actionBtn, { backgroundColor: "#E3F2FD" }]}
                          onPress={() => handleStatus(item.id, "completed", "Complete")}
                        >
                          <Feather name="check-circle" size={14} color="#1565C0" />
                          <Text style={[styles.actionText, { color: "#1565C0" }]}>Done</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.actionBtn, { backgroundColor: "#FFF8E1" }]}
                          onPress={() => handleStatus(item.id, "cancelled", "Cancel")}
                        >
                          <Feather name="x-circle" size={14} color="#F57F17" />
                          <Text style={[styles.actionText, { color: "#F57F17" }]}>Cancel</Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                }
              />
            )}
            contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 90 }]}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => (
              <View style={styles.emptyWrap}>
                <Feather name="calendar" size={40} color={colors.border} />
                <Text style={[styles.empty, { color: colors.mutedForeground }]}>No bookings found</Text>
              </View>
            )}
          />
        </View>
      )}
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
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 4 },
  pendingBadge: { backgroundColor: "#FFB300", alignSelf: "flex-start", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 10 },
  pendingText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#fff" },
  tabBar: { flexDirection: "row", borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: 10 },
  tabActive: { backgroundColor: "#fff" },
  tabText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  bookingContent: { flex: 1 },
  filterScroll: { flexGrow: 0, paddingTop: 12 },
  filters: { paddingHorizontal: 20, gap: 8, paddingBottom: 8 },
  filterChip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  list: { paddingHorizontal: 20, paddingTop: 8 },
  actionBtns: { flexDirection: "row", gap: 8 },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  actionText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  revenueContent: { padding: 20 },
  revenueRow: { flexDirection: "row", marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginTop: 8, marginBottom: 12 },
  monthRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  monthLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  monthAmount: { fontSize: 16, fontFamily: "Inter_700Bold" },
  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 12 },
  empty: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
});
