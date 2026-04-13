import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type UserRole = "customer" | "owner";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  businessName?: string;
  businessCategory?: ServiceCategory;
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

interface AppState {
  currentUser: User | null;
  users: User[];
  businesses: Business[];
  services: Service[];
  bookings: Booking[];
  campaigns: Campaign[];
}

interface AppContextType extends AppState {
  login: (user: User) => void;
  logout: () => void;
  addBooking: (booking: Booking) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  addService: (service: Service) => void;
  updateService: (service: Service) => void;
  deleteService: (serviceId: string) => void;
  addCampaign: (campaign: Campaign) => void;
  updateCampaign: (campaign: Campaign) => void;
  deleteCampaign: (campaignId: string) => void;
  getBookingsForBusiness: (businessId: string) => Booking[];
  getBookingsForCustomer: (customerId: string) => Booking[];
  getServicesForBusiness: (businessId: string) => Service[];
  getBusinessRevenue: (businessId: string) => { total: number; daily: Record<string, number>; monthly: Record<string, number> };
}

const AppContext = createContext<AppContextType | null>(null);

const DEMO_BUSINESSES: Business[] = [
  { id: "b1", ownerId: "o1", name: "Luxe Salon & Spa", category: "Salon", description: "Premium hair & beauty services", address: "123 Main St, Downtown", rating: 4.8, reviewCount: 124, imageIndex: 0 },
  { id: "b2", ownerId: "o2", name: "HealthFirst Clinic", category: "Clinic", description: "General practice & wellness", address: "456 Oak Ave, Midtown", rating: 4.6, reviewCount: 89, imageIndex: 1 },
  { id: "b3", ownerId: "o3", name: "PowerFit Gym", category: "Gym", description: "State-of-the-art fitness center", address: "789 Park Blvd, Uptown", rating: 4.7, reviewCount: 203, imageIndex: 2 },
  { id: "b4", ownerId: "o4", name: "Creative Space Studio", category: "Studio", description: "Photography & art studio", address: "321 Art Lane, East Side", rating: 4.9, reviewCount: 67, imageIndex: 3 },
  { id: "b5", ownerId: "o1", name: "Glow Beauty Bar", category: "Salon", description: "Modern beauty & nail services", address: "555 Style St, Westside", rating: 4.5, reviewCount: 98, imageIndex: 0 },
  { id: "b6", ownerId: "o2", name: "CarePoint Medical", category: "Clinic", description: "Specialist consultations", address: "222 Health Way, Midtown", rating: 4.4, reviewCount: 56, imageIndex: 1 },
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

const DEMO_BOOKINGS: Booking[] = [
  { id: "bk1", customerId: "c1", customerName: "Alex Johnson", businessId: "b1", businessName: "Luxe Salon & Spa", serviceId: "s1", serviceName: "Haircut & Style", servicePrice: 65, date: "2026-04-15", time: "10:00", status: "confirmed", createdAt: "2026-04-10" },
  { id: "bk2", customerId: "c1", customerName: "Alex Johnson", businessId: "b3", businessName: "PowerFit Gym", serviceId: "s6", serviceName: "Personal Training Session", servicePrice: 70, date: "2026-04-16", time: "08:00", status: "pending", createdAt: "2026-04-11" },
  { id: "bk3", customerId: "c1", customerName: "Alex Johnson", businessId: "b2", businessName: "HealthFirst Clinic", serviceId: "s4", serviceName: "General Consultation", servicePrice: 80, date: "2026-04-05", time: "14:00", status: "completed", createdAt: "2026-04-01" },
  { id: "bk4", customerId: "c2", customerName: "Maria Garcia", businessId: "b1", businessName: "Luxe Salon & Spa", serviceId: "s2", serviceName: "Hair Color", servicePrice: 120, date: "2026-04-14", time: "11:00", status: "pending", createdAt: "2026-04-09" },
  { id: "bk5", customerId: "c2", customerName: "Maria Garcia", businessId: "b4", businessName: "Creative Space Studio", serviceId: "s8", serviceName: "Portrait Photography", servicePrice: 200, date: "2026-04-18", time: "15:00", status: "confirmed", createdAt: "2026-04-12" },
];

const DEMO_CAMPAIGNS: Campaign[] = [
  { id: "cm1", businessId: "b1", title: "Spring Beauty Sale", description: "20% off all hair services this April", discountPercent: 20, couponCode: "SPRING20", validUntil: "2026-04-30", isActive: true },
  { id: "cm2", businessId: "b1", title: "New Client Special", description: "First visit discount for new clients", discountPercent: 15, couponCode: "NEWCLIENT15", validUntil: "2026-12-31", isActive: true },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([
    { id: "c1", name: "Alex Johnson", email: "alex@example.com", role: "customer", phone: "+1 555-0101" },
    { id: "c2", name: "Maria Garcia", email: "maria@example.com", role: "customer", phone: "+1 555-0102" },
    { id: "o1", name: "Sarah Mitchell", email: "sarah@luxesalon.com", role: "owner", businessName: "Luxe Salon & Spa", businessCategory: "Salon" },
    { id: "o2", name: "Dr. James Lee", email: "james@healthfirst.com", role: "owner", businessName: "HealthFirst Clinic", businessCategory: "Clinic" },
  ]);
  const [businesses, setBusinesses] = useState<Business[]>(DEMO_BUSINESSES);
  const [services, setServices] = useState<Service[]>(DEMO_SERVICES);
  const [bookings, setBookings] = useState<Booking[]>(DEMO_BOOKINGS);
  const [campaigns, setCampaigns] = useState<Campaign[]>(DEMO_CAMPAIGNS);

  useEffect(() => {
    loadPersistedData();
  }, []);

  const loadPersistedData = async () => {
    try {
      const stored = await AsyncStorage.getItem("@app_state");
      if (stored) {
        const data = JSON.parse(stored);
        if (data.currentUser) setCurrentUser(data.currentUser);
        if (data.bookings) setBookings(data.bookings);
        if (data.services) setServices(data.services);
        if (data.campaigns) setCampaigns(data.campaigns);
      }
    } catch (_) {}
  };

  const persist = async (updates: Partial<AppState>) => {
    try {
      const existing = await AsyncStorage.getItem("@app_state");
      const current = existing ? JSON.parse(existing) : {};
      await AsyncStorage.setItem("@app_state", JSON.stringify({ ...current, ...updates }));
    } catch (_) {}
  };

  const login = (user: User) => {
    setCurrentUser(user);
    persist({ currentUser: user });
  };

  const logout = () => {
    setCurrentUser(null);
    AsyncStorage.removeItem("@app_state");
  };

  const addBooking = (booking: Booking) => {
    setBookings(prev => {
      const updated = [...prev, booking];
      persist({ bookings: updated });
      return updated;
    });
  };

  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings(prev => {
      const updated = prev.map(b => b.id === bookingId ? { ...b, status } : b);
      persist({ bookings: updated });
      return updated;
    });
  };

  const addService = (service: Service) => {
    setServices(prev => {
      const updated = [...prev, service];
      persist({ services: updated });
      return updated;
    });
  };

  const updateService = (service: Service) => {
    setServices(prev => {
      const updated = prev.map(s => s.id === service.id ? service : s);
      persist({ services: updated });
      return updated;
    });
  };

  const deleteService = (serviceId: string) => {
    setServices(prev => {
      const updated = prev.filter(s => s.id !== serviceId);
      persist({ services: updated });
      return updated;
    });
  };

  const addCampaign = (campaign: Campaign) => {
    setCampaigns(prev => {
      const updated = [...prev, campaign];
      persist({ campaigns: updated });
      return updated;
    });
  };

  const updateCampaign = (campaign: Campaign) => {
    setCampaigns(prev => {
      const updated = prev.map(c => c.id === campaign.id ? campaign : c);
      persist({ campaigns: updated });
      return updated;
    });
  };

  const deleteCampaign = (campaignId: string) => {
    setCampaigns(prev => {
      const updated = prev.filter(c => c.id !== campaignId);
      persist({ campaigns: updated });
      return updated;
    });
  };

  const getBookingsForBusiness = (businessId: string) =>
    bookings.filter(b => b.businessId === businessId);

  const getBookingsForCustomer = (customerId: string) =>
    bookings.filter(b => b.customerId === customerId);

  const getServicesForBusiness = (businessId: string) =>
    services.filter(s => s.businessId === businessId);

  const getBusinessRevenue = (businessId: string) => {
    const businessBookings = bookings.filter(
      b => b.businessId === businessId && (b.status === "completed" || b.status === "confirmed")
    );
    const total = businessBookings.reduce((sum, b) => sum + b.servicePrice, 0);
    const daily: Record<string, number> = {};
    const monthly: Record<string, number> = {};
    businessBookings.forEach(b => {
      daily[b.date] = (daily[b.date] || 0) + b.servicePrice;
      const month = b.date.substring(0, 7);
      monthly[month] = (monthly[month] || 0) + b.servicePrice;
    });
    return { total, daily, monthly };
  };

  return (
    <AppContext.Provider value={{
      currentUser, users, businesses, services, bookings, campaigns,
      login, logout, addBooking, updateBookingStatus,
      addService, updateService, deleteService,
      addCampaign, updateCampaign, deleteCampaign,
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
