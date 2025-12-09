import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Mail, ArrowLeft, Check } from 'lucide-react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useTheme } from '../../src/theme';
import { Button, Input, IconButton } from '../../src/components/common';
import { useAuthStore } from '../../src/store/authStore';

export default function SignInScreen() {
  const router = useRouter();
  const { colors, borderRadius } = useTheme();
  const { signInWithMagicLink } = useAuthStore();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSignIn = async () => {
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setError('');
    setLoading(true);

    const { error } = await signInWithMagicLink(email);

    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)/home');
  };

  if (sent) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Animated.View
          entering={FadeIn.duration(300)}
          style={styles.successContainer}
        >
          <View
            style={[
              styles.successIcon,
              { backgroundColor: colors.success },
            ]}
          >
            <Check size={48} color="#FFFFFF" />
          </View>
          <Text style={[styles.successTitle, { color: colors.foreground }]}>
            Check your email
          </Text>
          <Text style={[styles.successText, { color: colors.mutedForeground }]}>
            We've sent a magic link to
          </Text>
          <Text style={[styles.emailText, { color: colors.primary }]}>
            {email}
          </Text>
          <Text style={[styles.successHint, { color: colors.mutedForeground }]}>
            Click the link in the email to sign in
          </Text>

          <View style={styles.successActions}>
            <Button
              variant="outline"
              onPress={() => {
                setSent(false);
                setEmail('');
              }}
            >
              Use different email
            </Button>
          </View>
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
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
            <Text style={[styles.skipText, { color: colors.primary }]}>Skip</Text>
          </Pressable>
        </View>

        {/* Content */}
        <Animated.View
          entering={FadeInUp.duration(400).springify()}
          style={styles.content}
        >
          <View style={styles.logoContainer}>
            <View
              style={[
                styles.logo,
                { backgroundColor: colors.primary },
              ]}
            >
              <Text style={styles.logoText}>V</Text>
            </View>
          </View>

          <Text style={[styles.title, { color: colors.foreground }]}>
            Welcome to Voyagr
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Sign in to save your trips and sync across devices
          </Text>

          {/* Email Input */}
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
                setError('');
              }}
              error={error}
              leftIcon={<Mail size={20} color={colors.mutedForeground} />}
            />

            <Button
              onPress={handleSignIn}
              loading={loading}
              disabled={!email.trim()}
              fullWidth
            >
              Continue with Email
            </Button>

            <Text style={[styles.hint, { color: colors.mutedForeground }]}>
              We'll send you a magic link to sign in - no password needed
            </Text>
          </View>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.terms, { color: colors.mutedForeground }]}>
            By continuing, you agree to our{' '}
            <Text style={{ color: colors.primary }}>Terms of Service</Text> and{' '}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
  },
  form: {
    gap: 20,
  },
  hint: {
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  footer: {
    padding: 24,
    paddingBottom: 16,
  },
  terms: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  successText: {
    fontSize: 16,
    marginBottom: 4,
  },
  emailText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  successHint: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 32,
  },
  successActions: {
    width: '100%',
    maxWidth: 300,
  },
});
