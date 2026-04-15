import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBadge } from "@/components/StatusBadge";
import { UserRole, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const TABS = ["Overview", "Users", "Bookings"] as const;

const ROLE_CONFIG: Record<UserRole, { label: string; color: string; bg: string }> = {
  user: { label: "User", color: "#5E35B1", bg: "#EDE7F6" },
  admin: { label: "Admin", color: "#00897B", bg: "#E8F5F3" },
  super_admin: { label: "Super Admin", color: "#E65100", bg: "#FFF3E0" },
};

export default function SuperAdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentUser, users, businesses, bookings, changeUserRole, deactivateUser, activateUser } = useApp();
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>("Overview");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!currentUser || currentUser.role !== "super_admin") {
    return (
      <View style={[styles.authWrap, { backgroundColor: colors.background, paddingTop: topPad + 60 }]}>
        <Feather name="shield-off" size={48} color={colors.border} />
        <Text style={[styles.authTitle, { color: colors.foreground }]}>Access Restricted</Text>
        <Text style={[styles.authDesc, { color: colors.mutedForeground }]}>Super Admin access only</Text>
        <TouchableOpacity style={[styles.signInBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/login")}>
          <Text style={[styles.signInText, { color: colors.primaryForeground }]}>Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const totalRevenue = bookings.filter(b => b.status === "completed" || b.status === "confirmed").reduce((s, b) => s + b.servicePrice, 0);
  const pending = bookings.filter(b => b.status === "pending").length;
  const activeUsers = users.filter(u => u.isActive).length;
  const admins = users.filter(u => u.role === "admin").length;

  const filteredUsers = roleFilter === "all" ? users : users.filter(u => u.role === roleFilter);

  const handleRoleChange = (userId: string, currentRole: UserRole) => {
    const roles: UserRole[] = ["user", "admin", "super_admin"];
    Alert.alert("Change Role", "Select new role for this user:", [
      ...roles.filter(r => r !== currentRole).map(r => ({
        text: ROLE_CONFIG[r].label,
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          changeUserRole(userId, r);
        }
      })),
      { text: "Cancel", style: "cancel" }
    ]);
  };

  const handleToggleActive = (userId: string, name: string, isActive: boolean) => {
    Alert.alert(
      isActive ? "Deactivate User" : "Activate User",
      isActive ? `Deactivate ${name}'s account?` : `Activate ${name}'s account?`,
      [
        { text: "Cancel" },
        {
          text: isActive ? "Deactivate" : "Activate",
          style: isActive ? "destructive" : "default",
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            isActive ? deactivateUser(userId) : activateUser(userId);
          }
        }
      ]
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerTop}>
          <View style={[styles.shieldBadge, { backgroundColor: "#FFF3E0" }]}>
            <Feather name="shield" size={14} color="#E65100" />
            <Text style={styles.shieldText}>Super Admin</Text>
          </View>
        </View>
        <Text style={[styles.headerTitle, { color: colors.primaryForeground }]}>Platform Dashboard</Text>
        <View style={[styles.tabBar, { backgroundColor: "rgba(0,0,0,0.15)" }]}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, { color: activeTab === tab ? "#E65100" : "rgba(255,255,255,0.8)" }]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {activeTab === "Overview" && (
        <FlatList
          data={[]}
          ListHeaderComponent={() => (
            <View style={styles.overviewContent}>
              <View style={styles.statsGrid}>
                {[
                  { label: "Total Revenue", value: `$${totalRevenue}`, icon: "dollar-sign" as const, color: "#2E7D32", bg: "#E8F5E9" },
                  { label: "Total Users", value: `${users.length}`, icon: "users" as const, color: "#1565C0", bg: "#E3F2FD" },
                  { label: "Businesses", value: `${businesses.length}`, icon: "briefcase" as const, color: "#00897B", bg: "#E8F5F3" },
                  { label: "Pending", value: `${pending}`, icon: "clock" as const, color: "#F57F17", bg: "#FFF8E1" },
                  { label: "Active Users", value: `${activeUsers}`, icon: "user-check" as const, color: "#5E35B1", bg: "#EDE7F6" },
                  { label: "Admins", value: `${admins}`, icon: "shield" as const, color: "#E65100", bg: "#FFF3E0" },
                ].map(stat => (
                  <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={[styles.statIcon, { backgroundColor: stat.bg }]}>
                      <Feather name={stat.icon} size={18} color={stat.color} />
                    </View>
                    <Text style={[styles.statValue, { color: colors.foreground }]}>{stat.value}</Text>
                    <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Businesses</Text>
              {businesses.map(b => (
                <View key={b.id} style={[styles.businessRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.businessLeft}>
                    <Text style={[styles.businessName, { color: colors.foreground }]}>{b.name}</Text>
                    <Text style={[styles.businessCat, { color: colors.mutedForeground }]}>{b.category}</Text>
                  </View>
                  <View style={styles.businessRight}>
                    <Text style={[styles.businessRating, { color: "#FFB300" }]}>★ {b.rating}</Text>
                    <Text style={[styles.businessReviews, { color: colors.mutedForeground }]}>{b.reviewCount} reviews</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
          renderItem={() => null}
          keyExtractor={() => "overview"}
          contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {activeTab === "Users" && (
        <View style={{ flex: 1 }}>
          <View style={styles.filterRow}>
            {(["all", "user", "admin", "super_admin"] as const).map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, { backgroundColor: roleFilter === f ? colors.primary : colors.card, borderColor: roleFilter === f ? colors.primary : colors.border }]}
                onPress={() => setRoleFilter(f)}
              >
                <Text style={[styles.filterText, { color: roleFilter === f ? colors.primaryForeground : colors.foreground }]}>
                  {f === "all" ? "All" : f === "super_admin" ? "Super Admin" : f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <FlatList
            data={filteredUsers}
            keyExtractor={item => item.id}
            renderItem={({ item }) => {
              const rc = ROLE_CONFIG[item.role];
              const isSelf = item.id === currentUser.id;
              return (
                <View style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: item.isActive ? 1 : 0.6 }]}>
                  <View style={[styles.userAvatar, { backgroundColor: rc.bg }]}>
                    <Feather name={item.role === "super_admin" ? "shield" : item.role === "admin" ? "briefcase" : "user"} size={18} color={rc.color} />
                  </View>
                  <View style={styles.userInfo}>
                    <View style={styles.userNameRow}>
                      <Text style={[styles.userName, { color: colors.foreground }]}>{item.name}{isSelf ? " (You)" : ""}</Text>
                      {!item.isActive && (
                        <View style={[styles.inactiveBadge, { backgroundColor: "#FAFAFA", borderColor: "#E0E0E0" }]}>
                          <Text style={styles.inactiveText}>Inactive</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{item.email}</Text>
                    <View style={[styles.roleBadge, { backgroundColor: rc.bg }]}>
                      <Text style={[styles.roleLabel, { color: rc.color }]}>{rc.label}</Text>
                    </View>
                    {item.businessName && (
                      <Text style={[styles.businessLabel, { color: colors.mutedForeground }]}>{item.businessName}</Text>
                    )}
                  </View>
                  {!isSelf && (
                    <View style={styles.userActions}>
                      <TouchableOpacity
                        style={[styles.userActionBtn, { backgroundColor: colors.muted }]}
                        onPress={() => handleRoleChange(item.id, item.role)}
                      >
                        <Feather name="shield" size={13} color={colors.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.userActionBtn, { backgroundColor: item.isActive ? "#FFEBEE" : "#E8F5E9" }]}
                        onPress={() => handleToggleActive(item.id, item.name, item.isActive)}
                      >
                        <Feather name={item.isActive ? "user-x" : "user-check"} size={13} color={item.isActive ? "#C62828" : "#2E7D32"} />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            }}
            contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 90 }]}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => (
              <View style={styles.emptyWrap}>
                <Feather name="users" size={40} color={colors.border} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No users found</Text>
              </View>
            )}
          />
        </View>
      )}

      {activeTab === "Bookings" && (
        <FlatList
          data={bookings}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={[styles.bookingRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.bookingLeft}>
                <Text style={[styles.bookingService, { color: colors.foreground }]}>{item.serviceName}</Text>
                <Text style={[styles.bookingBusiness, { color: colors.primary }]}>{item.businessName}</Text>
                <Text style={[styles.bookingMeta, { color: colors.mutedForeground }]}>{item.customerName} · {item.date} {item.time}</Text>
              </View>
              <View style={styles.bookingRight}>
                <StatusBadge status={item.status} />
                <Text style={[styles.bookingPrice, { color: colors.primary }]}>${item.servicePrice}</Text>
              </View>
            </View>
          )}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 90 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View style={styles.emptyWrap}>
              <Feather name="calendar" size={40} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No bookings</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  authWrap: { flex: 1, alignItems: "center", paddingHorizontal: 32, gap: 12 },
  authTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 16 },
  authDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  signInBtn: { borderRadius: 12, paddingHorizontal: 32, paddingVertical: 14, marginTop: 8 },
  signInText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  header: { backgroundColor: "#BF360C", paddingHorizontal: 20, paddingBottom: 16 },
  headerTop: { marginBottom: 6 },
  shieldBadge: { flexDirection: "row", alignItems: "center", gap: 5, alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  shieldText: { fontSize: 12, fontFamily: "Inter_700Bold", color: "#E65100" },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 12, color: "#fff" },
  tabBar: { flexDirection: "row", borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: 10 },
  tabActive: { backgroundColor: "#fff" },
  tabText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  overviewContent: { padding: 20 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 24 },
  statCard: { borderRadius: 14, borderWidth: 1, padding: 14, width: "47%" },
  statIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: "center", alignItems: "center", marginBottom: 8 },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 2 },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 12 },
  businessRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 8 },
  businessLeft: { flex: 1 },
  businessName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  businessCat: { fontSize: 12, fontFamily: "Inter_400Regular" },
  businessRight: { alignItems: "flex-end" },
  businessRating: { fontSize: 14, fontFamily: "Inter_700Bold" },
  businessReviews: { fontSize: 11, fontFamily: "Inter_400Regular" },
  filterRow: { flexDirection: "row", gap: 8, paddingHorizontal: 20, paddingVertical: 12, flexWrap: "wrap" },
  filterChip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  filterText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  list: { paddingHorizontal: 20, paddingTop: 4 },
  userCard: { flexDirection: "row", alignItems: "flex-start", gap: 12, borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 10 },
  userAvatar: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  userInfo: { flex: 1 },
  userNameRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
  userName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  inactiveBadge: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 },
  inactiveText: { fontSize: 10, fontFamily: "Inter_500Medium", color: "#757575" },
  userEmail: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 6 },
  roleBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  roleLabel: { fontSize: 11, fontFamily: "Inter_700Bold" },
  businessLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 4 },
  userActions: { flexDirection: "column", gap: 6 },
  userActionBtn: { width: 30, height: 30, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  bookingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 8 },
  bookingLeft: { flex: 1, marginRight: 8 },
  bookingService: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  bookingBusiness: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 4 },
  bookingMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  bookingRight: { alignItems: "flex-end", gap: 6 },
  bookingPrice: { fontSize: 15, fontFamily: "Inter_700Bold" },
  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
});
