import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BusinessCard } from "@/components/BusinessCard";
import { CategoryBadge } from "@/components/CategoryBadge";
import { ServiceCategory, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_IMAGES = [
  require("@/assets/images/salon.png"),
  require("@/assets/images/clinic.png"),
  require("@/assets/images/gym.png"),
  require("@/assets/images/studio.png"),
];

const CATEGORIES: ServiceCategory[] = ["Salon", "Clinic", "Gym", "Studio"];
const CATEGORY_ICONS: Record<ServiceCategory, React.ComponentProps<typeof Feather>["name"]> = {
  Salon: "scissors",
  Clinic: "activity",
  Gym: "zap",
  Studio: "camera",
};

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentUser, businesses } = useApp();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const topRated = [...businesses].sort((a, b) => b.rating - a.rating).slice(0, 3);

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 90 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.hero, { backgroundColor: colors.primary, paddingTop: topPad + 16 }]}>
        <View style={styles.heroTop}>
          <View>
            <Text style={[styles.greeting, { color: "rgba(255,255,255,0.8)" }]}>
              {currentUser ? `Welcome back,` : "Welcome to"}
            </Text>
            <Text style={[styles.heroTitle, { color: colors.primaryForeground }]}>
              {currentUser ? currentUser.name.split(" ")[0] : "BookEasy"}
            </Text>
          </View>
          <Image source={require("@/assets/images/icon.png")} style={styles.heroIcon} />
        </View>
        <TouchableOpacity
          style={[styles.searchBar, { backgroundColor: "rgba(255,255,255,0.15)" }]}
          onPress={() => router.push("/(tabs)/explore")}
          activeOpacity={0.8}
        >
          <Feather name="search" size={16} color="rgba(255,255,255,0.8)" />
          <Text style={styles.searchText}>Search businesses & services...</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Browse Categories</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((cat, i) => (
            <TouchableOpacity
              key={cat}
              style={[styles.catCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push("/(tabs)/explore")}
              activeOpacity={0.8}
            >
              <Image source={CATEGORY_IMAGES[i]} style={styles.catImage} resizeMode="cover" />
              <View style={styles.catOverlay}>
                <Feather name={CATEGORY_ICONS[cat]} size={20} color="#fff" />
                <Text style={styles.catLabel}>{cat}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.section, styles.sectionAlt]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Top Rated</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/explore")}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
          </TouchableOpacity>
        </View>
        {topRated.map(b => (
          <BusinessCard
            key={b.id}
            business={b}
            onPress={() => router.push(`/business/${b.id}`)}
          />
        ))}
      </View>

      {!currentUser && (
        <View style={[styles.ctaCard, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.ctaTitle, { color: colors.primary }]}>Start Booking Today</Text>
          <Text style={[styles.ctaDesc, { color: colors.secondaryForeground }]}>Sign in to book appointments and manage your schedule</Text>
          <TouchableOpacity style={[styles.ctaBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/login")}>
            <Text style={[styles.ctaBtnText, { color: colors.primaryForeground }]}>Get Started</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: { paddingHorizontal: 20, paddingBottom: 24 },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  greeting: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 2 },
  heroTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  heroIcon: { width: 48, height: 48, borderRadius: 12 },
  searchBar: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13 },
  searchText: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)", flex: 1 },
  section: { paddingHorizontal: 20, paddingTop: 24 },
  sectionAlt: { paddingTop: 16 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 14 },
  seeAll: { fontSize: 14, fontFamily: "Inter_500Medium" },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catCard: { width: "48%", borderRadius: 12, borderWidth: 1, overflow: "hidden" },
  catImage: { width: "100%", height: 90 },
  catOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "rgba(0,0,0,0.45)", flexDirection: "row", alignItems: "center", gap: 6, padding: 10 },
  catLabel: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  ctaCard: { marginHorizontal: 20, marginTop: 20, borderRadius: 16, padding: 20, gap: 8 },
  ctaTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  ctaDesc: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  ctaBtn: { borderRadius: 12, paddingVertical: 12, alignItems: "center", marginTop: 4 },
  ctaBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
