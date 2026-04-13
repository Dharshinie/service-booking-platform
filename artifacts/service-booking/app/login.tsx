import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const DEMO_ACCOUNTS = [
  { id: "c1", name: "Alex Johnson", email: "alex@example.com", role: "customer" as const, phone: "+1 555-0101" },
  { id: "c2", name: "Maria Garcia", email: "maria@example.com", role: "customer" as const, phone: "+1 555-0102" },
  { id: "o1", name: "Sarah Mitchell", email: "sarah@luxesalon.com", role: "owner" as const, businessName: "Luxe Salon & Spa", businessCategory: "Salon" as const },
  { id: "o2", name: "Dr. James Lee", email: "james@healthfirst.com", role: "owner" as const, businessName: "HealthFirst Clinic", businessCategory: "Clinic" as const },
];

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useApp();
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState<typeof DEMO_ACCOUNTS[0] | null>(null);

  const handleLogin = () => {
    const account = DEMO_ACCOUNTS.find(a => a.email.toLowerCase() === email.toLowerCase().trim());
    if (!account) {
      Alert.alert("Not Found", "No account found with that email. Try a demo account below.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    login(account);
    router.replace("/(tabs)");
  };

  const handleDemoLogin = (account: typeof DEMO_ACCOUNTS[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    login(account);
    router.replace("/(tabs)");
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoSection}>
          <Image source={require("@/assets/images/icon.png")} style={styles.logo} />
          <Text style={[styles.appName, { color: colors.foreground }]}>BookEasy</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>Book services you love</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Sign In</Text>
          <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
            <Feather name="mail" size={16} color={colors.mutedForeground} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Enter your email"
              placeholderTextColor={colors.mutedForeground}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.primary }]}
            onPress={handleLogin}
            activeOpacity={0.8}
          >
            <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Continue</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.demoLabel, { color: colors.mutedForeground }]}>— Demo Accounts —</Text>

        <View style={styles.demoGrid}>
          {DEMO_ACCOUNTS.map(acc => (
            <TouchableOpacity
              key={acc.id}
              style={[
                styles.demoCard,
                { backgroundColor: colors.card, borderColor: selected?.id === acc.id ? colors.primary : colors.border },
              ]}
              onPress={() => handleDemoLogin(acc)}
              activeOpacity={0.8}
            >
              <View style={[styles.roleChip, { backgroundColor: acc.role === "owner" ? "#E8F5F3" : "#EDE7F6" }]}>
                <Feather
                  name={acc.role === "owner" ? "briefcase" : "user"}
                  size={12}
                  color={acc.role === "owner" ? colors.primary : "#5E35B1"}
                />
                <Text style={[styles.roleText, { color: acc.role === "owner" ? colors.primary : "#5E35B1" }]}>
                  {acc.role === "owner" ? "Owner" : "Customer"}
                </Text>
              </View>
              <Text style={[styles.demoName, { color: colors.foreground }]}>{acc.name}</Text>
              <Text style={[styles.demoEmail, { color: colors.mutedForeground }]} numberOfLines={1}>{acc.email}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  logoSection: { alignItems: "center", marginBottom: 32 },
  logo: { width: 80, height: 80, borderRadius: 20, marginBottom: 12 },
  appName: { fontSize: 28, fontFamily: "Inter_700Bold", marginBottom: 4 },
  tagline: { fontSize: 15, fontFamily: "Inter_400Regular" },
  card: { borderRadius: 16, borderWidth: 1, padding: 20, marginBottom: 28 },
  cardTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 16 },
  inputWrap: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 14 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  btn: { borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  demoLabel: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", marginBottom: 16 },
  demoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  demoCard: { borderRadius: 12, borderWidth: 1.5, padding: 14, width: "47%" },
  roleChip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, alignSelf: "flex-start", marginBottom: 8 },
  roleText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  demoName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  demoEmail: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
