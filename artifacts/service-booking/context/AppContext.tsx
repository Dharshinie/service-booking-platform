import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type UserRole = "user" | "admin" | "super_admin";
export type VerificationStatus = "pending" | "approved" | "rejected";
export type ComplaintStatus = "open" | "resolved" | "dismissed";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  businessName?: string;
  businessCategory?: ServiceCategory;
  createdAt: string;
  isActive: boolean;
}

export type ServiceCategory = "Salon" | "Clinic" | "Gym" | "Studio";

export interface Service {
  id: string;
  businessId: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: ServiceCategory;
}

export interface Business {
  id: string;
  ownerId: string;
  name: string;
  category: ServiceCategory;
  description: string;
  address: string;
  rating: number;
  reviewCount: number;
  imageIndex: number;
  verificationStatus: VerificationStatus;
  isActive: boolean;
  appliedAt: string;
}

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "rejected";

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  businessId: string;
  businessName: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  date: string;
  time: string;
  status: BookingStatus;
  createdAt: string;
  notes?: string;
}

export interface Campaign {
  id: string;
  businessId: string;
  title: string;
  description: string;
  discountPercent: number;
  couponCode: string;
  validUntil: string;
  isActive: boolean;
}

export interface Complaint {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  businessName: string;
  title: string;
  description: string;
  status: ComplaintStatus;
  createdAt: string;
  resolvedAt?: string;
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  businesses: Business[];
  services: Service[];
  bookings: Booking[];
  campaigns: Campaign[];
  complaints: Complaint[];
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (data: SignupData) => { success: boolean; error?: string };
  logout: () => void;
  addBooking: (booking: Booking) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  addService: (service: Service) => void;
  updateService: (service: Service) => void;
  deleteService: (serviceId: string) => void;
  addCampaign: (campaign: Campaign) => void;
  updateCampaign: (campaign: Campaign) => void;
  deleteCampaign: (campaignId: string) => void;
  updateUser: (user: User) => void;
  deactivateUser: (userId: string) => void;
  activateUser: (userId: string) => void;
  changeUserRole: (userId: string, role: UserRole) => void;
  approveBusiness: (businessId: string) => void;
  rejectBusiness: (businessId: string) => void;
  removeBusiness: (businessId: string) => void;
  addBusinessByAdmin: (business: Omit<Business, "id">) => void;
  resolveComplaint: (complaintId: string) => void;
  dismissComplaint: (complaintId: string) => void;
  submitComplaint: (complaint: Omit<Complaint, "id" | "status" | "createdAt">) => void;
  getBookingsForBusiness: (businessId: string) => Booking[];
  getBookingsForCustomer: (customerId: string) => Booking[];
  getServicesForBusiness: (businessId: string) => Service[];
  getBusinessRevenue: (businessId: string) => { total: number; daily: Record<string, number>; monthly: Record<string, number> };
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
  businessName?: string;
  businessCategory?: ServiceCategory;
}

const AppContext = createContext<AppContextType | null>(null);

const DEMO_BUSINESSES: Business[] = [
  { id: "b1", ownerId: "o1", name: "Luxe Salon & Spa", category: "Salon", description: "Premium hair & beauty services", address: "123 Main St, Downtown", rating: 4.8, reviewCount: 124, imageIndex: 0, verificationStatus: "approved", isActive: true, appliedAt: "2025-11-01" },
  { id: "b2", ownerId: "o2", name: "HealthFirst Clinic", category: "Clinic", description: "General practice & wellness", address: "456 Oak Ave, Midtown", rating: 4.6, reviewCount: 89, imageIndex: 1, verificationStatus: "approved", isActive: true, appliedAt: "2025-10-20" },
  { id: "b3", ownerId: "o3", name: "PowerFit Gym", category: "Gym", description: "State-of-the-art fitness center", address: "789 Park Blvd, Uptown", rating: 4.7, reviewCount: 203, imageIndex: 2, verificationStatus: "approved", isActive: true, appliedAt: "2025-09-15" },
  { id: "b4", ownerId: "o4", name: "Creative Space Studio", category: "Studio", description: "Photography & art studio", address: "321 Art Lane, East Side", rating: 4.9, reviewCount: 67, imageIndex: 3, verificationStatus: "approved", isActive: true, appliedAt: "2025-12-01" },
  { id: "b5", ownerId: "o1", name: "Glow Beauty Bar", category: "Salon", description: "Modern beauty & nail services", address: "555 Style St, Westside", rating: 4.5, reviewCount: 98, imageIndex: 0, verificationStatus: "approved", isActive: true, appliedAt: "2026-01-10" },
  { id: "b6", ownerId: "o2", name: "CarePoint Medical", category: "Clinic", description: "Specialist consultations", address: "222 Health Way, Midtown", rating: 4.4, reviewCount: 56, imageIndex: 1, verificationStatus: "approved", isActive: true, appliedAt: "2026-01-18" },
  { id: "b7", ownerId: "o5", name: "ZenFlow Yoga Studio", category: "Studio", description: "Hot yoga & meditation classes", address: "88 Serenity Ave, Hillside", rating: 0, reviewCount: 0, imageIndex: 3, verificationStatus: "pending", isActive: false, appliedAt: "2026-04-10" },
  { id: "b8", ownerId: "o6", name: "PeakPulse Fitness", category: "Gym", description: "CrossFit & HIIT training center", address: "401 Energy Blvd, Westend", rating: 0, reviewCount: 0, imageIndex: 2, verificationStatus: "pending", isActive: false, appliedAt: "2026-04-12" },
  { id: "b9", ownerId: "o7", name: "Bloom Skincare Clinic", category: "Clinic", description: "Dermatology & aesthetic medicine", address: "77 Glow Lane, Northside", rating: 0, reviewCount: 0, imageIndex: 1, verificationStatus: "pending", isActive: false, appliedAt: "2026-04-14" },
  { id: "b10", ownerId: "o8", name: "Chrome Barber Shop", category: "Salon", description: "Modern barbering & men's grooming", address: "15 Sharp St, Downtown", rating: 0, reviewCount: 0, imageIndex: 0, verificationStatus: "rejected", isActive: false, appliedAt: "2026-03-28" },
];

const DEMO_SERVICES: Service[] = [
  { id: "s1", businessId: "b1", name: "Haircut & Style", description: "Professional cut and blow dry", price: 65, duration: 60, category: "Salon" },
  { id: "s2", businessId: "b1", name: "Hair Color", description: "Full color treatment", price: 120, duration: 120, category: "Salon" },
  { id: "s3", businessId: "b1", name: "Facial Treatment", description: "Deep cleanse facial", price: 85, duration: 75, category: "Salon" },
  { id: "s4", businessId: "b2", name: "General Consultation", description: "30-min doctor consultation", price: 80, duration: 30, category: "Clinic" },
  { id: "s5", businessId: "b2", name: "Health Checkup", description: "Comprehensive health assessment", price: 150, duration: 60, category: "Clinic" },
  { id: "s6", businessId: "b3", name: "Personal Training Session", description: "1-on-1 training with expert", price: 70, duration: 60, category: "Gym" },
  { id: "s7", businessId: "b3", name: "Yoga Class", description: "Group yoga session", price: 25, duration: 60, category: "Gym" },
  { id: "s8", businessId: "b4", name: "Portrait Photography", description: "1-hour portrait session", price: 200, duration: 60, category: "Studio" },
  { id: "s9", businessId: "b4", name: "Product Photography", description: "Commercial product shoot", price: 350, duration: 120, category: "Studio" },
  { id: "s10", businessId: "b5", name: "Manicure & Pedicure", description: "Full nail care treatment", price: 55, duration: 75, category: "Salon" },
  { id: "s11", businessId: "b6", name: "Dermatology Consult", description: "Skin specialist appointment", price: 120, duration: 45, category: "Clinic" },
];

const DEMO_USERS: User[] = [
  { id: "c1", name: "Alex Johnson", email: "alex@example.com", password: "password123", role: "user", phone: "+1 555-0101", createdAt: "2026-01-15", isActive: true },
  { id: "c2", name: "Maria Garcia", email: "maria@example.com", password: "password123", role: "user", phone: "+1 555-0102", createdAt: "2026-02-10", isActive: true },
  { id: "o1", name: "Sarah Mitchell", email: "sarah@luxesalon.com", password: "password123", role: "admin", businessName: "Luxe Salon & Spa", businessCategory: "Salon", createdAt: "2025-11-01", isActive: true },
  { id: "o2", name: "Dr. James Lee", email: "james@healthfirst.com", password: "password123", role: "admin", businessName: "HealthFirst Clinic", businessCategory: "Clinic", createdAt: "2025-10-20", isActive: true },
  { id: "o3", name: "Mike Chen", email: "mike@powerfit.com", password: "password123", role: "admin", businessName: "PowerFit Gym", businessCategory: "Gym", createdAt: "2025-09-15", isActive: true },
  { id: "o4", name: "Lisa Park", email: "lisa@creativespace.com", password: "password123", role: "admin", businessName: "Creative Space Studio", businessCategory: "Studio", createdAt: "2025-12-01", isActive: true },
  { id: "o5", name: "Emma Watts", email: "emma@zenflow.com", password: "password123", role: "admin", businessName: "ZenFlow Yoga Studio", businessCategory: "Studio", createdAt: "2026-04-09", isActive: true },
  { id: "o6", name: "Jake Torres", email: "jake@peakpulse.com", password: "password123", role: "admin", businessName: "PeakPulse Fitness", businessCategory: "Gym", createdAt: "2026-04-11", isActive: true },
  { id: "o7", name: "Dr. Priya Nair", email: "priya@bloom.com", password: "password123", role: "admin", businessName: "Bloom Skincare Clinic", businessCategory: "Clinic", createdAt: "2026-04-13", isActive: true },
  { id: "o8", name: "Dante Cruz", email: "dante@chrome.com", password: "password123", role: "admin", businessName: "Chrome Barber Shop", businessCategory: "Salon", createdAt: "2026-03-27", isActive: true },
  { id: "sa1", name: "Super Admin", email: "superadmin@bookeasy.com", password: "super123", role: "super_admin", createdAt: "2025-01-01", isActive: true },
];

const DEMO_BOOKINGS: Booking[] = [
  { id: "bk1", customerId: "c1", customerName: "Alex Johnson", businessId: "b1", businessName: "Luxe Salon & Spa", serviceId: "s1", serviceName: "Haircut & Style", servicePrice: 65, date: "2026-04-15", time: "10:00", status: "confirmed", createdAt: "2026-04-10" },
  { id: "bk2", customerId: "c1", customerName: "Alex Johnson", businessId: "b3", businessName: "PowerFit Gym", serviceId: "s6", serviceName: "Personal Training Session", servicePrice: 70, date: "2026-04-16", time: "08:00", status: "pending", createdAt: "2026-04-11" },
  { id: "bk3", customerId: "c1", customerName: "Alex Johnson", businessId: "b2", businessName: "HealthFirst Clinic", serviceId: "s4", serviceName: "General Consultation", servicePrice: 80, date: "2026-04-05", time: "14:00", status: "completed", createdAt: "2026-04-01" },
  { id: "bk4", customerId: "c2", customerName: "Maria Garcia", businessId: "b1", businessName: "Luxe Salon & Spa", serviceId: "s2", serviceName: "Hair Color", servicePrice: 120, date: "2026-04-14", time: "11:00", status: "pending", createdAt: "2026-04-09" },
  { id: "bk5", customerId: "c2", customerName: "Maria Garcia", businessId: "b4", businessName: "Creative Space Studio", serviceId: "s8", serviceName: "Portrait Photography", servicePrice: 200, date: "2026-04-18", time: "15:00", status: "confirmed", createdAt: "2026-04-12" },
];

const DEMO_COMPLAINTS: Complaint[] = [
  { id: "cp1", userId: "c1", userName: "Alex Johnson", businessId: "b1", businessName: "Luxe Salon & Spa", title: "Overcharged for service", description: "I was charged $90 for a haircut listed as $65. Staff said price changed but it wasn't updated on the app.", status: "open", createdAt: "2026-04-08" },
  { id: "cp2", userId: "c2", userName: "Maria Garcia", businessId: "b2", businessName: "HealthFirst Clinic", title: "Appointment not honored", description: "I booked a consultation for 2pm but was told there was no appointment on record when I arrived. Wasted 2 hours.", status: "open", createdAt: "2026-04-11" },
  { id: "cp3", userId: "c1", userName: "Alex Johnson", businessId: "b3", businessName: "PowerFit Gym", title: "Trainer no-show", description: "Paid for a personal training session. The trainer didn't show up and no one contacted me.", status: "resolved", createdAt: "2026-04-03", resolvedAt: "2026-04-05" },
  { id: "cp4", userId: "c2", userName: "Maria Garcia", businessId: "b4", businessName: "Creative Space Studio", title: "Misleading portfolio photos", description: "The studio photos on the app look nothing like the actual space. Very disappointing experience.", status: "dismissed", createdAt: "2026-03-30", resolvedAt: "2026-04-02" },
];

const DEMO_CAMPAIGNS: Campaign[] = [
  { id: "cm1", businessId: "b1", title: "Spring Beauty Sale", description: "20% off all hair services this April", discountPercent: 20, couponCode: "SPRING20", validUntil: "2026-04-30", isActive: true },
  { id: "cm2", businessId: "b1", title: "New Client Special", description: "First visit discount for new clients", discountPercent: 15, couponCode: "NEWCLIENT15", validUntil: "2026-12-31", isActive: true },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(DEMO_USERS);
  const [businesses, setBusinesses] = useState<Business[]>(DEMO_BUSINESSES);
  const [services, setServices] = useState<Service[]>(DEMO_SERVICES);
  const [bookings, setBookings] = useState<Booking[]>(DEMO_BOOKINGS);
  const [campaigns, setCampaigns] = useState<Campaign[]>(DEMO_CAMPAIGNS);
  const [complaints, setComplaints] = useState<Complaint[]>(DEMO_COMPLAINTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => { loadPersistedData(); }, []);

  const loadPersistedData = async () => {
    try {
      const stored = await AsyncStorage.getItem("@app_state_v3");
      if (stored) {
        const data = JSON.parse(stored);
        if (data.currentUser) setCurrentUser(data.currentUser);
        if (data.bookings) setBookings(data.bookings);
        if (data.services) setServices(data.services);
        if (data.campaigns) setCampaigns(data.campaigns);
        if (data.users) setUsers(data.users);
        if (data.businesses) setBusinesses(data.businesses);
        if (data.complaints) setComplaints(data.complaints);
      }
    } catch (_) {}
    setLoaded(true);
  };

  const persist = async (updates: Record<string, unknown>) => {
    try {
      const existing = await AsyncStorage.getItem("@app_state_v3");
      const current = existing ? JSON.parse(existing) : {};
      await AsyncStorage.setItem("@app_state_v3", JSON.stringify({ ...current, ...updates }));
    } catch (_) {}
  };

  const login = (email: string, password: string): { success: boolean; error?: string } => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user) return { success: false, error: "No account found with this email." };
    if (!user.isActive) return { success: false, error: "This account has been deactivated." };
    if (user.password !== password) return { success: false, error: "Incorrect password. Try 'password123' or 'super123'." };
    setCurrentUser(user);
    persist({ currentUser: user });
    return { success: true };
  };

  const signup = (data: SignupData): { success: boolean; error?: string } => {
    const exists = users.find(u => u.email.toLowerCase() === data.email.toLowerCase().trim());
    if (exists) return { success: false, error: "An account with this email already exists." };
    const newUser: User = {
      id: `u_${Date.now()}`,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      password: data.password,
      role: data.role,
      phone: data.phone,
      businessName: data.businessName,
      businessCategory: data.businessCategory,
      createdAt: new Date().toISOString().split("T")[0],
      isActive: true,
    };
    setUsers(prev => { const u = [...prev, newUser]; persist({ users: u }); return u; });
    setCurrentUser(newUser);
    persist({ currentUser: newUser });
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    AsyncStorage.removeItem("@app_state_v3");
  };

  const addBooking = (booking: Booking) => {
    setBookings(prev => { const u = [...prev, booking]; persist({ bookings: u }); return u; });
  };
  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings(prev => { const u = prev.map(b => b.id === bookingId ? { ...b, status } : b); persist({ bookings: u }); return u; });
  };
  const addService = (service: Service) => {
    setServices(prev => { const u = [...prev, service]; persist({ services: u }); return u; });
  };
  const updateService = (service: Service) => {
    setServices(prev => { const u = prev.map(s => s.id === service.id ? service : s); persist({ services: u }); return u; });
  };
  const deleteService = (serviceId: string) => {
    setServices(prev => { const u = prev.filter(s => s.id !== serviceId); persist({ services: u }); return u; });
  };
  const addCampaign = (campaign: Campaign) => {
    setCampaigns(prev => { const u = [...prev, campaign]; persist({ campaigns: u }); return u; });
  };
  const updateCampaign = (campaign: Campaign) => {
    setCampaigns(prev => { const u = prev.map(c => c.id === campaign.id ? campaign : c); persist({ campaigns: u }); return u; });
  };
  const deleteCampaign = (campaignId: string) => {
    setCampaigns(prev => { const u = prev.filter(c => c.id !== campaignId); persist({ campaigns: u }); return u; });
  };
  const updateUser = (user: User) => {
    setUsers(prev => { const u = prev.map(x => x.id === user.id ? user : x); persist({ users: u }); return u; });
    if (currentUser?.id === user.id) { setCurrentUser(user); persist({ currentUser: user }); }
  };
  const deactivateUser = (userId: string) => {
    setUsers(prev => { const u = prev.map(x => x.id === userId ? { ...x, isActive: false } : x); persist({ users: u }); return u; });
  };
  const activateUser = (userId: string) => {
    setUsers(prev => { const u = prev.map(x => x.id === userId ? { ...x, isActive: true } : x); persist({ users: u }); return u; });
  };
  const changeUserRole = (userId: string, role: UserRole) => {
    setUsers(prev => { const u = prev.map(x => x.id === userId ? { ...x, role } : x); persist({ users: u }); return u; });
  };

  const approveBusiness = (businessId: string) => {
    setBusinesses(prev => { const u = prev.map(b => b.id === businessId ? { ...b, verificationStatus: "approved" as VerificationStatus, isActive: true } : b); persist({ businesses: u }); return u; });
  };
  const rejectBusiness = (businessId: string) => {
    setBusinesses(prev => { const u = prev.map(b => b.id === businessId ? { ...b, verificationStatus: "rejected" as VerificationStatus, isActive: false } : b); persist({ businesses: u }); return u; });
  };
  const removeBusiness = (businessId: string) => {
    setBusinesses(prev => { const u = prev.filter(b => b.id !== businessId); persist({ businesses: u }); return u; });
  };
  const addBusinessByAdmin = (business: Omit<Business, "id">) => {
    const newBiz: Business = { ...business, id: `b_${Date.now()}` };
    setBusinesses(prev => { const u = [...prev, newBiz]; persist({ businesses: u }); return u; });
  };

  const resolveComplaint = (complaintId: string) => {
    setComplaints(prev => { const u = prev.map(c => c.id === complaintId ? { ...c, status: "resolved" as ComplaintStatus, resolvedAt: new Date().toISOString().split("T")[0] } : c); persist({ complaints: u }); return u; });
  };
  const dismissComplaint = (complaintId: string) => {
    setComplaints(prev => { const u = prev.map(c => c.id === complaintId ? { ...c, status: "dismissed" as ComplaintStatus, resolvedAt: new Date().toISOString().split("T")[0] } : c); persist({ complaints: u }); return u; });
  };
  const submitComplaint = (complaint: Omit<Complaint, "id" | "status" | "createdAt">) => {
    const newComplaint: Complaint = { ...complaint, id: `cp_${Date.now()}`, status: "open", createdAt: new Date().toISOString().split("T")[0] };
    setComplaints(prev => { const u = [...prev, newComplaint]; persist({ complaints: u }); return u; });
  };

  const getBookingsForBusiness = (businessId: string) => bookings.filter(b => b.businessId === businessId);
  const getBookingsForCustomer = (customerId: string) => bookings.filter(b => b.customerId === customerId);
  const getServicesForBusiness = (businessId: string) => services.filter(s => s.businessId === businessId);
  const getBusinessRevenue = (businessId: string) => {
    const bbs = bookings.filter(b => b.businessId === businessId && (b.status === "completed" || b.status === "confirmed"));
    const total = bbs.reduce((s, b) => s + b.servicePrice, 0);
    const daily: Record<string, number> = {};
    const monthly: Record<string, number> = {};
    bbs.forEach(b => {
      daily[b.date] = (daily[b.date] || 0) + b.servicePrice;
      const m = b.date.substring(0, 7);
      monthly[m] = (monthly[m] || 0) + b.servicePrice;
    });
    return { total, daily, monthly };
  };

  if (!loaded) return null;

  return (
    <AppContext.Provider value={{
      currentUser, users, businesses, services, bookings, campaigns, complaints,
      login, signup, logout, addBooking, updateBookingStatus,
      addService, updateService, deleteService,
      addCampaign, updateCampaign, deleteCampaign,
      updateUser, deactivateUser, activateUser, changeUserRole,
      approveBusiness, rejectBusiness, removeBusiness, addBusinessByAdmin,
      resolveComplaint, dismissComplaint, submitComplaint,
      getBookingsForBusiness, getBookingsForCustomer,
      getServicesForBusiness, getBusinessRevenue,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
