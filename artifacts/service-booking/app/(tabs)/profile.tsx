import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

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
        <TouchableOpacity style={[styles.signInBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/login")}>
          <Text style={[styles.signInText, { color: colors.primaryForeground }]}>Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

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

  const isOwner = currentUser.role === "owner";

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 12 }]}>
        <Text style={[styles.headerTitle, { color: colors.primaryForeground }]}>Profile</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}>
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
            <Feather name="user" size={36} color={colors.primary} />
          </View>
          <Text style={[styles.name, { color: colors.foreground }]}>{currentUser.name}</Text>
          <Text style={[styles.email, { color: colors.mutedForeground }]}>{currentUser.email}</Text>
          <View style={[styles.roleBadge, { backgroundColor: isOwner ? colors.secondary : "#EDE7F6" }]}>
            <Feather name={isOwner ? "briefcase" : "user"} size={12} color={isOwner ? colors.primary : "#5E35B1"} />
            <Text style={[styles.roleText, { color: isOwner ? colors.primary : "#5E35B1" }]}>
              {isOwner ? "Business Owner" : "Customer"}
            </Text>
          </View>
        </View>

        {isOwner && currentUser.businessName && (
          <View style={[styles.businessCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="briefcase" size={18} color={colors.primary} />
            <View style={styles.businessInfo}>
              <Text style={[styles.businessName, { color: colors.foreground }]}>{currentUser.businessName}</Text>
              <Text style={[styles.businessCat, { color: colors.mutedForeground }]}>{currentUser.businessCategory}</Text>
            </View>
          </View>
        )}

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Account</Text>
          {currentUser.phone && (
            <View style={[styles.row, { borderBottomColor: colors.border }]}>
              <Feather name="phone" size={16} color={colors.primary} />
              <Text style={[styles.rowText, { color: colors.foreground }]}>{currentUser.phone}</Text>
            </View>
          )}
          <View style={styles.row}>
            <Feather name="mail" size={16} color={colors.primary} />
            <Text style={[styles.rowText, { color: colors.foreground }]}>{currentUser.email}</Text>
          </View>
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
  signInBtn: { borderRadius: 12, paddingHorizontal: 32, paddingVertical: 14, marginTop: 8 },
  signInText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  avatarSection: { alignItems: "center", paddingVertical: 24, gap: 8 },
  avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: "center", alignItems: "center", marginBottom: 4 },
  name: { fontSize: 20, fontFamily: "Inter_700Bold" },
  email: { fontSize: 14, fontFamily: "Inter_400Regular" },
  roleBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  roleText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  businessCard: { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: 20, marginBottom: 16, borderRadius: 12, borderWidth: 1, padding: 16 },
  businessInfo: { flex: 1 },
  businessName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  businessCat: { fontSize: 13, fontFamily: "Inter_400Regular" },
  section: { marginHorizontal: 20, borderRadius: 12, borderWidth: 1, marginBottom: 16, overflow: "hidden" },
  sectionTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold", paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8, letterSpacing: 0.5 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  rowText: { fontSize: 15, fontFamily: "Inter_400Regular", flex: 1 },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginHorizontal: 20, borderRadius: 12, borderWidth: 1, paddingVertical: 16 },
  logoutText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#C62828" },
});
