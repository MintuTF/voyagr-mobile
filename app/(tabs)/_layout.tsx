import React from "react";
import { Tabs } from "expo-router";
import { View, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Home,
  Map,
  MessageSquare,
  Briefcase,
  ShoppingBag,
} from "lucide-react-native";
import { useTheme } from "../../src/theme";

export default function TabLayout() {
  const { colors, shadows } = useTheme();
  const insets = useSafeAreaInsets();

  // Calculate proper bottom padding with safe area insets
  const bottomPadding =
    Platform.OS === "ios"
      ? Math.max(insets.bottom, 8) + 8 // Minimum 8px + safe area inset
      : Math.max(insets.bottom, 12); // Minimum 12px or safe area inset

  // Calculate tab bar height dynamically
  const tabBarHeight =
    Platform.OS === "ios"
      ? 60 + bottomPadding // Base height + bottom padding
      : 56 + bottomPadding; // Base height + bottom padding

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          ...shadows.sm,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 4,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Home size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          tabBarIcon: ({ color, size }) => (
            <Map size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: "AI Chat",
          tabBarIcon: ({ color, size }) => (
            <MessageSquare size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="trips"
        options={{
          title: "Trips",
          tabBarIcon: ({ color, size }) => (
            <Briefcase size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="marketplace"
        options={{
          title: "Shop",
          tabBarIcon: ({ color, size }) => (
            <ShoppingBag size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({});
