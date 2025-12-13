import React, { useState, useRef } from "react";
import { View, Text, StyleSheet, Dimensions, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { MapPin, Sparkles, Users, Calendar } from "lucide-react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useTheme } from "../../../src/theme";
import { Button } from "../../../src/components/common";

const { width } = Dimensions.get("window");

const ONBOARDING_SLIDES = [
  {
    id: "1",
    icon: Sparkles,
    title: "AI-Powered Trip Planning",
    description:
      "Let our AI assistant help you discover amazing places and create the perfect itinerary",
    color: "#58A6C1",
  },
  {
    id: "2",
    icon: MapPin,
    title: "Explore Anywhere",
    description:
      "Find hotels, restaurants, and activities in any destination around the world",
    color: "#E8845E",
  },
  {
    id: "3",
    icon: Calendar,
    title: "Organize Your Trip",
    description:
      "Use our intuitive board to organize and plan every detail of your journey",
    color: "#7C3AED",
  },
  {
    id: "4",
    icon: Users,
    title: "Travel Together",
    description:
      "Share your plans and collaborate with friends and family in real-time",
    color: "#10B981",
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors, borderRadius } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleGetStarted = () => {
    router.push("/(auth)/sign-in");
  };

  const renderSlide = ({
    item,
    index,
  }: {
    item: (typeof ONBOARDING_SLIDES)[0];
    index: number;
  }) => {
    const Icon = item.icon;

    return (
      <View style={[styles.slide, { width }]}>
        <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
          <Icon size={48} color="#FFFFFF" />
        </View>
        <Text style={[styles.slideTitle, { color: colors.foreground }]}>
          {item.title}
        </Text>
        <Text
          style={[styles.slideDescription, { color: colors.mutedForeground }]}
        >
          {item.description}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Text style={styles.logoText}>V</Text>
          </View>
          <Text style={[styles.appName, { color: colors.foreground }]}>
            Voyagr
          </Text>
        </View>
      </View>

      {/* Content Container */}
      <View style={styles.content}>
        {/* Slides */}
        <FlatList
          ref={flatListRef}
          data={ONBOARDING_SLIDES}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / width);
            setActiveIndex(index);
          }}
          bounces={false}
          decelerationRate="fast"
          snapToInterval={width}
          snapToAlignment="start"
          getItemLayout={(_, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
        />

        {/* Pagination */}
        <View style={styles.pagination}>
          {ONBOARDING_SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    index === activeIndex ? colors.primary : colors.border,
                  width: index === activeIndex ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>
      </View>

      {/* Actions */}
      {activeIndex === ONBOARDING_SLIDES.length - 1 && (
        <View style={styles.actions}>
          <Button onPress={handleGetStarted} fullWidth>
            Get Started
          </Button>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  appName: {
    fontSize: 20,
    fontWeight: "bold",
  },
  slide: {
    width: width,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
  },
  slideTitle: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
  },
  slideDescription: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingTop: 24,
    paddingBottom: 40,
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  actions: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
});
