import React, { useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { MapPin, Calendar, Users, X, Minus, Plus } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';
import { Button, IconButton } from '../common';
import { CreateTripData } from '../../types';

interface CreateTripSheetProps {
  isVisible: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTripData) => void;
  isLoading?: boolean;
}

export function CreateTripSheet({
  isVisible,
  onClose,
  onSubmit,
  isLoading = false,
}: CreateTripSheetProps) {
  const { colors, borderRadius } = useTheme();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['85%'], []);

  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  const handleClose = useCallback(() => {
    bottomSheetRef.current?.close();
    onClose();
  }, [onClose]);

  const handleSubmit = () => {
    if (!title.trim() || !destination.trim()) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    onSubmit({
      title: title.trim(),
      destination: {
        name: destination.trim(),
      },
      dates: {
        start: startDate || new Date().toISOString().split('T')[0],
        end: endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
      party: {
        adults,
        children,
        infants: 0,
      },
    });

    // Reset form
    setTitle('');
    setDestination('');
    setStartDate('');
    setEndDate('');
    setAdults(2);
    setChildren(0);
  };

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    []
  );

  const adjustCount = (
    setter: React.Dispatch<React.SetStateAction<number>>,
    delta: number,
    min = 0,
    max = 10
  ) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setter((prev) => Math.min(max, Math.max(min, prev + delta)));
  };

  if (!isVisible) return null;

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      onClose={handleClose}
      backdropComponent={renderBackdrop}
      enablePanDownToClose
      handleIndicatorStyle={{ backgroundColor: colors.mutedForeground, width: 40 }}
      backgroundStyle={{ backgroundColor: colors.card }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <BottomSheetView style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Create New Trip
            </Text>
            <IconButton
              icon={<X size={20} color={colors.foreground} />}
              variant="ghost"
              size="sm"
              onPress={handleClose}
            />
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Trip Name */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Trip Name
              </Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Tokyo Adventure"
                placeholderTextColor={colors.mutedForeground}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.muted,
                    color: colors.foreground,
                    borderRadius: borderRadius.md,
                  },
                ]}
              />
            </View>

            {/* Destination */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Destination
              </Text>
              <View
                style={[
                  styles.inputWithIcon,
                  {
                    backgroundColor: colors.muted,
                    borderRadius: borderRadius.md,
                  },
                ]}
              >
                <MapPin size={20} color={colors.mutedForeground} />
                <TextInput
                  value={destination}
                  onChangeText={setDestination}
                  placeholder="Where are you going?"
                  placeholderTextColor={colors.mutedForeground}
                  style={[styles.inputInner, { color: colors.foreground }]}
                />
              </View>
            </View>

            {/* Dates */}
            <View style={styles.row}>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={[styles.label, { color: colors.foreground }]}>
                  Start Date
                </Text>
                <View
                  style={[
                    styles.inputWithIcon,
                    {
                      backgroundColor: colors.muted,
                      borderRadius: borderRadius.md,
                    },
                  ]}
                >
                  <Calendar size={18} color={colors.mutedForeground} />
                  <TextInput
                    value={startDate}
                    onChangeText={setStartDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.mutedForeground}
                    style={[styles.inputInner, { color: colors.foreground }]}
                  />
                </View>
              </View>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={[styles.label, { color: colors.foreground }]}>
                  End Date
                </Text>
                <View
                  style={[
                    styles.inputWithIcon,
                    {
                      backgroundColor: colors.muted,
                      borderRadius: borderRadius.md,
                    },
                  ]}
                >
                  <Calendar size={18} color={colors.mutedForeground} />
                  <TextInput
                    value={endDate}
                    onChangeText={setEndDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.mutedForeground}
                    style={[styles.inputInner, { color: colors.foreground }]}
                  />
                </View>
              </View>
            </View>

            {/* Party Size */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Travelers
              </Text>
              <View style={styles.countersRow}>
                {/* Adults */}
                <View style={styles.counter}>
                  <View style={styles.counterLabel}>
                    <Users size={18} color={colors.mutedForeground} />
                    <Text style={[styles.counterText, { color: colors.foreground }]}>
                      Adults
                    </Text>
                  </View>
                  <View style={styles.counterControls}>
                    <Pressable
                      onPress={() => adjustCount(setAdults, -1, 1)}
                      style={[
                        styles.counterButton,
                        { backgroundColor: colors.muted },
                      ]}
                    >
                      <Minus size={16} color={colors.foreground} />
                    </Pressable>
                    <Text style={[styles.counterValue, { color: colors.foreground }]}>
                      {adults}
                    </Text>
                    <Pressable
                      onPress={() => adjustCount(setAdults, 1)}
                      style={[
                        styles.counterButton,
                        { backgroundColor: colors.muted },
                      ]}
                    >
                      <Plus size={16} color={colors.foreground} />
                    </Pressable>
                  </View>
                </View>

                {/* Children */}
                <View style={styles.counter}>
                  <View style={styles.counterLabel}>
                    <Users size={18} color={colors.mutedForeground} />
                    <Text style={[styles.counterText, { color: colors.foreground }]}>
                      Children
                    </Text>
                  </View>
                  <View style={styles.counterControls}>
                    <Pressable
                      onPress={() => adjustCount(setChildren, -1)}
                      style={[
                        styles.counterButton,
                        { backgroundColor: colors.muted },
                      ]}
                    >
                      <Minus size={16} color={colors.foreground} />
                    </Pressable>
                    <Text style={[styles.counterValue, { color: colors.foreground }]}>
                      {children}
                    </Text>
                    <Pressable
                      onPress={() => adjustCount(setChildren, 1)}
                      style={[
                        styles.counterButton,
                        { backgroundColor: colors.muted },
                      ]}
                    >
                      <Plus size={16} color={colors.foreground} />
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Submit Button */}
          <View style={styles.footer}>
            <Button
              onPress={handleSubmit}
              loading={isLoading}
              disabled={!title.trim() || !destination.trim()}
              fullWidth
            >
              Create Trip
            </Button>
          </View>
        </BottomSheetView>
      </KeyboardAvoidingView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  form: {
    gap: 20,
  },
  field: {},
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    height: 48,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    paddingHorizontal: 12,
    gap: 10,
  },
  inputInner: {
    flex: 1,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  countersRow: {
    flexDirection: 'row',
    gap: 16,
  },
  counter: {
    flex: 1,
  },
  counterLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  counterText: {
    fontSize: 14,
  },
  counterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counterButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterValue: {
    fontSize: 18,
    fontWeight: '600',
    minWidth: 32,
    textAlign: 'center',
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 20,
  },
});
