import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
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

const DEMO_HINTS = [
  { label: "User", email: "alex@example.com", password: "password123", color: "#5E35B1", bg: "#EDE7F6" },
  { label: "Admin", email: "sarah@luxesalon.com", password: "password123", color: "#00897B", bg: "#E8F5F3" },
  { label: "Super Admin", email: "superadmin@bookeasy.com", password: "super123", color: "#E65100", bg: "#FFF3E0" },
];

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleLogin = () => {
    setError("");
    if (!email.trim()) { setError("Please enter your email."); return; }
    if (!password) { setError("Please enter your password."); return; }
    setLoading(true);
    const result = login(email, password);
    setLoading(false);
    if (!result.success) { setError(result.error ?? "Login failed."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/(tabs)");
  };

  const fillDemo = (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
    setError("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 24, paddingBottom: bottomPad + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)")}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>

        <View style={styles.logoRow}>
          <Image source={require("@/assets/images/icon.png")} style={styles.logo} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>Welcome back</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Sign in to your BookEasy account</Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {error ? (
            <View style={[styles.errorBox, { backgroundColor: "#FFEBEE", borderColor: "#FFCDD2" }]}>
              <Feather name="alert-circle" size={14} color="#C62828" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Text style={[styles.label, { color: colors.foreground }]}>Email Address</Text>
          <View style={[styles.inputWrap, { borderColor: error && !email ? "#E53935" : colors.border, backgroundColor: colors.muted }]}>
            <Feather name="mail" size={16} color={colors.mutedForeground} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="you@example.com"
              placeholderTextColor={colors.mutedForeground}
              value={email}
              onChangeText={t => { setEmail(t); setError(""); }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <Text style={[styles.label, { color: colors.foreground }]}>Password</Text>
          <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
            <Feather name="lock" size={16} color={colors.mutedForeground} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Enter your password"
              placeholderTextColor={colors.mutedForeground}
              value={password}
              onChangeText={t => { setPassword(t); setError(""); }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => setShowPassword(p => !p)}>
              <Feather name={showPassword ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: loading ? colors.secondary : colors.primary }]}
            onPress={handleLogin}
            activeOpacity={0.8}
            disabled={loading}
          >
            {loading ? (
              <Text style={[styles.btnText, { color: colors.secondaryForeground }]}>Signing in...</Text>
            ) : (
              <>
                <Feather name="log-in" size={17} color={colors.primaryForeground} />
                <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Sign In</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.signupRow}>
            <Text style={[styles.signupLabel, { color: colors.mutedForeground }]}>Don't have an account?</Text>
            <TouchableOpacity onPress={() => router.push("/signup")}>
              <Text style={[styles.signupLink, { color: colors.primary }]}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={[styles.demoTitle, { color: colors.mutedForeground }]}>Try a demo account</Text>
        <View style={styles.demoRow}>
          {DEMO_HINTS.map(d => (
            <TouchableOpacity
              key={d.label}
              style={[styles.demoChip, { backgroundColor: d.bg, borderColor: d.color }]}
              onPress={() => fillDemo(d.email, d.password)}
              activeOpacity={0.8}
            >
              <Text style={[styles.demoChipRole, { color: d.color }]}>{d.label}</Text>
              <Text style={[styles.demoChipEmail, { color: d.color }]} numberOfLines={1}>{d.email}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  backBtn: { width: 36, height: 36, justifyContent: "center", marginBottom: 24 },
  logoRow: { alignItems: "center", marginBottom: 20 },
  logo: { width: 64, height: 64, borderRadius: 16 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 6, textAlign: "center" },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", marginBottom: 28 },
  card: { borderRadius: 18, borderWidth: 1, padding: 20, marginBottom: 28 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 14 },
  errorText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#C62828", flex: 1 },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  inputWrap: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, marginBottom: 16 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 13, paddingVertical: 15, marginTop: 4 },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  signupRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, marginTop: 16 },
  signupLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  signupLink: { fontSize: 14, fontFamily: "Inter_700Bold" },
  demoTitle: { fontSize: 12, fontFamily: "Inter_500Medium", textAlign: "center", marginBottom: 12, letterSpacing: 0.3 },
  demoRow: { gap: 8 },
  demoChip: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12 },
  demoChipRole: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 2 },
  demoChipEmail: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
