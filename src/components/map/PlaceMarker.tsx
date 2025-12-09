import React, { memo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { Hotel, Utensils, Camera, Landmark, MapPin } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { CardType } from '../../types';

interface PlaceMarkerProps {
  id: string;
  coordinate: {
    latitude: number;
    longitude: number;
  };
  title: string;
  description?: string;
  type: CardType;
  isSelected?: boolean;
  onPress?: (id: string) => void;
}

const TYPE_ICONS: Record<CardType, typeof Hotel> = {
  hotel: Hotel,
  food: Utensils,
  activity: Camera,
  spot: Landmark,
  note: MapPin,
};

const TYPE_COLORS: Record<CardType, string> = {
  hotel: '#58A6C1',
  food: '#E8845E',
  activity: '#7C3AED',
  spot: '#10B981',
  note: '#71717A',
};

export const PlaceMarker = memo(function PlaceMarker({
  id,
  coordinate,
  title,
  description,
  type,
  isSelected = false,
  onPress,
}: PlaceMarkerProps) {
  const { colors } = useTheme();
  const Icon = TYPE_ICONS[type] || MapPin;
  const markerColor = TYPE_COLORS[type] || colors.primary;

  return (
    <Marker
      identifier={id}
      coordinate={coordinate}
      onPress={() => onPress?.(id)}
      tracksViewChanges={false}
    >
      <View style={styles.markerContainer}>
        <View
          style={[
            styles.marker,
            {
              backgroundColor: markerColor,
              borderColor: isSelected ? '#FFFFFF' : 'transparent',
              transform: [{ scale: isSelected ? 1.2 : 1 }],
            },
          ]}
        >
          <Icon size={16} color="#FFFFFF" />
        </View>
        <View style={[styles.markerArrow, { borderTopColor: markerColor }]} />
      </View>
      <Callout tooltip>
        <View style={[styles.callout, { backgroundColor: colors.card }]}>
          <Text style={[styles.calloutTitle, { color: colors.foreground }]} numberOfLines={1}>
            {title}
          </Text>
          {description && (
            <Text style={[styles.calloutDescription, { color: colors.mutedForeground }]} numberOfLines={2}>
              {description}
            </Text>
          )}
        </View>
      </Callout>
    </Marker>
  );
});

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
  },
  marker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  markerArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -2,
  },
  callout: {
    padding: 12,
    borderRadius: 8,
    minWidth: 150,
    maxWidth: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  calloutDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
});
