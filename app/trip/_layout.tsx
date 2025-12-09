import React from 'react';
import { Stack } from 'expo-router';
import { useTheme } from '../../src/theme';

export default function TripLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        presentation: 'modal',
        animation: 'slide_from_bottom',
      }}
    >
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
