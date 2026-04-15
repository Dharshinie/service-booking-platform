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
import { StatusBadge } from "@/components/StatusBadge";
import { Business, ServiceCategory, UserRole, VerificationStatus, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const TABS = ["Overview", "Shops", "Verify", "Issues", "Users", "Bookings"] as const;
type Tab = typeof TABS[number];

const ROLE_CONFIG: Record<UserRole, { label: string; color: string; bg: string }> = {
  user: { label: "User", color: "#5E35B1", bg: "#EDE7F6" },
  admin: { label: "Admin", color: "#00897B", bg: "#E8F5F3" },
  super_admin: { label: "Super Admin", color: "#E65100", bg: "#FFF3E0" },
};

const VERIFY_STATUS: Record<VerificationStatus, { label: string; color: string; bg: string; icon: React.ComponentProps<typeof Feather>["name"] }> = {
  pending: { label: "Pending", color: "#F57F17", bg: "#FFF8E1", icon: "clock" },
  approved: { label: "Approved", color: "#2E7D32", bg: "#E8F5E9", icon: "check-circle" },
  rejected: { label: "Rejected", color: "#C62828", bg: "#FFEBEE", icon: "x-circle" },
};

const CATEGORIES: ServiceCategory[] = ["Salon", "Clinic", "Gym", "Studio"];
const CAT_COLORS: Record<ServiceCategory, { color: string; bg: string }> = {
  Salon: { color: "#AD1457", bg: "#FCE4EC" },
  Clinic: { color: "#1565C0", bg: "#E3F2FD" },
  Gym: { color: "#2E7D32", bg: "#E8F5E9" },
  Studio: { color: "#6A1B9A", bg: "#F3E5F5" },
};

export default function SuperAdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    currentUser, users, businesses, bookings, complaints,
    changeUserRole, deactivateUser, activateUser,
    approveBusiness, rejectBusiness, removeBusiness, addBusinessByAdmin,
    resolveComplaint, dismissComplaint,
  } = useApp();

  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [shopFilter, setShopFilter] = useState<VerificationStatus | "all">("all");
  const [complaintFilter, setComplaintFilter] = useState<"open" | "resolved" | "dismissed" | "all">("open");
  const [showAddShop, setShowAddShop] = useState(false);

  const [newShop, setNewShop] = useState({ name: "", description: "", address: "", category: "Salon" as ServiceCategory, ownerId: "" });

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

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
  const pendingBookings = bookings.filter(b => b.status === "pending").length;
  const activeUsers = users.filter(u => u.isActive).length;
  const approvedShops = businesses.filter(b => b.verificationStatus === "approved").length;
  const pendingShops = businesses.filter(b => b.verificationStatus === "pending").length;
  const openComplaints = complaints.filter(c => c.status === "open").length;

  const filteredUsers = roleFilter === "all" ? users : users.filter(u => u.role === roleFilter);
  const filteredShops = shopFilter === "all" ? businesses : businesses.filter(b => b.verificationStatus === shopFilter);
  const filteredComplaints = complaintFilter === "all" ? complaints : complaints.filter(c => c.status === complaintFilter);
  const pendingVerifications = businesses.filter(b => b.verificationStatus === "pending");

  const handleRoleChange = (userId: string, currentRole: UserRole) => {
    const roles: UserRole[] = ["user", "admin", "super_admin"];
    Alert.alert("Change Role", "Select new role:", [
      ...roles.filter(r => r !== currentRole).map(r => ({
        text: ROLE_CONFIG[r].label,
        onPress: () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); changeUserRole(userId, r); }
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
          text: isActive ? "Deactivate" : "Activate", style: isActive ? "destructive" : "default",
          onPress: () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); isActive ? deactivateUser(userId) : activateUser(userId); }
        }
      ]
    );
  };

  const handleApprove = (biz: Business) => {
    Alert.alert("Approve Business", `Approve "${biz.name}" and make it live on the platform?`, [
      { text: "Cancel" },
      {
        text: "Approve", onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          approveBusiness(biz.id);
        }
      }
    ]);
  };

  const handleReject = (biz: Business) => {
    Alert.alert("Reject Business", `Reject "${biz.name}"? They will be notified.`, [
      { text: "Cancel" },
      {
        text: "Reject", style: "destructive", onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          rejectBusiness(biz.id);
        }
      }
    ]);
  };

  const handleRemoveBusiness = (biz: Business) => {
    Alert.alert("Remove Business", `Permanently remove "${biz.name}" from the platform?`, [
      { text: "Cancel" },
      {
        text: "Remove", style: "destructive", onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          removeBusiness(biz.id);
        }
      }
    ]);
  };

  const handleAddShop = () => {
    if (!newShop.name.trim() || !newShop.address.trim()) return;
    const cats = { Salon: 0, Clinic: 1, Gym: 2, Studio: 3 } as Record<ServiceCategory, number>;
    addBusinessByAdmin({
      ownerId: newShop.ownerId || "sa1",
      name: newShop.name.trim(),
      description: newShop.description.trim() || "New business on BookEasy",
      address: newShop.address.trim(),
      category: newShop.category,
      rating: 0,
      reviewCount: 0,
      imageIndex: cats[newShop.category],
      verificationStatus: "approved",
      isActive: true,
      appliedAt: new Date().toISOString().split("T")[0],
    });
    setNewShop({ name: "", description: "", address: "", category: "Salon", ownerId: "" });
    setShowAddShop(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleResolveComplaint = (complaintId: string, title: string) => {
    Alert.alert("Resolve Complaint", `Mark "${title}" as resolved?`, [
      { text: "Cancel" },
      { text: "Resolve", onPress: () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); resolveComplaint(complaintId); } }
    ]);
  };

  const handleDismissComplaint = (complaintId: string, title: string) => {
    Alert.alert("Dismiss Complaint", `Dismiss "${title}"? This marks it as not actionable.`, [
      { text: "Cancel" },
      { text: "Dismiss", style: "destructive", onPress: () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); dismissComplaint(complaintId); } }
    ]);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 10 }]}>
        <View style={styles.headerTopRow}>
          <View style={[styles.shieldBadge, { backgroundColor: "#FFF3E0" }]}>
            <Feather name="shield" size={12} color="#E65100" />
            <Text style={styles.shieldText}>Super Admin</Text>
          </View>
          {activeTab === "Shops" && (
            <TouchableOpacity style={[styles.addBtn]} onPress={() => setShowAddShop(true)}>
              <Feather name="plus" size={14} color="#fff" />
              <Text style={styles.addBtnText}>Add Shop</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.headerTitle}>Platform Dashboard</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll} contentContainerStyle={styles.tabScrollContent}>
          {TABS.map(tab => {
            const badge =
              tab === "Verify" ? pendingShops :
              tab === "Issues" ? openComplaints : 0;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, activeTab === tab && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, { color: activeTab === tab ? "#E65100" : "rgba(255,255,255,0.8)" }]}>{tab}</Text>
                {badge > 0 && (
                  <View style={styles.tabBadge}>
                    <Text style={styles.tabBadgeText}>{badge}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {activeTab === "Overview" && (
        <FlatList
          data={[]}
          ListHeaderComponent={() => (
            <View style={styles.section}>
              <View style={styles.statsGrid}>
                {[
                  { label: "Total Revenue", value: `$${totalRevenue}`, icon: "dollar-sign" as const, color: "#2E7D32", bg: "#E8F5E9" },
                  { label: "Total Users", value: `${users.length}`, icon: "users" as const, color: "#1565C0", bg: "#E3F2FD" },
                  { label: "Active Shops", value: `${approvedShops}`, icon: "briefcase" as const, color: "#00897B", bg: "#E8F5F3" },
                  { label: "Pending Bookings", value: `${pendingBookings}`, icon: "clock" as const, color: "#F57F17", bg: "#FFF8E1" },
                  { label: "Active Users", value: `${activeUsers}`, icon: "user-check" as const, color: "#5E35B1", bg: "#EDE7F6" },
                  { label: "Open Issues", value: `${openComplaints}`, icon: "alert-circle" as const, color: "#C62828", bg: "#FFEBEE" },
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

              {pendingShops > 0 && (
                <TouchableOpacity
                  style={[styles.alertCard, { backgroundColor: "#FFF8E1", borderColor: "#FFD54F" }]}
                  onPress={() => setActiveTab("Verify")}
                >
                  <View style={[styles.alertIcon, { backgroundColor: "#FFF3CD" }]}>
                    <Feather name="clock" size={20} color="#F57F17" />
                  </View>
                  <View style={styles.alertBody}>
                    <Text style={[styles.alertTitle, { color: "#E65100" }]}>{pendingShops} shop{pendingShops > 1 ? "s" : ""} awaiting verification</Text>
                    <Text style={[styles.alertDesc, { color: "#F57F17" }]}>Tap to review and approve or reject</Text>
                  </View>
                  <Feather name="arrow-right" size={16} color="#F57F17" />
                </TouchableOpacity>
              )}

              {openComplaints > 0 && (
                <TouchableOpacity
                  style={[styles.alertCard, { backgroundColor: "#FFEBEE", borderColor: "#FFCDD2" }]}
                  onPress={() => setActiveTab("Issues")}
                >
                  <View style={[styles.alertIcon, { backgroundColor: "#FCE4EC" }]}>
                    <Feather name="alert-circle" size={20} color="#C62828" />
                  </View>
                  <View style={styles.alertBody}>
                    <Text style={[styles.alertTitle, { color: "#C62828" }]}>{openComplaints} open complaint{openComplaints > 1 ? "s" : ""}</Text>
                    <Text style={[styles.alertDesc, { color: "#E57373" }]}>Tap to view and resolve issues</Text>
                  </View>
                  <Feather name="arrow-right" size={16} color="#C62828" />
                </TouchableOpacity>
              )}

              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Platform Activity</Text>
              <View style={styles.activityGrid}>
                {[
                  { label: "Total Bookings", value: bookings.length, color: "#1565C0" },
                  { label: "Completed", value: bookings.filter(b => b.status === "completed").length, color: "#2E7D32" },
                  { label: "Cancelled", value: bookings.filter(b => b.status === "cancelled").length, color: "#C62828" },
                  { label: "Total Revenue", value: `$${totalRevenue}`, color: "#5E35B1" },
                ].map(a => (
                  <View key={a.label} style={[styles.activityCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.activityValue, { color: a.color }]}>{a.value}</Text>
                    <Text style={[styles.activityLabel, { color: colors.mutedForeground }]}>{a.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          renderItem={() => null}
          keyExtractor={() => "ov"}
          contentContainerStyle={{ paddingBottom: bottomPad + 90 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {activeTab === "Shops" && (
        <View style={{ flex: 1 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterScrollContent}>
            {(["all", "approved", "pending", "rejected"] as const).map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, { backgroundColor: shopFilter === f ? "#BF360C" : colors.card, borderColor: shopFilter === f ? "#BF360C" : colors.border }]}
                onPress={() => setShopFilter(f)}
              >
                <Text style={[styles.filterText, { color: shopFilter === f ? "#fff" : colors.foreground }]}>
                  {f === "all" ? "All Shops" : f.charAt(0).toUpperCase() + f.slice(1)}
                  {f === "pending" && pendingShops > 0 ? ` (${pendingShops})` : ""}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <FlatList
            data={filteredShops}
            keyExtractor={item => item.id}
            renderItem={({ item }) => {
              const vs = VERIFY_STATUS[item.verificationStatus];
              const cat = CAT_COLORS[item.category];
              return (
                <View style={[styles.shopCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.shopHeader}>
                    <View style={[styles.shopCatBadge, { backgroundColor: cat.bg }]}>
                      <Text style={[styles.shopCatText, { color: cat.color }]}>{item.category}</Text>
                    </View>
                    <View style={[styles.verifyBadge, { backgroundColor: vs.bg }]}>
                      <Feather name={vs.icon} size={11} color={vs.color} />
                      <Text style={[styles.verifyBadgeText, { color: vs.color }]}>{vs.label}</Text>
                    </View>
                  </View>
                  <Text style={[styles.shopName, { color: colors.foreground }]}>{item.name}</Text>
                  <Text style={[styles.shopDesc, { color: colors.mutedForeground }]} numberOfLines={2}>{item.description}</Text>
                  <View style={styles.shopMeta}>
                    <Feather name="map-pin" size={11} color={colors.mutedForeground} />
                    <Text style={[styles.shopAddress, { color: colors.mutedForeground }]} numberOfLines={1}>{item.address}</Text>
                  </View>
                  {item.verificationStatus === "approved" && item.rating > 0 && (
                    <Text style={styles.shopRating}>★ {item.rating} ({item.reviewCount} reviews)</Text>
                  )}
                  <View style={styles.shopActions}>
                    {item.verificationStatus === "pending" && (
                      <>
                        <TouchableOpacity style={[styles.shopBtn, { backgroundColor: "#E8F5E9", flex: 1 }]} onPress={() => handleApprove(item)}>
                          <Feather name="check" size={14} color="#2E7D32" />
                          <Text style={[styles.shopBtnText, { color: "#2E7D32" }]}>Approve</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.shopBtn, { backgroundColor: "#FFEBEE", flex: 1 }]} onPress={() => handleReject(item)}>
                          <Feather name="x" size={14} color="#C62828" />
                          <Text style={[styles.shopBtnText, { color: "#C62828" }]}>Reject</Text>
                        </TouchableOpacity>
                      </>
                    )}
                    {item.verificationStatus === "rejected" && (
                      <TouchableOpacity style={[styles.shopBtn, { backgroundColor: "#E8F5E9", flex: 1 }]} onPress={() => handleApprove(item)}>
                        <Feather name="rotate-ccw" size={14} color="#2E7D32" />
                        <Text style={[styles.shopBtnText, { color: "#2E7D32" }]}>Re-approve</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity style={[styles.shopBtn, { backgroundColor: "#FFEBEE" }]} onPress={() => handleRemoveBusiness(item)}>
                      <Feather name="trash-2" size={14} color="#C62828" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
            contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 90 }]}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => (
              <View style={styles.emptyWrap}>
                <Feather name="briefcase" size={40} color={colors.border} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No shops found</Text>
              </View>
            )}
          />
        </View>
      )}

      {activeTab === "Verify" && (
        <FlatList
          data={pendingVerifications}
          keyExtractor={item => item.id}
          ListHeaderComponent={() => (
            <View style={[styles.verifyHeader, { backgroundColor: "#FFF8E1", borderColor: "#FFD54F" }]}>
              <Feather name="shield" size={18} color="#F57F17" />
              <Text style={[styles.verifyHeaderText, { color: "#E65100" }]}>
                {pendingVerifications.length} business{pendingVerifications.length !== 1 ? "es" : ""} awaiting verification
              </Text>
            </View>
          )}
          renderItem={({ item }) => {
            const cat = CAT_COLORS[item.category];
            const owner = users.find(u => u.id === item.ownerId);
            return (
              <View style={[styles.verifyCard, { backgroundColor: colors.card, borderColor: "#FFD54F", borderLeftColor: "#F57F17" }]}>
                <View style={styles.verifyCardTop}>
                  <View style={[styles.shopCatBadge, { backgroundColor: cat.bg }]}>
                    <Text style={[styles.shopCatText, { color: cat.color }]}>{item.category}</Text>
                  </View>
                  <Text style={[styles.verifyApplied, { color: colors.mutedForeground }]}>Applied {item.appliedAt}</Text>
                </View>
                <Text style={[styles.shopName, { color: colors.foreground }]}>{item.name}</Text>
                <Text style={[styles.shopDesc, { color: colors.mutedForeground }]}>{item.description}</Text>
                <View style={styles.shopMeta}>
                  <Feather name="map-pin" size={11} color={colors.mutedForeground} />
                  <Text style={[styles.shopAddress, { color: colors.mutedForeground }]}>{item.address}</Text>
                </View>
                {owner && (
                  <View style={styles.ownerRow}>
                    <Feather name="user" size={11} color={colors.mutedForeground} />
                    <Text style={[styles.ownerName, { color: colors.mutedForeground }]}>Owner: {owner.name} · {owner.email}</Text>
                  </View>
                )}
                <View style={styles.verifyActions}>
                  <TouchableOpacity style={[styles.verifyBtn, { backgroundColor: "#E8F5E9", flex: 1 }]} onPress={() => handleApprove(item)}>
                    <Feather name="check-circle" size={16} color="#2E7D32" />
                    <Text style={[styles.verifyBtnText, { color: "#2E7D32" }]}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.verifyBtn, { backgroundColor: "#FFEBEE", flex: 1 }]} onPress={() => handleReject(item)}>
                    <Feather name="x-circle" size={16} color="#C62828" />
                    <Text style={[styles.verifyBtnText, { color: "#C62828" }]}>Reject</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 90 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View style={styles.emptyWrap}>
              <Feather name="check-circle" size={40} color="#A5D6A7" />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>All caught up!</Text>
              <Text style={[styles.emptySubText, { color: colors.mutedForeground }]}>No pending verifications</Text>
            </View>
          )}
        />
      )}

      {activeTab === "Issues" && (
        <View style={{ flex: 1 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterScrollContent}>
            {(["open", "all", "resolved", "dismissed"] as const).map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, { backgroundColor: complaintFilter === f ? "#BF360C" : colors.card, borderColor: complaintFilter === f ? "#BF360C" : colors.border }]}
                onPress={() => setComplaintFilter(f)}
              >
                <Text style={[styles.filterText, { color: complaintFilter === f ? "#fff" : colors.foreground }]}>
                  {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
                  {f === "open" && openComplaints > 0 ? ` (${openComplaints})` : ""}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <FlatList
            data={filteredComplaints}
            keyExtractor={item => item.id}
            renderItem={({ item }) => {
              const isOpen = item.status === "open";
              const statusColor = item.status === "resolved" ? "#2E7D32" : item.status === "dismissed" ? "#757575" : "#C62828";
              const statusBg = item.status === "resolved" ? "#E8F5E9" : item.status === "dismissed" ? "#F5F5F5" : "#FFEBEE";
              return (
                <View style={[styles.complaintCard, { backgroundColor: colors.card, borderColor: colors.border, borderLeftColor: isOpen ? "#C62828" : colors.border }]}>
                  <View style={styles.complaintTop}>
                    <View style={[styles.complaintStatus, { backgroundColor: statusBg }]}>
                      <Feather name={item.status === "resolved" ? "check-circle" : item.status === "dismissed" ? "minus-circle" : "alert-circle"} size={11} color={statusColor} />
                      <Text style={[styles.complaintStatusText, { color: statusColor }]}>{item.status}</Text>
                    </View>
                    <Text style={[styles.complaintDate, { color: colors.mutedForeground }]}>{item.createdAt}</Text>
                  </View>
                  <Text style={[styles.complaintTitle, { color: colors.foreground }]}>{item.title}</Text>
                  <Text style={[styles.complaintDesc, { color: colors.mutedForeground }]}>{item.description}</Text>
                  <View style={styles.complaintMeta}>
                    <View style={styles.complaintMetaItem}>
                      <Feather name="user" size={11} color={colors.mutedForeground} />
                      <Text style={[styles.complaintMetaText, { color: colors.mutedForeground }]}>{item.userName}</Text>
                    </View>
                    <View style={styles.complaintMetaItem}>
                      <Feather name="briefcase" size={11} color={colors.primary} />
                      <Text style={[styles.complaintMetaText, { color: colors.primary }]}>{item.businessName}</Text>
                    </View>
                  </View>
                  {isOpen && (
                    <View style={styles.complaintActions}>
                      <TouchableOpacity style={[styles.complaintBtn, { backgroundColor: "#E8F5E9", flex: 1 }]} onPress={() => handleResolveComplaint(item.id, item.title)}>
                        <Feather name="check" size={14} color="#2E7D32" />
                        <Text style={[styles.complaintBtnText, { color: "#2E7D32" }]}>Resolve</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.complaintBtn, { backgroundColor: colors.muted, flex: 1 }]} onPress={() => handleDismissComplaint(item.id, item.title)}>
                        <Feather name="minus" size={14} color={colors.mutedForeground} />
                        <Text style={[styles.complaintBtnText, { color: colors.mutedForeground }]}>Dismiss</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  {!isOpen && item.resolvedAt && (
                    <Text style={[styles.resolvedAt, { color: colors.mutedForeground }]}>{item.status === "resolved" ? "Resolved" : "Dismissed"} on {item.resolvedAt}</Text>
                  )}
                </View>
              );
            }}
            contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 90 }]}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => (
              <View style={styles.emptyWrap}>
                <Feather name="message-square" size={40} color={colors.border} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No complaints found</Text>
              </View>
            )}
          />
        </View>
      )}

      {activeTab === "Users" && (
        <View style={{ flex: 1 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterScrollContent}>
            {(["all", "user", "admin", "super_admin"] as const).map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, { backgroundColor: roleFilter === f ? "#BF360C" : colors.card, borderColor: roleFilter === f ? "#BF360C" : colors.border }]}
                onPress={() => setRoleFilter(f)}
              >
                <Text style={[styles.filterText, { color: roleFilter === f ? "#fff" : colors.foreground }]}>
                  {f === "all" ? "All" : f === "super_admin" ? "Super Admin" : f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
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
                        <View style={[styles.inactiveBadge, { backgroundColor: "#F5F5F5", borderColor: "#E0E0E0" }]}>
                          <Text style={styles.inactiveText}>Inactive</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{item.email}</Text>
                    <View style={[styles.roleBadge, { backgroundColor: rc.bg }]}>
                      <Text style={[styles.roleLabel, { color: rc.color }]}>{rc.label}</Text>
                    </View>
                    {item.businessName && (
                      <Text style={[styles.bizLabel, { color: colors.mutedForeground }]}>{item.businessName}</Text>
                    )}
                  </View>
                  {!isSelf && (
                    <View style={styles.userActions}>
                      <TouchableOpacity style={[styles.userActionBtn, { backgroundColor: colors.muted }]} onPress={() => handleRoleChange(item.id, item.role)}>
                        <Feather name="shield" size={13} color={colors.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.userActionBtn, { backgroundColor: item.isActive ? "#FFEBEE" : "#E8F5E9" }]} onPress={() => handleToggleActive(item.id, item.name, item.isActive)}>
                        <Feather name={item.isActive ? "user-x" : "user-check"} size={13} color={item.isActive ? "#C62828" : "#2E7D32"} />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            }}
            contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 90 }]}
            showsVerticalScrollIndicator={false}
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
                <Text style={[styles.bookingBiz, { color: colors.primary }]}>{item.businessName}</Text>
                <Text style={[styles.bookingMeta, { color: colors.mutedForeground }]}>{item.customerName} · {item.date} {item.time}</Text>
              </View>
              <View style={styles.bookingRight}>
                <StatusBadge status={item.status} />
                <Text style={[styles.bookingPrice, { color: colors.primary }]}>${item.servicePrice}</Text>
              </View>
            </View>
          )}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 90 }]}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal visible={showAddShop} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAddShop(false)}>
        <View style={[styles.modalRoot, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowAddShop(false)}>
              <Feather name="x" size={22} color={colors.foreground} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Add New Shop</Text>
            <TouchableOpacity onPress={handleAddShop}>
              <Text style={[styles.modalSave, { color: "#BF360C" }]}>Add</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
            <Text style={[styles.modalLabel, { color: colors.foreground }]}>Business Name *</Text>
            <View style={[styles.modalInput, { borderColor: colors.border, backgroundColor: colors.muted }]}>
              <TextInput style={[styles.inputText, { color: colors.foreground }]} placeholder="e.g. Elite Beauty Studio" placeholderTextColor={colors.mutedForeground} value={newShop.name} onChangeText={t => setNewShop(p => ({ ...p, name: t }))} />
            </View>

            <Text style={[styles.modalLabel, { color: colors.foreground }]}>Category</Text>
            <View style={styles.catGrid}>
              {CATEGORIES.map(cat => {
                const c = CAT_COLORS[cat];
                const sel = newShop.category === cat;
                return (
                  <TouchableOpacity key={cat} style={[styles.catChip, { backgroundColor: sel ? c.bg : colors.muted, borderColor: sel ? c.color : colors.border, borderWidth: sel ? 2 : 1 }]} onPress={() => setNewShop(p => ({ ...p, category: cat }))}>
                    <Text style={[styles.catChipText, { color: sel ? c.color : colors.foreground }]}>{cat}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.modalLabel, { color: colors.foreground }]}>Description</Text>
            <View style={[styles.modalInput, { borderColor: colors.border, backgroundColor: colors.muted, height: 80, alignItems: "flex-start", paddingTop: 12 }]}>
              <TextInput style={[styles.inputText, { color: colors.foreground, flex: 1 }]} placeholder="Brief description of the business" placeholderTextColor={colors.mutedForeground} value={newShop.description} onChangeText={t => setNewShop(p => ({ ...p, description: t }))} multiline numberOfLines={3} />
            </View>

            <Text style={[styles.modalLabel, { color: colors.foreground }]}>Address *</Text>
            <View style={[styles.modalInput, { borderColor: colors.border, backgroundColor: colors.muted }]}>
              <TextInput style={[styles.inputText, { color: colors.foreground }]} placeholder="Street, City" placeholderTextColor={colors.mutedForeground} value={newShop.address} onChangeText={t => setNewShop(p => ({ ...p, address: t }))} />
            </View>

            <TouchableOpacity style={[styles.modalBtn, { backgroundColor: !newShop.name.trim() || !newShop.address.trim() ? colors.muted : "#BF360C" }]} onPress={handleAddShop} disabled={!newShop.name.trim() || !newShop.address.trim()}>
              <Feather name="plus" size={18} color={!newShop.name.trim() || !newShop.address.trim() ? colors.mutedForeground : "#fff"} />
              <Text style={[styles.modalBtnText, { color: !newShop.name.trim() || !newShop.address.trim() ? colors.mutedForeground : "#fff" }]}>Add Shop to Platform</Text>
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

  header: { backgroundColor: "#BF360C", paddingHorizontal: 20, paddingBottom: 12 },
  headerTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  shieldBadge: { flexDirection: "row", alignItems: "center", gap: 5, alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  shieldText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#E65100" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(255,255,255,0.2)", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  addBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#fff" },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff", marginBottom: 10 },
  tabScroll: { marginHorizontal: -8 },
  tabScrollContent: { paddingHorizontal: 8, gap: 4, backgroundColor: "rgba(0,0,0,0.15)", borderRadius: 12, padding: 4 },
  tab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10, flexDirection: "row", alignItems: "center", gap: 5 },
  tabActive: { backgroundColor: "#fff" },
  tabText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  tabBadge: { backgroundColor: "#C62828", borderRadius: 8, minWidth: 16, height: 16, justifyContent: "center", alignItems: "center", paddingHorizontal: 4 },
  tabBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#fff" },

  section: { padding: 20 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  statCard: { borderRadius: 14, borderWidth: 1, padding: 14, width: "47%" },
  statIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: "center", alignItems: "center", marginBottom: 8 },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 2 },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  alertCard: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 },
  alertIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  alertBody: { flex: 1 },
  alertTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  alertDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginTop: 8, marginBottom: 12 },
  activityGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  activityCard: { borderRadius: 12, borderWidth: 1, padding: 14, width: "47%", alignItems: "center" },
  activityValue: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 4 },
  activityLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },

  filterScroll: { maxHeight: 56 },
  filterScrollContent: { paddingHorizontal: 20, paddingVertical: 10, gap: 8, alignItems: "center" },
  filterChip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  filterText: { fontSize: 12, fontFamily: "Inter_500Medium" },

  list: { paddingHorizontal: 20, paddingTop: 8 },

  shopCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 10 },
  shopHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  shopCatBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  shopCatText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  verifyBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  verifyBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  shopName: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 4 },
  shopDesc: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 8, lineHeight: 18 },
  shopMeta: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 6 },
  shopAddress: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  shopRating: { fontSize: 12, fontFamily: "Inter_500Medium", color: "#FFB300", marginBottom: 8 },
  shopActions: { flexDirection: "row", gap: 8, marginTop: 10 },
  shopBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12 },
  shopBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  verifyHeader: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 12 },
  verifyHeaderText: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
  verifyCard: { borderRadius: 14, borderWidth: 1, borderLeftWidth: 4, padding: 14, marginBottom: 12 },
  verifyCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  verifyApplied: { fontSize: 11, fontFamily: "Inter_400Regular" },
  ownerRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 6 },
  ownerName: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  verifyActions: { flexDirection: "row", gap: 8, marginTop: 12 },
  verifyBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 10, paddingVertical: 10 },
  verifyBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },

  complaintCard: { borderRadius: 14, borderWidth: 1, borderLeftWidth: 4, padding: 14, marginBottom: 10 },
  complaintTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  complaintStatus: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  complaintStatusText: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" },
  complaintDate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  complaintTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  complaintDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, marginBottom: 10 },
  complaintMeta: { flexDirection: "row", gap: 16, marginBottom: 10 },
  complaintMetaItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  complaintMetaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  complaintActions: { flexDirection: "row", gap: 8 },
  complaintBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, paddingVertical: 8 },
  complaintBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  resolvedAt: { fontSize: 11, fontFamily: "Inter_400Regular", fontStyle: "italic", marginTop: 6 },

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
  bizLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 4 },
  userActions: { flexDirection: "column", gap: 6 },
  userActionBtn: { width: 30, height: 30, borderRadius: 8, justifyContent: "center", alignItems: "center" },

  bookingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 8 },
  bookingLeft: { flex: 1, marginRight: 8 },
  bookingService: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  bookingBiz: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 4 },
  bookingMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  bookingRight: { alignItems: "flex-end", gap: 6 },
  bookingPrice: { fontSize: 15, fontFamily: "Inter_700Bold" },

  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptySubText: { fontSize: 13, fontFamily: "Inter_400Regular" },

  modalRoot: { flex: 1 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  modalSave: { fontSize: 16, fontFamily: "Inter_700Bold" },
  modalScroll: { flex: 1 },
  modalContent: { padding: 20, gap: 4, paddingBottom: 60 },
  modalLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 8, marginTop: 12 },
  modalInput: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13 },
  inputText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 4 },
  catChip: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  catChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  modalBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, paddingVertical: 15, marginTop: 24 },
  modalBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
