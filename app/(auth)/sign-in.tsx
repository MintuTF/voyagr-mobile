import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Mail, ArrowLeft } from "lucide-react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useTheme } from "../../src/theme";
import { Button, Input, IconButton } from "../../src/components/common";

export default function SignInScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSignIn = () => {
    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (!password) {
      setError("Please enter a password");
      return;
    }

    setError("");
    setLoading(true);

    // Simulate sign in - navigate to home after a brief delay
    setTimeout(() => {
      setLoading(false);
      router.replace("/(tabs)/home");
    }, 500);
  };

  const handleSkip = () => {
    router.replace("/(tabs)/home");
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        {/* Header */}
        <View style={styles.header}>
          <IconButton
            icon={<ArrowLeft size={24} color={colors.foreground} />}
            variant="ghost"
            onPress={() => router.back()}
          />
          <Pressable onPress={handleSkip}>
            <Text style={[styles.skipText, { color: colors.primary }]}>
              Skip
            </Text>
          </Pressable>
        </View>

        {/* Content */}
        <Animated.View
          entering={FadeInUp.duration(400).springify()}
          style={styles.content}
        >
          <View style={styles.logoContainer}>
            <View style={[styles.logo, { backgroundColor: colors.primary }]}>
              <Text style={styles.logoText}>V</Text>
            </View>
          </View>

          <Text style={[styles.title, { color: colors.foreground }]}>
            Welcome to Voyagr
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Sign in to save your trips and sync across devices
          </Text>

          {/* Sign In Form */}
          <View style={styles.form}>
            <Input
              label="Email"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setError("");
              }}
              leftIcon={<Mail size={20} color={colors.mutedForeground} />}
            />

            <Input
              label="Password"
              placeholder="Enter your password"
              secureTextEntry
              autoCapitalize="none"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError("");
              }}
            />

            {error ? (
              <Text style={[styles.errorText, { color: colors.destructive }]}>
                {error}
              </Text>
            ) : null}

            <Button
              onPress={handleSignIn}
              loading={loading}
              disabled={!email.trim() || !password.trim()}
              fullWidth
            >
              Sign In
            </Button>
          </View>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.terms, { color: colors.mutedForeground }]}>
            By continuing, you agree to our{" "}
            <Text style={{ color: colors.primary }}>Terms of Service</Text> and{" "}
            <Text style={{ color: colors.primary }}>Privacy Policy</Text>
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  skipText: {
    fontSize: 16,
    fontWeight: "500",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 32,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 40,
  },
  form: {
    gap: 20,
  },
  errorText: {
    fontSize: 14,
    textAlign: "center",
    marginTop: -10,
  },
  footer: {
    padding: 24,
    paddingBottom: 16,
  },
  terms: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
});
