import { GOOGLE_MAPS_API_KEY } from '@/constants/config';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  GooglePlacesAutocomplete,
  type GooglePlaceData,
  type GooglePlaceDetail,
} from 'react-native-google-places-autocomplete';

export type DeliveryAddressSelection = {
  address: string;
  latitude: number;
  longitude: number;
};

type Props = {
  onSelect: (selection: DeliveryAddressSelection) => void;
  placeholder?: string;
};

/**
 * Google Places address picker — returns formatted address + lat/lng.
 * Parent should keep z-index above following fields so the dropdown overlays cleanly.
 */
export function DeliveryAddressAutocomplete({
  onSelect,
  placeholder = 'Start typing your address…',
}: Props) {
  const query = useMemo(
    () => ({
      key: GOOGLE_MAPS_API_KEY,
      language: 'en',
      components: 'country:ca',
      types: 'address',
    }),
    [],
  );

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <View style={styles.missingKey}>
        <Text style={styles.missingKeyText}>
          Set EXPO_PUBLIC_GOOGLE_MAPS_API_KEY in mobile/.env to enable address
          autocomplete.
        </Text>
      </View>
    );
  }

  return (
    <GooglePlacesAutocomplete
      placeholder={placeholder}
      fetchDetails
      enablePoweredByContainer={false}
      debounce={300}
      minLength={3}
      keepResultsAfterBlur={false}
      keyboardShouldPersistTaps="handled"
      listViewDisplayed="auto"
      disableScroll={false}
      nearbyPlacesAPI="GooglePlacesSearch"
      onPress={(data: GooglePlaceData, details: GooglePlaceDetail | null) => {
        const address =
          details?.formatted_address?.trim() ||
          data.description?.trim() ||
          '';
        const latitude = details?.geometry?.location?.lat;
        const longitude = details?.geometry?.location?.lng;

        if (
          !address ||
          typeof latitude !== 'number' ||
          typeof longitude !== 'number' ||
          !Number.isFinite(latitude) ||
          !Number.isFinite(longitude)
        ) {
          return;
        }

        onSelect({ address, latitude, longitude });
      }}
      textInputProps={{
        placeholderTextColor: '#8A8A8A',
        returnKeyType: 'search',
        clearButtonMode: 'while-editing',
      }}
      query={query}
      flatListProps={{
        keyboardShouldPersistTaps: 'handled',
        nestedScrollEnabled: true,
        keyExtractor: (_item, index) => String(index),
      }}
      styles={{
        container: styles.container,
        textInputContainer: styles.textInputContainer,
        textInput: styles.textInput,
        listView: styles.listView,
        row: styles.row,
        separator: styles.separator,
        description: styles.description,
        predefinedPlacesDescription: styles.description,
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 0,
    zIndex: 20,
  },
  textInputContainer: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderBottomWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  textInput: {
    backgroundColor: '#FFF9F5',
    borderWidth: 1,
    borderColor: '#F0E6DE',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    height: 52,
    fontSize: 16,
    color: '#1A1A1A',
    marginBottom: 0,
  },
  listView: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0E6DE',
    borderRadius: 12,
    marginTop: 6,
    maxHeight: 220,
    elevation: 6,
    shadowColor: '#1A1A1A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    zIndex: 30,
    position: 'absolute',
    left: 0,
    right: 0,
    top: 56,
  },
  row: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#F0E6DE',
  },
  description: {
    fontSize: 14,
    color: '#1A1A1A',
    lineHeight: 20,
  },
  missingKey: {
    backgroundColor: '#FFF3E8',
    borderWidth: 1,
    borderColor: '#F0D0B8',
    borderRadius: 12,
    padding: 14,
  },
  missingKeyText: {
    fontSize: 13,
    color: '#8A4B1A',
    lineHeight: 18,
  },
});
