import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Campaign, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface CampaignForm {
  title: string;
  description: string;
  discountPercent: string;
  couponCode: string;
  validUntil: string;
  isActive: boolean;
}

const EMPTY_FORM: CampaignForm = { title: "", description: "", discountPercent: "", couponCode: "", validUntil: "", isActive: true };

export default function OwnerCampaignsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentUser, businesses, campaigns, addCampaign, updateCampaign, deleteCampaign } = useApp();
  const [modal, setModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [form, setForm] = useState<CampaignForm>(EMPTY_FORM);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <View style={[styles.authWrap, { backgroundColor: colors.background, paddingTop: topPad + 60 }]}>
        <Feather name="tag" size={48} color={colors.border} />
        <Text style={[styles.authTitle, { color: colors.foreground }]}>Campaigns</Text>
        <TouchableOpacity style={[styles.signInBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/login")}>
          <Text style={[styles.signInText, { color: colors.primaryForeground }]}>Sign In as Owner</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const myBusiness = businesses.find(b => b.ownerId === currentUser.id);
  if (!myBusiness) return null;
  const myCampaigns = campaigns.filter(c => c.businessId === myBusiness.id);

  const openAdd = () => {
    setEditingCampaign(null);
    const next = new Date();
    next.setMonth(next.getMonth() + 1);
    const dateStr = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
    setForm({ ...EMPTY_FORM, validUntil: dateStr });
    setModal(true);
  };

  const openEdit = (c: Campaign) => {
    setEditingCampaign(c);
    setForm({ title: c.title, description: c.description, discountPercent: String(c.discountPercent), couponCode: c.couponCode, validUntil: c.validUntil, isActive: c.isActive });
    setModal(true);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.discountPercent || !form.couponCode.trim() || !form.validUntil) {
      Alert.alert("Missing Fields", "Please fill in all required fields.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (editingCampaign) {
      updateCampaign({ ...editingCampaign, title: form.title.trim(), description: form.description.trim(), discountPercent: parseInt(form.discountPercent), couponCode: form.couponCode.trim().toUpperCase(), validUntil: form.validUntil, isActive: form.isActive });
    } else {
      addCampaign({ id: `cm_${Date.now()}`, businessId: myBusiness.id, title: form.title.trim(), description: form.description.trim(), discountPercent: parseInt(form.discountPercent), couponCode: form.couponCode.trim().toUpperCase(), validUntil: form.validUntil, isActive: form.isActive });
    }
    setModal(false);
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert("Delete Campaign", `Remove "${title}"?`, [
      { text: "Cancel" },
      { text: "Delete", style: "destructive", onPress: () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); deleteCampaign(id); } }
    ]);
  };

  const toggleActive = (campaign: Campaign) => {
    updateCampaign({ ...campaign, isActive: !campaign.isActive });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 12 }]}>
        <Text style={[styles.headerTitle, { color: colors.primaryForeground }]}>Campaigns</Text>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]} onPress={openAdd}>
          <Feather name="plus" size={18} color={colors.primaryForeground} />
          <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>New Campaign</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={myCampaigns}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: item.isActive ? colors.primary : colors.border, borderWidth: item.isActive ? 1.5 : 1 }]}>
            <View style={styles.cardTop}>
              <View style={styles.cardLeft}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>{item.title}</Text>
                <Text style={[styles.cardDesc, { color: colors.mutedForeground }]} numberOfLines={2}>{item.description}</Text>
              </View>
              <Switch
                value={item.isActive}
                onValueChange={() => toggleActive(item)}
                trackColor={{ false: colors.muted, true: colors.secondary }}
                thumbColor={item.isActive ? colors.primary : colors.mutedForeground}
              />
            </View>
            <View style={styles.cardMeta}>
              <View style={[styles.discountBadge, { backgroundColor: colors.secondary }]}>
                <Feather name="percent" size={12} color={colors.primary} />
                <Text style={[styles.discountText, { color: colors.primary }]}>{item.discountPercent}% off</Text>
              </View>
              <View style={[styles.couponBadge, { backgroundColor: "#FFF8E1" }]}>
                <Feather name="tag" size={12} color="#F57F17" />
                <Text style={[styles.couponText, { color: "#F57F17" }]}>{item.couponCode}</Text>
              </View>
              <View style={styles.validWrap}>
                <Feather name="calendar" size={12} color={colors.mutedForeground} />
                <Text style={[styles.validText, { color: colors.mutedForeground }]}>Until {item.validUntil}</Text>
              </View>
            </View>
            <View style={styles.cardActions}>
              <TouchableOpacity style={[styles.editBtn, { backgroundColor: colors.muted }]} onPress={() => openEdit(item)}>
                <Feather name="edit-2" size={14} color={colors.primary} />
                <Text style={[styles.editBtnText, { color: colors.primary }]}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.editBtn, { backgroundColor: "#FFEBEE" }]} onPress={() => handleDelete(item.id, item.title)}>
                <Feather name="trash-2" size={14} color="#C62828" />
                <Text style={[styles.editBtnText, { color: "#C62828" }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyWrap}>
            <Feather name="tag" size={40} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No campaigns yet</Text>
            <TouchableOpacity style={[styles.addFirstBtn, { backgroundColor: colors.primary }]} onPress={openAdd}>
              <Text style={[styles.addFirstText, { color: colors.primaryForeground }]}>Create First Campaign</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal visible={modal} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{editingCampaign ? "Edit Campaign" : "New Campaign"}</Text>
            <TouchableOpacity onPress={() => setModal(false)}>
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
            <Text style={[styles.label, { color: colors.foreground }]}>Campaign Title *</Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
              <TextInput style={[styles.input, { color: colors.foreground }]} value={form.title} onChangeText={t => setForm(p => ({ ...p, title: t }))} placeholder="e.g. Spring Sale" placeholderTextColor={colors.mutedForeground} />
            </View>

            <Text style={[styles.label, { color: colors.foreground }]}>Description</Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted, height: 72, alignItems: "flex-start", paddingTop: 10 }]}>
              <TextInput style={[styles.input, { color: colors.foreground }]} value={form.description} onChangeText={t => setForm(p => ({ ...p, description: t }))} placeholder="What's the offer?" placeholderTextColor={colors.mutedForeground} multiline />
            </View>

            <View style={styles.row2}>
              <View style={styles.half}>
                <Text style={[styles.label, { color: colors.foreground }]}>Discount (%) *</Text>
                <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
                  <Feather name="percent" size={16} color={colors.mutedForeground} />
                  <TextInput style={[styles.input, { color: colors.foreground }]} value={form.discountPercent} onChangeText={t => setForm(p => ({ ...p, discountPercent: t }))} placeholder="20" placeholderTextColor={colors.mutedForeground} keyboardType="number-pad" />
                </View>
              </View>
              <View style={styles.half}>
                <Text style={[styles.label, { color: colors.foreground }]}>Coupon Code *</Text>
                <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
                  <Feather name="tag" size={16} color={colors.mutedForeground} />
                  <TextInput style={[styles.input, { color: colors.foreground }]} value={form.couponCode} onChangeText={t => setForm(p => ({ ...p, couponCode: t.toUpperCase() }))} placeholder="SAVE20" placeholderTextColor={colors.mutedForeground} autoCapitalize="characters" />
                </View>
              </View>
            </View>

            <Text style={[styles.label, { color: colors.foreground }]}>Valid Until *</Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
              <Feather name="calendar" size={16} color={colors.mutedForeground} />
              <TextInput style={[styles.input, { color: colors.foreground }]} value={form.validUntil} onChangeText={t => setForm(p => ({ ...p, validUntil: t }))} placeholder="YYYY-MM-DD" placeholderTextColor={colors.mutedForeground} />
            </View>

            <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View>
                <Text style={[styles.toggleLabel, { color: colors.foreground }]}>Active</Text>
                <Text style={[styles.toggleDesc, { color: colors.mutedForeground }]}>Customers can use this campaign</Text>
              </View>
              <Switch value={form.isActive} onValueChange={v => setForm(p => ({ ...p, isActive: v }))} trackColor={{ false: colors.muted, true: colors.secondary }} thumbColor={form.isActive ? colors.primary : colors.mutedForeground} />
            </View>

            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave} activeOpacity={0.8}>
              <Feather name={editingCampaign ? "save" : "plus"} size={18} color={colors.primaryForeground} />
              <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>{editingCampaign ? "Save Changes" : "Create Campaign"}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  authWrap: { flex: 1, alignItems: "center", paddingHorizontal: 32, gap: 12 },
  authTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 16 },
  signInBtn: { borderRadius: 12, paddingHorizontal: 32, paddingVertical: 14, marginTop: 8 },
  signInText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  header: { paddingHorizontal: 20, paddingBottom: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  addBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  list: { paddingHorizontal: 20, paddingTop: 16 },
  card: { borderRadius: 14, padding: 16, marginBottom: 12 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 },
  cardLeft: { flex: 1, marginRight: 12 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 4 },
  cardDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  cardMeta: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  discountBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  discountText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  couponBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  couponText: { fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  validWrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  validText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  cardActions: { flexDirection: "row", gap: 10 },
  editBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  editBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  addFirstBtn: { borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  addFirstText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  modal: { flex: 1 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalBody: { flex: 1, padding: 20 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  inputWrap: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 16 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  row2: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  toggleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderRadius: 12, padding: 16, marginBottom: 16 },
  toggleLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  toggleDesc: { fontSize: 13, fontFamily: "Inter_400Regular" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, paddingVertical: 16, marginTop: 8 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
