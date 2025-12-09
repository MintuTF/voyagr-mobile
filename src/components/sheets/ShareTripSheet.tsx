import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Share,
  Platform,
  Alert,
} from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import {
  X,
  Link2,
  Copy,
  MessageCircle,
  Mail,
  Twitter,
  Facebook,
  Check,
  QrCode,
  Users,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '../../theme';
import { Button, IconButton, Badge } from '../common';
import { Trip } from '../../types';

interface ShareTripSheetProps {
  trip: Trip | null;
  isVisible: boolean;
  onClose: () => void;
}

const SHARE_OPTIONS = [
  { id: 'copy', label: 'Copy Link', icon: Copy },
  { id: 'message', label: 'Message', icon: MessageCircle },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'twitter', label: 'Twitter', icon: Twitter },
  { id: 'facebook', label: 'Facebook', icon: Facebook },
];

export function ShareTripSheet({
  trip,
  isVisible,
  onClose,
}: ShareTripSheetProps) {
  const { colors, borderRadius, shadows } = useTheme();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['50%'], []);
  const [copied, setCopied] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(null);

  const handleClose = useCallback(() => {
    bottomSheetRef.current?.close();
    onClose();
  }, [onClose]);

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

  const generateShareLink = () => {
    // In production, this would call an API to generate a unique share link
    const baseUrl = 'https://voyagr.app/trip';
    return `${baseUrl}/${trip?.id}`;
  };

  const handleCopyLink = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const link = shareLink || generateShareLink();
    setShareLink(link);

    await Clipboard.setStringAsync(link);
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleShare = async (platform: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const link = shareLink || generateShareLink();
    setShareLink(link);

    const message = `Check out my trip: ${trip?.title} to ${trip?.destination.name}! ${link}`;

    try {
      if (platform === 'copy') {
        await handleCopyLink();
        return;
      }

      // Use native share for all platforms
      const result = await Share.share({
        message,
        url: link, // iOS only
        title: `${trip?.title} - Voyagr Trip`,
      });

      if (result.action === Share.sharedAction) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      Alert.alert('Error', 'Could not share trip. Please try again.');
    }
  };

  const handleNativeShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const link = shareLink || generateShareLink();
    const message = `Check out my trip: ${trip?.title} to ${trip?.destination.name}!`;

    try {
      await Share.share({
        message: Platform.OS === 'ios' ? message : `${message} ${link}`,
        url: Platform.OS === 'ios' ? link : undefined,
        title: `${trip?.title} - Voyagr Trip`,
      });
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  if (!isVisible || !trip) return null;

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
      <BottomSheetView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Share Trip
          </Text>
          <IconButton
            icon={<X size={20} color={colors.foreground} />}
            variant="ghost"
            size="sm"
            onPress={handleClose}
          />
        </View>

        {/* Trip Preview */}
        <View style={[styles.tripPreview, { backgroundColor: colors.muted, borderRadius: borderRadius.lg }]}>
          <View style={styles.tripInfo}>
            <Text style={[styles.tripTitle, { color: colors.foreground }]}>
              {trip.title}
            </Text>
            <Text style={[styles.tripDestination, { color: colors.mutedForeground }]}>
              {trip.destination.name}
            </Text>
          </View>
          <Badge variant="primary" size="sm">
            <Users size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
            {trip.party.adults + trip.party.children}
          </Badge>
        </View>

        {/* Share Link */}
        <View style={styles.linkSection}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            Share Link
          </Text>
          <View
            style={[
              styles.linkContainer,
              {
                backgroundColor: colors.muted,
                borderRadius: borderRadius.md,
              },
            ]}
          >
            <Link2 size={18} color={colors.mutedForeground} />
            <Text
              style={[styles.linkText, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {shareLink || `voyagr.app/trip/${trip.id.substring(0, 8)}...`}
            </Text>
            <Pressable
              onPress={handleCopyLink}
              style={[
                styles.copyButton,
                {
                  backgroundColor: copied ? colors.success : colors.primary,
                  borderRadius: borderRadius.sm,
                },
              ]}
            >
              {copied ? (
                <Check size={16} color="#FFFFFF" />
              ) : (
                <Copy size={16} color="#FFFFFF" />
              )}
            </Pressable>
          </View>
        </View>

        {/* Share Options */}
        <View style={styles.shareOptions}>
          {SHARE_OPTIONS.map(({ id, label, icon: Icon }) => (
            <Pressable
              key={id}
              onPress={() => handleShare(id)}
              style={styles.shareOption}
            >
              <View
                style={[
                  styles.shareIconContainer,
                  {
                    backgroundColor: colors.muted,
                    borderRadius: borderRadius.full,
                  },
                ]}
              >
                <Icon size={22} color={colors.foreground} />
              </View>
              <Text style={[styles.shareLabel, { color: colors.foreground }]}>
                {label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Native Share Button */}
        <View style={styles.footer}>
          <Button
            onPress={handleNativeShare}
            fullWidth
            leftIcon={<Link2 size={18} color="#FFFFFF" />}
          >
            More Sharing Options
          </Button>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  tripPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 20,
  },
  tripInfo: {
    flex: 1,
  },
  tripTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  tripDestination: {
    fontSize: 14,
    marginTop: 2,
  },
  linkSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  linkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
  },
  linkText: {
    flex: 1,
    fontSize: 14,
  },
  copyButton: {
    padding: 8,
  },
  shareOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  shareOption: {
    alignItems: 'center',
    gap: 8,
  },
  shareIconContainer: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareLabel: {
    fontSize: 12,
  },
  footer: {
    marginTop: 'auto',
  },
});
