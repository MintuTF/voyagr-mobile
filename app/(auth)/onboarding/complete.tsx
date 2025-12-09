import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useTheme } from '../../../src/theme';
import { Button } from '../../../src/components/common';

export default function CompleteScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        entering={FadeIn.duration(300)}
        style={styles.content}
      >
        <Animated.View
          entering={FadeInUp.delay(200).springify()}
          style={[styles.iconContainer, { backgroundColor: colors.success }]}
        >
          <Check size={48} color="#FFFFFF" />
        </Animated.View>

        <Animated.Text
          entering={FadeInUp.delay(400).springify()}
          style={[styles.title, { color: colors.foreground }]}
        >
          You're all set!
        </Animated.Text>

        <Animated.Text
          entering={FadeInUp.delay(500).springify()}
          style={[styles.subtitle, { color: colors.mutedForeground }]}
        >
          Start planning your next adventure with AI-powered recommendations
        </Animated.Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(700).springify()}
        style={styles.actions}
      >
        <Button
          onPress={() => router.replace('/(tabs)/home')}
          fullWidth
        >
          Start Exploring
        </Button>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280,
  },
  actions: {
    padding: 24,
  },
});
