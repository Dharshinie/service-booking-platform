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
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ServiceCard } from "@/components/ServiceCard";
import { Service, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface ServiceForm {
  name: string;
  description: string;
  price: string;
  duration: string;
}

const EMPTY_FORM: ServiceForm = { name: "", description: "", price: "", duration: "" };

export default function OwnerServicesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentUser, businesses, getServicesForBusiness, addService, updateService, deleteService } = useApp();
  const [modal, setModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [form, setForm] = useState<ServiceForm>(EMPTY_FORM);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!currentUser || currentUser.role !== "owner") {
    return (
      <View style={[styles.authWrap, { backgroundColor: colors.background, paddingTop: topPad + 60 }]}>
        <Feather name="briefcase" size={48} color={colors.border} />
        <Text style={[styles.authTitle, { color: colors.foreground }]}>Service Management</Text>
        <Text style={[styles.authDesc, { color: colors.mutedForeground }]}>Sign in as a business owner</Text>
        <TouchableOpacity style={[styles.signInBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/login")}>
          <Text style={[styles.signInText, { color: colors.primaryForeground }]}>Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const myBusiness = businesses.find(b => b.ownerId === currentUser.id);
  if (!myBusiness) return null;
  const services = getServicesForBusiness(myBusiness.id);

  const openAdd = () => {
    setEditingService(null);
    setForm(EMPTY_FORM);
    setModal(true);
  };

  const openEdit = (service: Service) => {
    setEditingService(service);
    setForm({ name: service.name, description: service.description, price: String(service.price), duration: String(service.duration) });
    setModal(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.price || !form.duration) {
      Alert.alert("Missing Fields", "Please fill in all required fields.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (editingService) {
      updateService({ ...editingService, name: form.name.trim(), description: form.description.trim(), price: parseFloat(form.price), duration: parseInt(form.duration) });
    } else {
      addService({ id: `s_${Date.now()}`, businessId: myBusiness.id, name: form.name.trim(), description: form.description.trim(), price: parseFloat(form.price), duration: parseInt(form.duration), category: myBusiness.category });
    }
    setModal(false);
  };

  const handleDelete = (serviceId: string, name: string) => {
    Alert.alert("Delete Service", `Remove "${name}" from your services?`, [
      { text: "Cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          deleteService(serviceId);
        }
      }
    ]);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 12 }]}>
        <Text style={[styles.headerTitle, { color: colors.primaryForeground }]}>My Services</Text>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]} onPress={openAdd}>
          <Feather name="plus" size={18} color={colors.primaryForeground} />
          <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>Add Service</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={services}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ServiceCard
            service={item}
            isOwner
            onEdit={() => openEdit(item)}
            onDelete={() => handleDelete(item.id, item.name)}
          />
        )}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyWrap}>
            <Feather name="package" size={40} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No services yet</Text>
            <TouchableOpacity style={[styles.addFirstBtn, { backgroundColor: colors.primary }]} onPress={openAdd}>
              <Text style={[styles.addFirstText, { color: colors.primaryForeground }]}>Add First Service</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal visible={modal} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{editingService ? "Edit Service" : "Add Service"}</Text>
            <TouchableOpacity onPress={() => setModal(false)}>
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
            <Text style={[styles.label, { color: colors.foreground }]}>Service Name *</Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                value={form.name}
                onChangeText={t => setForm(p => ({ ...p, name: t }))}
                placeholder="e.g. Haircut & Style"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>

            <Text style={[styles.label, { color: colors.foreground }]}>Description</Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted, height: 80, alignItems: "flex-start", paddingTop: 10 }]}>
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                value={form.description}
                onChangeText={t => setForm(p => ({ ...p, description: t }))}
                placeholder="Describe the service..."
                placeholderTextColor={colors.mutedForeground}
                multiline
              />
            </View>

            <View style={styles.row2}>
              <View style={styles.half}>
                <Text style={[styles.label, { color: colors.foreground }]}>Price ($) *</Text>
                <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
                  <Feather name="dollar-sign" size={16} color={colors.mutedForeground} />
                  <TextInput
                    style={[styles.input, { color: colors.foreground }]}
                    value={form.price}
                    onChangeText={t => setForm(p => ({ ...p, price: t }))}
                    placeholder="0.00"
                    placeholderTextColor={colors.mutedForeground}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
              <View style={styles.half}>
                <Text style={[styles.label, { color: colors.foreground }]}>Duration (min) *</Text>
                <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
                  <Feather name="clock" size={16} color={colors.mutedForeground} />
                  <TextInput
                    style={[styles.input, { color: colors.foreground }]}
                    value={form.duration}
                    onChangeText={t => setForm(p => ({ ...p, duration: t }))}
                    placeholder="60"
                    placeholderTextColor={colors.mutedForeground}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            </View>

            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave} activeOpacity={0.8}>
              <Feather name={editingService ? "save" : "plus"} size={18} color={colors.primaryForeground} />
              <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>{editingService ? "Save Changes" : "Add Service"}</Text>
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
  authDesc: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  signInBtn: { borderRadius: 12, paddingHorizontal: 32, paddingVertical: 14, marginTop: 8 },
  signInText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  header: { paddingHorizontal: 20, paddingBottom: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  addBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  list: { paddingHorizontal: 20, paddingTop: 16 },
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
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, paddingVertical: 16, marginTop: 8 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
