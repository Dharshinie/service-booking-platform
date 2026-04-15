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
import { ServiceCategory, UserRole, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const ROLES: Array<{ value: UserRole; label: string; desc: string; icon: React.ComponentProps<typeof Feather>["name"]; color: string; bg: string }> = [
  { value: "user", label: "User", desc: "Browse & book services", icon: "user", color: "#5E35B1", bg: "#EDE7F6" },
  { value: "admin", label: "Admin", desc: "Manage your business", icon: "briefcase", color: "#00897B", bg: "#E8F5F3" },
  { value: "super_admin", label: "Super Admin", desc: "Full platform access", icon: "shield", color: "#E65100", bg: "#FFF3E0" },
];

const CATEGORIES: ServiceCategory[] = ["Salon", "Clinic", "Gym", "Studio"];

export default function SignupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signup } = useApp();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedRole, setSelectedRole] = useState<UserRole>("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [businessCategory, setBusinessCategory] = useState<ServiceCategory>("Salon");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const roleConfig = ROLES.find(r => r.value === selectedRole)!;

  const validateStep1 = () => {
    if (!name.trim()) return "Please enter your full name.";
    if (!email.trim() || !email.includes("@")) return "Please enter a valid email.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    if (password !== confirmPassword) return "Passwords don't match.";
    return null;
  };

  const handleNext = () => {
    const err = validateStep1();
    if (err) { setError(err); return; }
    if (selectedRole === "admin") { setStep(2); setError(""); }
    else handleSubmit();
  };

  const handleSubmit = (fromStep2 = false) => {
    if (fromStep2 && selectedRole === "admin" && !businessName.trim()) {
      setError("Please enter your business name.");
      return;
    }
    setLoading(true);
    setError("");
    const result = signup({
      name, email, password, phone: phone || undefined, role: selectedRole,
      businessName: selectedRole === "admin" ? businessName : undefined,
      businessCategory: selectedRole === "admin" ? businessCategory : undefined,
    });
    setLoading(false);
    if (!result.success) { setError(result.error ?? "Signup failed."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/(tabs)");
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 16, paddingBottom: bottomPad + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => step === 2 ? setStep(1) : router.back()}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>

        <View style={styles.logoRow}>
          <Image source={require("@/assets/images/icon.png")} style={styles.logo} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>Create Account</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {step === 1 ? "Join BookEasy today" : "Tell us about your business"}
        </Text>

        <View style={styles.stepIndicator}>
          {[1, 2].map(s => (
            <View key={s} style={[styles.stepDot, { backgroundColor: s <= step ? colors.primary : colors.border, width: s === step ? 24 : 8 }]} />
          ))}
        </View>

        {step === 1 ? (
          <>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Choose your role</Text>
            <View style={styles.roleGrid}>
              {ROLES.map(r => (
                <TouchableOpacity
                  key={r.value}
                  style={[
                    styles.roleCard,
                    { backgroundColor: selectedRole === r.value ? r.bg : colors.card, borderColor: selectedRole === r.value ? r.color : colors.border, borderWidth: selectedRole === r.value ? 2 : 1 },
                  ]}
                  onPress={() => { setSelectedRole(r.value); setError(""); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  activeOpacity={0.8}
                >
                  <View style={[styles.roleIconWrap, { backgroundColor: r.bg }]}>
                    <Feather name={r.icon} size={20} color={r.color} />
                  </View>
                  <Text style={[styles.roleLabel, { color: selectedRole === r.value ? r.color : colors.foreground }]}>{r.label}</Text>
                  <Text style={[styles.roleDesc, { color: colors.mutedForeground }]}>{r.desc}</Text>
                  {selectedRole === r.value && (
                    <View style={[styles.checkmark, { backgroundColor: r.color }]}>
                      <Feather name="check" size={10} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {error ? (
                <View style={[styles.errorBox, { backgroundColor: "#FFEBEE", borderColor: "#FFCDD2" }]}>
                  <Feather name="alert-circle" size={14} color="#C62828" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <Text style={[styles.label, { color: colors.foreground }]}>Full Name</Text>
              <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
                <Feather name="user" size={16} color={colors.mutedForeground} />
                <TextInput style={[styles.input, { color: colors.foreground }]} placeholder="John Smith" placeholderTextColor={colors.mutedForeground} value={name} onChangeText={t => { setName(t); setError(""); }} autoCapitalize="words" />
              </View>

              <Text style={[styles.label, { color: colors.foreground }]}>Email Address</Text>
              <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
                <Feather name="mail" size={16} color={colors.mutedForeground} />
                <TextInput style={[styles.input, { color: colors.foreground }]} placeholder="you@example.com" placeholderTextColor={colors.mutedForeground} value={email} onChangeText={t => { setEmail(t); setError(""); }} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
              </View>

              <Text style={[styles.label, { color: colors.foreground }]}>Phone (optional)</Text>
              <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
                <Feather name="phone" size={16} color={colors.mutedForeground} />
                <TextInput style={[styles.input, { color: colors.foreground }]} placeholder="+1 555-0100" placeholderTextColor={colors.mutedForeground} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
              </View>

              <Text style={[styles.label, { color: colors.foreground }]}>Password</Text>
              <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
                <Feather name="lock" size={16} color={colors.mutedForeground} />
                <TextInput style={[styles.input, { color: colors.foreground }]} placeholder="Min. 6 characters" placeholderTextColor={colors.mutedForeground} value={password} onChangeText={t => { setPassword(t); setError(""); }} secureTextEntry={!showPassword} autoCapitalize="none" />
                <TouchableOpacity onPress={() => setShowPassword(p => !p)}>
                  <Feather name={showPassword ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.label, { color: colors.foreground }]}>Confirm Password</Text>
              <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
                <Feather name="lock" size={16} color={colors.mutedForeground} />
                <TextInput style={[styles.input, { color: colors.foreground }]} placeholder="Repeat password" placeholderTextColor={colors.mutedForeground} value={confirmPassword} onChangeText={t => { setConfirmPassword(t); setError(""); }} secureTextEntry={!showConfirm} autoCapitalize="none" />
                <TouchableOpacity onPress={() => setShowConfirm(p => !p)}>
                  <Feather name={showConfirm ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: loading ? colors.secondary : roleConfig.color }]}
                onPress={handleNext}
                activeOpacity={0.8}
                disabled={loading}
              >
                <Text style={[styles.btnText, { color: "#fff" }]}>
                  {selectedRole === "admin" ? "Next — Business Info" : loading ? "Creating Account..." : "Create Account"}
                </Text>
                <Feather name={selectedRole === "admin" ? "arrow-right" : "check"} size={17} color="#fff" />
              </TouchableOpacity>

              <View style={styles.loginRow}>
                <Text style={[styles.loginLabel, { color: colors.mutedForeground }]}>Already have an account?</Text>
                <TouchableOpacity onPress={() => router.push("/login")}>
                  <Text style={[styles.loginLink, { color: colors.primary }]}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        ) : (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.adminHint, { backgroundColor: colors.secondary }]}>
              <Feather name="briefcase" size={16} color={colors.primary} />
              <Text style={[styles.adminHintText, { color: colors.primary }]}>Setting up your Admin account</Text>
            </View>

            {error ? (
              <View style={[styles.errorBox, { backgroundColor: "#FFEBEE", borderColor: "#FFCDD2" }]}>
                <Feather name="alert-circle" size={14} color="#C62828" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Text style={[styles.label, { color: colors.foreground }]}>Business Name</Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
              <Feather name="home" size={16} color={colors.mutedForeground} />
              <TextInput style={[styles.input, { color: colors.foreground }]} placeholder="My Awesome Business" placeholderTextColor={colors.mutedForeground} value={businessName} onChangeText={t => { setBusinessName(t); setError(""); }} autoCapitalize="words" />
            </View>

            <Text style={[styles.label, { color: colors.foreground }]}>Business Category</Text>
            <View style={styles.catGrid}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catChip, { backgroundColor: businessCategory === cat ? colors.primary : colors.muted, borderColor: businessCategory === cat ? colors.primary : colors.border }]}
                  onPress={() => setBusinessCategory(cat)}
                >
                  <Text style={[styles.catChipText, { color: businessCategory === cat ? colors.primaryForeground : colors.foreground }]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.btn, { backgroundColor: loading ? colors.secondary : colors.primary, marginTop: 8 }]}
              onPress={() => handleSubmit(true)}
              activeOpacity={0.8}
              disabled={loading}
            >
              <Feather name="check" size={17} color="#fff" />
              <Text style={[styles.btnText, { color: "#fff" }]}>{loading ? "Creating Account..." : "Create Admin Account"}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  backBtn: { width: 36, height: 36, justifyContent: "center", marginBottom: 16 },
  logoRow: { alignItems: "center", marginBottom: 16 },
  logo: { width: 56, height: 56, borderRadius: 14 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 4, textAlign: "center" },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", marginBottom: 16 },
  stepIndicator: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 20 },
  stepDot: { height: 8, borderRadius: 4 },
  sectionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  roleGrid: { flexDirection: "row", gap: 8, marginBottom: 16, flexWrap: "wrap" },
  roleCard: { borderRadius: 14, padding: 14, width: "31%", alignItems: "center", position: "relative" },
  roleIconWrap: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center", marginBottom: 8 },
  roleLabel: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 2, textAlign: "center" },
  roleDesc: { fontSize: 10, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 14 },
  checkmark: { position: "absolute", top: 8, right: 8, width: 18, height: 18, borderRadius: 9, justifyContent: "center", alignItems: "center" },
  card: { borderRadius: 18, borderWidth: 1, padding: 20 },
  adminHint: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, padding: 12, marginBottom: 16 },
  adminHintText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 14 },
  errorText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#C62828", flex: 1 },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  inputWrap: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, marginBottom: 16 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  catChip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  catChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 13, paddingVertical: 15, marginTop: 4 },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  loginRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, marginTop: 16 },
  loginLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  loginLink: { fontSize: 14, fontFamily: "Inter_700Bold" },
});
