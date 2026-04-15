import { BlurView } from "expo-blur";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { Icon, Label, NativeTabs } from "expo-router/unstable-native-tabs";
import { SymbolView } from "expo-symbols";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View, useColorScheme } from "react-native";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function NativeTabLayout({ role }: { role: string }) {
  if (role === "super_admin") {
    return (
      <NativeTabs>
        <NativeTabs.Trigger name="super-admin">
          <Icon sf={{ default: "shield", selected: "shield.fill" }} />
          <Label>Platform</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="profile">
          <Icon sf={{ default: "person", selected: "person.fill" }} />
          <Label>Profile</Label>
        </NativeTabs.Trigger>
      </NativeTabs>
    );
  }
  if (role === "admin") {
    return (
      <NativeTabs>
        <NativeTabs.Trigger name="owner-dashboard">
          <Icon sf={{ default: "chart.bar", selected: "chart.bar.fill" }} />
          <Label>Dashboard</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="owner-services">
          <Icon sf={{ default: "list.bullet", selected: "list.bullet.fill" }} />
          <Label>Services</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="owner-campaigns">
          <Icon sf={{ default: "tag", selected: "tag.fill" }} />
          <Label>Campaigns</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="profile">
          <Icon sf={{ default: "person", selected: "person.fill" }} />
          <Label>Profile</Label>
        </NativeTabs.Trigger>
      </NativeTabs>
    );
  }
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: "house", selected: "house.fill" }} />
        <Label>Home</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="explore">
        <Icon sf={{ default: "magnifyingglass", selected: "magnifyingglass" }} />
        <Label>Explore</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="bookings">
        <Icon sf={{ default: "calendar", selected: "calendar.fill" }} />
        <Label>Bookings</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <Icon sf={{ default: "person", selected: "person.fill" }} />
        <Label>Profile</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout({ role }: { role: string }) {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  const tabHeaderColor = role === "super_admin" ? "#BF360C" : colors.primary;

  const tabBarStyle = {
    position: "absolute" as const,
    backgroundColor: isIOS ? "transparent" : colors.tabBar,
    borderTopWidth: isWeb ? 1 : 0,
    borderTopColor: colors.border,
    elevation: 0,
    ...(isWeb ? { height: 84 } : {}),
  };

  const screenOptions = {
    tabBarActiveTintColor: tabHeaderColor,
    tabBarInactiveTintColor: colors.mutedForeground,
    headerShown: false,
    tabBarStyle,
    tabBarBackground: () =>
      isIOS ? (
        <BlurView intensity={100} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
      ) : isWeb ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.tabBar }]} />
      ) : null,
  };

  const ALL_HIDDEN = [
    { name: "index" }, { name: "explore" }, { name: "bookings" },
    { name: "owner-dashboard" }, { name: "owner-services" }, { name: "owner-campaigns" },
    { name: "super-admin" }, { name: "profile" },
  ];

  const hiddenScreenOptions = { href: null as null };

  if (role === "super_admin") {
    return (
      <Tabs screenOptions={screenOptions}>
        <Tabs.Screen
          name="super-admin"
          options={{
            title: "Platform",
            tabBarIcon: ({ color }) =>
              isIOS ? <SymbolView name="shield" tintColor={color} size={24} /> : <Feather name="shield" size={22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color }) =>
              isIOS ? <SymbolView name="person" tintColor={color} size={24} /> : <Feather name="user" size={22} color={color} />,
          }}
        />
        <Tabs.Screen name="index" options={hiddenScreenOptions} />
        <Tabs.Screen name="explore" options={hiddenScreenOptions} />
        <Tabs.Screen name="bookings" options={hiddenScreenOptions} />
        <Tabs.Screen name="owner-dashboard" options={hiddenScreenOptions} />
        <Tabs.Screen name="owner-services" options={hiddenScreenOptions} />
        <Tabs.Screen name="owner-campaigns" options={hiddenScreenOptions} />
      </Tabs>
    );
  }

  if (role === "admin") {
    return (
      <Tabs screenOptions={screenOptions}>
        <Tabs.Screen
          name="owner-dashboard"
          options={{
            title: "Dashboard",
            tabBarIcon: ({ color }) =>
              isIOS ? <SymbolView name="chart.bar" tintColor={color} size={24} /> : <Feather name="bar-chart-2" size={22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="owner-services"
          options={{
            title: "Services",
            tabBarIcon: ({ color }) =>
              isIOS ? <SymbolView name="list.bullet" tintColor={color} size={24} /> : <Feather name="list" size={22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="owner-campaigns"
          options={{
            title: "Campaigns",
            tabBarIcon: ({ color }) =>
              isIOS ? <SymbolView name="tag" tintColor={color} size={24} /> : <Feather name="tag" size={22} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color }) =>
              isIOS ? <SymbolView name="person" tintColor={color} size={24} /> : <Feather name="user" size={22} color={color} />,
          }}
        />
        <Tabs.Screen name="index" options={hiddenScreenOptions} />
        <Tabs.Screen name="explore" options={hiddenScreenOptions} />
        <Tabs.Screen name="bookings" options={hiddenScreenOptions} />
        <Tabs.Screen name="super-admin" options={hiddenScreenOptions} />
      </Tabs>
    );
  }

  return (
    <Tabs screenOptions={screenOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) =>
            isIOS ? <SymbolView name="house" tintColor={color} size={24} /> : <Feather name="home" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          tabBarIcon: ({ color }) =>
            isIOS ? <SymbolView name="magnifyingglass" tintColor={color} size={24} /> : <Feather name="search" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: "Bookings",
          tabBarIcon: ({ color }) =>
            isIOS ? <SymbolView name="calendar" tintColor={color} size={24} /> : <Feather name="calendar" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) =>
            isIOS ? <SymbolView name="person" tintColor={color} size={24} /> : <Feather name="user" size={22} color={color} />,
        }}
      />
      <Tabs.Screen name="owner-dashboard" options={hiddenScreenOptions} />
      <Tabs.Screen name="owner-services" options={hiddenScreenOptions} />
      <Tabs.Screen name="owner-campaigns" options={hiddenScreenOptions} />
      <Tabs.Screen name="super-admin" options={hiddenScreenOptions} />
    </Tabs>
  );
}

export default function TabLayout() {
  const { currentUser } = useApp();
  const role = currentUser?.role ?? "user";

  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout role={role} />;
  }
  return <ClassicTabLayout role={role} />;
}
