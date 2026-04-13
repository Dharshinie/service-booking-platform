import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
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
import { StarRating } from "@/components/StarRating";
import { Booking, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_IMAGES = [
  require("@/assets/images/salon.png"),
  require("@/assets/images/clinic.png"),
  require("@/assets/images/gym.png"),
  require("@/assets/images/studio.png"),
];

const TIMES = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"];

export default function BusinessDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { businesses, getServicesForBusiness, addBooking, currentUser } = useApp();

  const business = businesses.find(b => b.id === id);
  const services = getServicesForBusiness(id ?? "");

  const [bookingModal, setBookingModal] = useState(false);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [notes, setNotes] = useState("");

  if (!business) return null;

  const img = CATEGORY_IMAGES[business.imageIndex % CATEGORY_IMAGES.length];
  const service = services.find(s => s.id === selectedService);

  const handleBook = (serviceId: string) => {
    if (!currentUser) { router.push("/login"); return; }
    setSelectedService(serviceId);
    const today = new Date();
    const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 2).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    setSelectedDate(dateStr);
    setSelectedTime("10:00");
    setBookingModal(true);
  };

  const confirmBooking = () => {
    if (!currentUser || !service || !selectedDate || !selectedTime) return;
    const booking: Booking = {
      id: `bk_${Date.now()}`,
      customerId: currentUser.id,
      customerName: currentUser.name,
      businessId: business.id,
      businessName: business.name,
      serviceId: service.id,
      serviceName: service.name,
      servicePrice: service.price,
      date: selectedDate,
      time: selectedTime,
      status: "pending",
      createdAt: new Date().toISOString().split("T")[0],
      notes: notes || undefined,
    };
    addBooking(booking);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setBookingModal(false);
    setNotes("");
    Alert.alert("Booking Requested!", "Your booking is pending confirmation from the business.");
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={img} style={styles.hero} resizeMode="cover" />
        <TouchableOpacity
          style={[styles.backBtn, { top: insets.top + 10, backgroundColor: "rgba(0,0,0,0.4)" }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={20} color="#fff" />
        </TouchableOpacity>
        <View style={[styles.content, { paddingBottom: insets.bottom + 100 }]}>
          <View style={styles.header}>
            <Text style={[styles.name, { color: colors.foreground }]}>{business.name}</Text>
            <StarRating rating={business.rating} reviewCount={business.reviewCount} />
          </View>
          <View style={styles.infoRow}>
            <Feather name="map-pin" size={14} color={colors.mutedForeground} />
            <Text style={[styles.address, { color: colors.mutedForeground }]}>{business.address}</Text>
          </View>
          <Text style={[styles.desc, { color: colors.mutedForeground }]}>{business.description}</Text>

          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Services</Text>
          {services.map(s => (
            <ServiceCard
              key={s.id}
              service={s}
              onPress={() => handleBook(s.id)}
            />
          ))}
          {services.length === 0 && (
            <Text style={[styles.empty, { color: colors.mutedForeground }]}>No services available</Text>
          )}
        </View>
      </ScrollView>

      <Modal visible={bookingModal} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Book Appointment</Text>
            <TouchableOpacity onPress={() => setBookingModal(false)}>
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
            {service && (
              <View style={[styles.serviceInfo, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.serviceInfoName, { color: colors.primary }]}>{service.name}</Text>
                <Text style={[styles.serviceInfoMeta, { color: colors.secondaryForeground }]}>${service.price} · {service.duration} min</Text>
              </View>
            )}
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Date</Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
              <Feather name="calendar" size={16} color={colors.mutedForeground} />
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                value={selectedDate}
                onChangeText={setSelectedDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>

            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Time</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeScroll}>
              {TIMES.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.timeChip, { backgroundColor: selectedTime === t ? colors.primary : colors.muted, borderColor: selectedTime === t ? colors.primary : colors.border }]}
                  onPress={() => setSelectedTime(t)}
                >
                  <Text style={[styles.timeText, { color: selectedTime === t ? colors.primaryForeground : colors.foreground }]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Notes (optional)</Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted, height: 80, alignItems: "flex-start", paddingTop: 10 }]}>
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Any special requests?"
                placeholderTextColor={colors.mutedForeground}
                multiline
              />
            </View>

            <TouchableOpacity
              style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
              onPress={confirmBooking}
              activeOpacity={0.8}
            >
              <Feather name="check-circle" size={18} color={colors.primaryForeground} />
              <Text style={[styles.confirmText, { color: colors.primaryForeground }]}>
                Confirm Booking — ${service?.price}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: { width: "100%", height: 240 },
  backBtn: { position: "absolute", left: 16, borderRadius: 20, padding: 8 },
  content: { padding: 20 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  name: { fontSize: 22, fontFamily: "Inter_700Bold", flex: 1 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 8 },
  address: { fontSize: 13, fontFamily: "Inter_400Regular" },
  desc: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20, marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 12 },
  empty: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 20 },
  modal: { flex: 1 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalBody: { flex: 1, padding: 20 },
  serviceInfo: { borderRadius: 12, padding: 14, marginBottom: 20 },
  serviceInfoName: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  serviceInfoMeta: { fontSize: 14, fontFamily: "Inter_400Regular" },
  fieldLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  inputWrap: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 16 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  timeScroll: { marginBottom: 16 },
  timeChip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  timeText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  confirmBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, paddingVertical: 16, marginTop: 8 },
  confirmText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
