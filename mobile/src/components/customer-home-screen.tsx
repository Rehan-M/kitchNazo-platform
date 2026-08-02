import { AuthSessionButton } from '@/components/auth-session-button';
import { CartButton } from '@/components/cart-button';
import { KitchenCard } from '@/components/kitchen-card';
import { KitchenWebMap } from '@/components/kitchen-web-map';
import { MapKitchenCard } from '@/components/map-kitchen-card';
import {
  AVAILABLE_KITCHENS,
  FOOD_TYPES,
  HAMILTON_CENTER,
  KITCHEN_TYPES,
  kitchenMatchesKitchenType,
  kitchenServesFoodType,
} from '@/constants/kitchen-catalog';
import { useStorefrontKitchens } from '@/hooks/useStorefrontKitchens';
import { fetchCustomerProfile } from '@/lib/customer-profile-api';
import {
  filterKitchensByRadius,
  getDistanceKm,
} from '@/utils/geo';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type DiscoveryFilters = {
  foodType: string;
  kitchenType: string;
};

const DEFAULT_FILTERS: DiscoveryFilters = {
  foodType: 'All',
  kitchenType: 'All',
};

const RADIUS_OPTIONS_KM = [10, 25, 50, 100] as const;

const GOOGLE_MAPS_API_KEY =
  (
    Constants.expoConfig?.android?.config?.googleMaps?.apiKey as string | undefined
  ) ||
  (
    Constants.expoConfig?.plugins?.find(
      (plugin) => Array.isArray(plugin) && plugin[0] === 'react-native-maps',
    ) as [string, { androidGoogleMapsApiKey?: string }] | undefined
  )?.[1]?.androidGoogleMapsApiKey ||
  'AIzaSyBrZGwo0gHUyIW484RiFtO6-zehkkkY2ec';

export default function CustomerHomeScreen() {
  // Home discovery — group join lives on /join-group-order.
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<DiscoveryFilters>(DEFAULT_FILTERS);
  const [radiusKm, setRadiusKm] = useState<(typeof RADIUS_OPTIONS_KM)[number]>(25);
  const [selectedKitchenId, setSelectedKitchenId] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [deviceLocation, setDeviceLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [savedLocation, setSavedLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isLocating, setIsLocating] = useState(true);
  const router = useRouter();
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();

  const { kitchens: catalogKitchens } = useStorefrontKitchens(AVAILABLE_KITCHENS);

  const displayName =
    user?.firstName?.trim() ||
    user?.fullName?.split(' ')[0] ||
    user?.primaryEmailAddress?.emailAddress?.split('@')[0] ||
    'there';

  // Prefer saved profile coords → device GPS → Hamilton fallback.
  const mapCenter = savedLocation ?? deviceLocation ?? HAMILTON_CENTER;

  useEffect(() => {
    let cancelled = false;

    async function loadSavedProfileLocation() {
      if (!isSignedIn) {
        setSavedLocation(null);
        return;
      }

      try {
        const profile = await fetchCustomerProfile(getToken);
        if (
          cancelled ||
          !profile ||
          profile.latitude == null ||
          profile.longitude == null
        ) {
          return;
        }

        setSavedLocation({
          latitude: profile.latitude,
          longitude: profile.longitude,
        });
      } catch {
        // Profile may not exist yet — fall back to GPS / Hamilton.
      }
    }

    void loadSavedProfileLocation();

    return () => {
      cancelled = true;
    };
  }, [getToken, isSignedIn]);

  useEffect(() => {
    let cancelled = false;

    async function loadUserLocation() {
      setIsLocating(true);

      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          return;
        }

        // Emulators can hang forever on getCurrentPosition — race with a hard timeout.
        const position = await Promise.race([
          Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          }),
          new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('location-timeout')), 8_000);
          }),
        ]);

        if (!cancelled) {
          setDeviceLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        }
      } catch {
        // Fall back to saved profile / Hamilton — never block the UI.
      } finally {
        if (!cancelled) {
          setIsLocating(false);
        }
      }
    }

    void loadUserLocation();

    return () => {
      cancelled = true;
    };
  }, []);

  const nearbyKitchens = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = catalogKitchens.filter((kitchen) => {
      const matchesSearch =
        !query ||
        kitchen.name.toLowerCase().includes(query) ||
        kitchen.tags.toLowerCase().includes(query);

      const matchesFoodType = kitchenServesFoodType(kitchen, filters.foodType);
      const matchesKitchenType = kitchenMatchesKitchenType(kitchen, filters.kitchenType);

      return matchesSearch && matchesFoodType && matchesKitchenType;
    });

    const inRadius = filterKitchensByRadius(filtered, mapCenter, radiusKm);

    return [...inRadius].sort(
      (left, right) =>
        getDistanceKm(mapCenter, left.location) -
        getDistanceKm(mapCenter, right.location),
    );
  }, [mapCenter, searchQuery, filters, catalogKitchens, radiusKm]);

  useEffect(() => {
    if (
      selectedKitchenId &&
      !nearbyKitchens.some((kitchen) => kitchen.id === selectedKitchenId)
    ) {
      setSelectedKitchenId(null);
    }
  }, [nearbyKitchens, selectedKitchenId]);

  useEffect(() => {
    if (viewMode === 'map') {
      setMapReady(false);
      setMapError(null);
    }
  }, [viewMode, radiusKm, mapCenter.latitude, mapCenter.longitude]);

  const openKitchenMenu = (kitchenId: string) => {
    router.push({
      pathname: '/kitchen/[id]',
      params: { id: kitchenId },
    });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topSection}>
        <View style={styles.header}>
          <View style={styles.headerTextBlock}>
            <Text style={styles.title}>KitcheNazo</Text>
            {isSignedIn ? (
              <Text style={styles.subtitle}>Welcome back, {displayName}!</Text>
            ) : (
              <Text style={styles.subtitle}>What are you craving today?</Text>
            )}
            <TouchableOpacity
              style={styles.joinGroupLink}
              activeOpacity={0.85}
              onPress={() => router.push('/join-group-order')}>
              <Text style={styles.joinGroupLinkText}>Join a Group Order</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.headerActions}>
            <View style={styles.headerTopRow}>
              <CartButton />
              <AuthSessionButton />
            </View>
            <TouchableOpacity
              style={styles.ordersButton}
              activeOpacity={0.85}
              onPress={() => router.push('/orders')}>
              <Text style={styles.ordersButtonText}>Orders</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#8A8A8A" style={styles.searchIcon} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search kitchens..."
            placeholderTextColor="#8A8A8A"
            style={styles.searchInput}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={20} color="#B0B0B0" />
            </TouchableOpacity>
          ) : null}
        </View>

        <Text style={styles.menuSectionLabel}>Food Types</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          nestedScrollEnabled
          contentContainerStyle={styles.foodTypeRow}>
          <TouchableOpacity
            style={[
              styles.foodTypeCard,
              filters.foodType === 'All' && styles.foodTypeCardActive,
            ]}
            activeOpacity={0.85}
            onPress={() => setFilters((prev) => ({ ...prev, foodType: 'All' }))}>
            <Text style={styles.foodTypeIcon}>🍽️</Text>
            <Text
              style={[
                styles.foodTypeLabel,
                filters.foodType === 'All' && styles.foodTypeLabelActive,
              ]}>
              All
            </Text>
          </TouchableOpacity>

          {FOOD_TYPES.map((foodType) => {
            const isActive = filters.foodType === foodType.name;

            return (
              <TouchableOpacity
                key={foodType.name}
                style={[styles.foodTypeCard, isActive && styles.foodTypeCardActive]}
                activeOpacity={0.85}
                onPress={() =>
                  setFilters((prev) => ({ ...prev, foodType: foodType.name }))
                }>
                <Text style={styles.foodTypeIcon}>{foodType.icon}</Text>
                <Text
                  style={[
                    styles.foodTypeLabel,
                    isActive && styles.foodTypeLabelActive,
                  ]}>
                  {foodType.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={styles.menuSectionLabel}>Kitchen Types</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          nestedScrollEnabled
          contentContainerStyle={styles.kitchenTypeRow}>
          <TouchableOpacity
            style={[
              styles.kitchenTypePill,
              filters.kitchenType === 'All' && styles.kitchenTypePillActive,
            ]}
            activeOpacity={0.85}
            onPress={() => setFilters((prev) => ({ ...prev, kitchenType: 'All' }))}>
            <Text
              style={[
                styles.kitchenTypePillText,
                filters.kitchenType === 'All' && styles.kitchenTypePillTextActive,
              ]}>
              All
            </Text>
          </TouchableOpacity>

          {KITCHEN_TYPES.map((kitchenType) => {
            const isActive = filters.kitchenType === kitchenType;

            return (
              <TouchableOpacity
                key={kitchenType}
                style={[
                  styles.kitchenTypePill,
                  isActive && styles.kitchenTypePillActive,
                ]}
                activeOpacity={0.85}
                onPress={() =>
                  setFilters((prev) => ({ ...prev, kitchenType }))
                }>
                <Text
                  style={[
                    styles.kitchenTypePillText,
                    isActive && styles.kitchenTypePillTextActive,
                  ]}>
                  {kitchenType}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.toggle}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              viewMode === 'list' && styles.toggleButtonActive,
            ]}
            activeOpacity={0.85}
            onPress={() => setViewMode('list')}>
            <Text
              style={[
                styles.toggleText,
                viewMode === 'list' && styles.toggleTextActive,
              ]}>
              List
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.toggleButton,
              viewMode === 'map' && styles.toggleButtonActive,
            ]}
            activeOpacity={0.85}
            onPress={() => setViewMode('map')}>
            <Text
              style={[
                styles.toggleText,
                viewMode === 'map' && styles.toggleTextActive,
              ]}>
              Map
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.contentArea}>
        {viewMode === 'map' ? (
          <View style={styles.mapMode}>
            <View style={styles.mapPane}>
              <KitchenWebMap
                kitchens={nearbyKitchens}
                center={mapCenter}
                radiusKm={radiusKm}
                selectedKitchenId={selectedKitchenId}
                apiKey={GOOGLE_MAPS_API_KEY}
                onMapReady={() => {
                  setMapReady(true);
                  setMapError(null);
                }}
                onMapError={(message) => {
                  setMapReady(true);
                  setMapError(message);
                }}
                onSelectKitchen={setSelectedKitchenId}
                onOpenKitchen={openKitchenMenu}
              />

              {mapError ? (
                <View style={styles.mapErrorBanner}>
                  <Text style={styles.mapErrorText}>{mapError}</Text>
                </View>
              ) : null}

              <View style={styles.mapToolbar}>
                <Text style={styles.radiusLabel}>Within {radiusKm} km</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.radiusRow}>
                  {RADIUS_OPTIONS_KM.map((option) => {
                    const active = radiusKm === option;
                    return (
                      <TouchableOpacity
                        key={option}
                        style={[styles.radiusChip, active && styles.radiusChipActive]}
                        activeOpacity={0.85}
                        onPress={() => setRadiusKm(option)}>
                        <Text
                          style={[
                            styles.radiusChipText,
                            active && styles.radiusChipTextActive,
                          ]}>
                          {option} km
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.legendDotOpen]} />
                  <Text style={styles.legendText}>Open</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.legendDotClosed]} />
                  <Text style={styles.legendText}>Closed</Text>
                </View>
              </View>

              {isLocating || !mapReady ? (
                <View style={styles.mapLoadingOverlay} pointerEvents="none">
                  <ActivityIndicator size="large" color="#E85D04" />
                  <Text style={styles.mapLoadingText}>
                    {isLocating ? 'Finding nearby kitchens…' : 'Loading map…'}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.mapStrip}>
              <Text style={styles.mapStripTitle}>
                Kitchens in view · {nearbyKitchens.length}
              </Text>
              {nearbyKitchens.length === 0 ? (
                <View style={styles.mapEmpty}>
                  <Text style={styles.mapEmptyText}>
                    No kitchens in this area. Try expanding the radius or clearing filters.
                  </Text>
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.mapStripContent}>
                  {nearbyKitchens.map((kitchen) => (
                    <MapKitchenCard
                      key={kitchen.id}
                      kitchen={kitchen}
                      selected={selectedKitchenId === kitchen.id}
                      onPress={() => {
                        setSelectedKitchenId(kitchen.id);
                        openKitchenMenu(kitchen.id);
                      }}
                    />
                  ))}
                </ScrollView>
              )}
            </View>
          </View>
        ) : (
          <ScrollView
            style={styles.listScroll}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}>
            <Text style={styles.listSubtitle}>
              {nearbyKitchens.length} kitchen{nearbyKitchens.length === 1 ? '' : 's'} within{' '}
              {radiusKm} km
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.radiusRowList}>
              {RADIUS_OPTIONS_KM.map((option) => {
                const active = radiusKm === option;
                return (
                  <TouchableOpacity
                    key={option}
                    style={[styles.radiusChip, active && styles.radiusChipActive]}
                    activeOpacity={0.85}
                    onPress={() => setRadiusKm(option)}>
                    <Text
                      style={[
                        styles.radiusChipText,
                        active && styles.radiusChipTextActive,
                      ]}>
                      {option} km
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <View style={styles.feed}>
              {nearbyKitchens.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="restaurant-outline" size={40} color="#C4B8AE" />
                  <Text style={styles.emptyStateTitle}>No kitchens found</Text>
                  <Text style={styles.emptyStateText}>
                    Try a different search, food type, kitchen type, or expand the radius.
                  </Text>
                </View>
              ) : (
                nearbyKitchens.map((kitchen) => (
                  <KitchenCard key={kitchen.id} kitchen={kitchen} />
                ))
              )}
            </View>
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFF9F5',
  },
  topSection: {
    paddingHorizontal: 20,
    paddingTop: 64,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  headerTextBlock: {
    flex: 1,
  },
  headerActions: {
    alignItems: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ordersButton: {
    backgroundColor: '#FFF1E8',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  ordersButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E85D04',
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1A1A1A',
    letterSpacing: -0.8,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 17,
    color: '#5C5C5C',
    lineHeight: 24,
  },
  joinGroupLink: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingVertical: 2,
  },
  joinGroupLinkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E85D04',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A1A',
    padding: 0,
  },
  menuSectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#8A8A8A',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  foodTypeRow: {
    gap: 8,
    paddingBottom: 12,
    paddingRight: 4,
  },
  foodTypeCard: {
    width: 54,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8DDD4',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  foodTypeCardActive: {
    backgroundColor: '#E85D04',
    borderColor: '#E85D04',
    shadowColor: '#E85D04',
    shadowOpacity: 0.2,
    elevation: 3,
  },
  foodTypeIcon: {
    fontSize: 24,
    lineHeight: 26,
    marginBottom: 2,
  },
  foodTypeLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#5C5C5C',
    textAlign: 'center',
  },
  foodTypeLabelActive: {
    color: '#FFFFFF',
  },
  kitchenTypeRow: {
    gap: 12,
    paddingBottom: 16,
    paddingRight: 4,
  },
  kitchenTypePill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0E6DE',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  kitchenTypePillActive: {
    backgroundColor: '#E85D04',
    borderColor: '#E85D04',
    shadowColor: '#E85D04',
    shadowOpacity: 0.22,
    elevation: 4,
  },
  kitchenTypePillText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5C5C5C',
  },
  kitchenTypePillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  toggle: {
    flexDirection: 'row',
    backgroundColor: '#F0E6DE',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  toggleText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8A8A8A',
  },
  toggleTextActive: {
    color: '#E85D04',
    fontWeight: '700',
  },
  contentArea: {
    flex: 1,
    position: 'relative',
  },
  listScroll: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  listSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B6B6B',
    marginBottom: 10,
  },
  radiusRowList: {
    gap: 8,
    paddingBottom: 16,
  },
  feed: {
    gap: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    gap: 8,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginTop: 4,
  },
  emptyStateText: {
    fontSize: 15,
    color: '#6B6B6B',
    textAlign: 'center',
  },
  mapMode: {
    flex: 1,
  },
  mapPane: {
    flex: 1.4,
    position: 'relative',
    minHeight: 320,
    backgroundColor: '#E8E4DF',
  },
  mapToolbar: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  radiusLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5C5C5C',
  },
  radiusRow: {
    gap: 8,
    alignItems: 'center',
  },
  radiusChip: {
    backgroundColor: '#FFF9F5',
    borderWidth: 1,
    borderColor: '#F0E6DE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  radiusChipActive: {
    backgroundColor: '#E85D04',
    borderColor: '#E85D04',
  },
  radiusChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5C5C5C',
  },
  radiusChipTextActive: {
    color: '#FFFFFF',
  },
  legend: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendDotOpen: {
    backgroundColor: '#2E9E44',
  },
  legendDotClosed: {
    backgroundColor: '#D62828',
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5C5C5C',
  },
  mapStrip: {
    backgroundColor: '#FFF9F5',
    borderTopWidth: 1,
    borderTopColor: '#F0E6DE',
    paddingTop: 12,
    paddingBottom: 16,
  },
  mapStripTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1A1A1A',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  mapStripContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  mapEmpty: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    borderStyle: 'dashed',
    backgroundColor: '#FFFFFF',
  },
  mapEmptyText: {
    fontSize: 13,
    color: '#6B6B6B',
    textAlign: 'center',
  },
  mapLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 249, 245, 0.72)',
    gap: 12,
  },
  mapLoadingText: {
    fontSize: 15,
    color: '#6B6B6B',
    fontWeight: '600',
  },
  mapErrorBanner: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 56,
    backgroundColor: 'rgba(26,26,26,0.9)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  mapErrorText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
