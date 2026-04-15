import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const ROLE_CONFIG = {
  user: { label: "User", color: "#5E35B1", bg: "#EDE7F6", icon: "user" as const },
  admin: { label: "Admin", color: "#00897B", bg: "#E8F5F3", icon: "briefcase" as const },
  super_admin: { label: "Super Admin", color: "#E65100", bg: "#FFF3E0", icon: "shield" as const },
};

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentUser, logout } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!currentUser) {
    return (
      <View style={[styles.authWrap, { backgroundColor: colors.background, paddingTop: topPad + 60 }]}>
        <Feather name="user" size={48} color={colors.border} />
        <Text style={[styles.authTitle, { color: colors.foreground }]}>Your Profile</Text>
        <Text style={[styles.authDesc, { color: colors.mutedForeground }]}>Sign in to manage your account</Text>
        <View style={styles.authBtns}>
          <TouchableOpacity style={[styles.signInBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/login")}>
            <Feather name="log-in" size={16} color={colors.primaryForeground} />
            <Text style={[styles.signInText, { color: colors.primaryForeground }]}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.signUpBtn, { borderColor: colors.primary }]} onPress={() => router.push("/signup")}>
            <Feather name="user-plus" size={16} color={colors.primary} />
            <Text style={[styles.signUpText, { color: colors.primary }]}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const rc = ROLE_CONFIG[currentUser.role];

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel" },
      {
        text: "Sign Out", style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          logout();
        }
      }
    ]);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: rc.color, paddingTop: topPad + 12 }]}>
        <Text style={[styles.headerTitle, { color: "#fff" }]}>Profile</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 90 }}>
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: rc.bg }]}>
            <Feather name={rc.icon} size={36} color={rc.color} />
          </View>
          <Text style={[styles.name, { color: colors.foreground }]}>{currentUser.name}</Text>
          <Text style={[styles.email, { color: colors.mutedForeground }]}>{currentUser.email}</Text>
          <View style={[styles.roleBadge, { backgroundColor: rc.bg }]}>
            <Feather name={rc.icon} size={12} color={rc.color} />
            <Text style={[styles.roleText, { color: rc.color }]}>{rc.label}</Text>
          </View>
          <Text style={[styles.memberSince, { color: colors.mutedForeground }]}>Member since {currentUser.createdAt}</Text>
        </View>

        {currentUser.businessName && (
          <View style={[styles.businessCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="briefcase" size={18} color={rc.color} />
            <View style={styles.businessInfo}>
              <Text style={[styles.businessName, { color: colors.foreground }]}>{currentUser.businessName}</Text>
              <Text style={[styles.businessCat, { color: colors.mutedForeground }]}>{currentUser.businessCategory}</Text>
            </View>
          </View>
        )}

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Account Details</Text>
          {currentUser.phone && (
            <View style={[styles.row, { borderBottomColor: colors.border }]}>
              <Feather name="phone" size={16} color={rc.color} />
              <Text style={[styles.rowText, { color: colors.foreground }]}>{currentUser.phone}</Text>
            </View>
          )}
          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <Feather name="mail" size={16} color={rc.color} />
            <Text style={[styles.rowText, { color: colors.foreground }]}>{currentUser.email}</Text>
          </View>
          <View style={styles.row}>
            <Feather name={rc.icon} size={16} color={rc.color} />
            <Text style={[styles.rowText, { color: colors.foreground }]}>{rc.label}</Text>
            <View style={[styles.inlineBadge, { backgroundColor: rc.bg }]}>
              <Text style={[styles.inlineBadgeText, { color: rc.color }]}>Active</Text>
            </View>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Access Level</Text>
          {currentUser.role === "user" && (
            <>
              <View style={[styles.permRow, { borderBottomColor: colors.border }]}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>Browse & search services</Text>
              </View>
              <View style={[styles.permRow, { borderBottomColor: colors.border }]}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>Book appointments</Text>
              </View>
              <View style={styles.permRow}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>Manage own bookings</Text>
              </View>
            </>
          )}
          {currentUser.role === "admin" && (
            <>
              <View style={[styles.permRow, { borderBottomColor: colors.border }]}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>Manage business bookings</Text>
              </View>
              <View style={[styles.permRow, { borderBottomColor: colors.border }]}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>Add & edit services</Text>
              </View>
              <View style={[styles.permRow, { borderBottomColor: colors.border }]}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>Create campaigns & offers</Text>
              </View>
              <View style={styles.permRow}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>View revenue & reports</Text>
              </View>
            </>
          )}
          {currentUser.role === "super_admin" && (
            <>
              <View style={[styles.permRow, { borderBottomColor: colors.border }]}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>Full platform access</Text>
              </View>
              <View style={[styles.permRow, { borderBottomColor: colors.border }]}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>Manage all users & roles</Text>
              </View>
              <View style={[styles.permRow, { borderBottomColor: colors.border }]}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>View all businesses & bookings</Text>
              </View>
              <View style={styles.permRow}>
                <Feather name="check-circle" size={14} color="#2E7D32" />
                <Text style={[styles.permText, { color: colors.foreground }]}>Platform-wide analytics</Text>
              </View>
            </>
          )}
        </View>

        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: "#FFEBEE", borderColor: "#FFCDD2" }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Feather name="log-out" size={18} color="#C62828" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  authWrap: { flex: 1, alignItems: "center", paddingHorizontal: 32, gap: 12 },
  authTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 16 },
  authDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  authBtns: { gap: 10, width: "100%" },
  signInBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, paddingVertical: 14 },
  signInText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  signUpBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, paddingVertical: 14, borderWidth: 1.5, backgroundColor: "transparent" },
  signUpText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  avatarSection: { alignItems: "center", paddingVertical: 24, gap: 8 },
  avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: "center", alignItems: "center", marginBottom: 4 },
  name: { fontSize: 20, fontFamily: "Inter_700Bold" },
  email: { fontSize: 14, fontFamily: "Inter_400Regular" },
  roleBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  roleText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  memberSince: { fontSize: 12, fontFamily: "Inter_400Regular" },
  businessCard: { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: 20, marginBottom: 16, borderRadius: 12, borderWidth: 1, padding: 16 },
  businessInfo: { flex: 1 },
  businessName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  businessCat: { fontSize: 13, fontFamily: "Inter_400Regular" },
  section: { marginHorizontal: 20, borderRadius: 12, borderWidth: 1, marginBottom: 16, overflow: "hidden" },
  sectionTitle: { fontSize: 11, fontFamily: "Inter_600SemiBold", paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8, letterSpacing: 0.5, textTransform: "uppercase" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  rowText: { fontSize: 15, fontFamily: "Inter_400Regular", flex: 1 },
  inlineBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  inlineBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  permRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  permText: { fontSize: 14, fontFamily: "Inter_400Regular", flex: 1 },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginHorizontal: 20, borderRadius: 12, borderWidth: 1, paddingVertical: 16 },
  logoutText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#C62828" },
});
