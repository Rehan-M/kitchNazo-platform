import ActiveDeliveryScreen from '@/screens/Delivery/ActiveDeliveryScreen';
import { DriverDiscoveryMap } from '@/components/DriverDiscoveryMap';
import { DriverMapHeader } from '@/components/DriverMapHeader';
import { NewDeliveryOverlay } from '@/components/NewDeliveryOverlay';
import { useDriverLocation } from '@/hooks/useDriverLocation';
import { useOrderSocket } from '@/hooks/useOrderSocket';
import { fetchLiveKitchens } from '@/services/kitchens';
import { acceptDeliveryJob } from '@/services/orders';
import { API_ORIGIN } from '@/config/api';
import {
  syncDriverLocation,
  syncDriverToBackend,
} from '@/services/driverApi';
import { colors } from '@/theme/colors';
import type { DriverProfile } from '@/types/driver';
import type { KitchenMarker } from '@/types/kitchen';
import type { DeliveryJob } from '@/types/order';
import { useAuth } from '@clerk/clerk-expo';
import { useIsFocused } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const GOOGLE_MAPS_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
  'AIzaSyBrZGwo0gHUyIW484RiFtO6-zehkkkY2ec';

type Props = {
  driver: DriverProfile;
  /** Optional legacy nav hook — active trip now stays on this screen. */
  onJobAccepted?: (job: DeliveryJob) => void;
};

export default function MapScreen({ driver, onJobAccepted }: Props) {
  const isFocused = useIsFocused();
  const { getToken } = useAuth();
  const {
    coords,
    loading: locating,
    error: locationError,
    hasFix,
    refresh: refreshGps,
  } = useDriverLocation();
  const [kitchens, setKitchens] = useState<KitchenMarker[]>([]);
  const [loadingKitchens, setLoadingKitchens] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [accepting, setAccepting] = useState(false);
  const [offerError, setOfferError] = useState<string | null>(null);
  const [activeDelivery, setActiveDelivery] = useState<DeliveryJob | null>(null);

  const listening = isFocused && !activeDelivery;

  const { incomingOrder, clearIncomingOrder, connected, lastError } =
    useOrderSocket({
      listening,
    });
  const [presenceError, setPresenceError] = useState<string | null>(null);
  const coordsRef = useRef(coords);
  coordsRef.current = coords;

  useEffect(() => {
    if (!isFocused || activeDelivery) return;

    let cancelled = false;
    let interval: ReturnType<typeof setInterval> | null = null;

    async function syncPresence() {
      try {
        const token = await getToken();
        if (!token) {
          if (!cancelled) setPresenceError('Waiting for sign-in token…');
          return;
        }
        if (cancelled) return;

        const phone =
          driver.phone.replace(/\D/g, '').length >= 7
            ? driver.phone
            : '0000000000';
        const licensePlate =
          driver.licensePlate.trim().length >= 2
            ? driver.licensePlate
            : 'PENDING';

        try {
          await syncDriverToBackend(token, {
            fullName: driver.fullName,
            phone,
            vehicleType: driver.vehicleType,
            licensePlate,
          });
        } catch (err) {
          console.warn('[MapScreen] driver register sync failed', err);
        }

        // Read latest GPS from ref — do not restart this effect on every GPS tick.
        const latest = coordsRef.current;
        const lat = latest?.latitude ?? 43.3401;
        const lng = latest?.longitude ?? -79.871;
        if (!cancelled) {
          await syncDriverLocation(token, lat, lng);
          setPresenceError(null);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Presence sync failed';
        console.warn('[MapScreen] driver presence sync failed', err);
        if (!cancelled) setPresenceError(message);
      }
    }

    void syncPresence();
    interval = setInterval(() => void syncPresence(), 15000);

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
    };
  }, [activeDelivery, driver, getToken, isFocused]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoadingKitchens(true);
      try {
        const list = await fetchLiveKitchens();
        if (!cancelled) setKitchens(list);
      } catch {
        if (!cancelled) setKitchens([]);
      } finally {
        if (!cancelled) setLoadingKitchens(false);
      }
    }

    void load();
    const poll = setInterval(() => void load(), 15000);
    return () => {
      cancelled = true;
      clearInterval(poll);
    };
  }, []);

  const handleDecline = useCallback(() => {
    clearIncomingOrder();
    setOfferError(null);
  }, [clearIncomingOrder]);

  const handleAccept = useCallback(async () => {
    if (!incomingOrder) return;
    setAccepting(true);
    setOfferError(null);
    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Not signed in.');
      }

      const accepted = await acceptDeliveryJob(
        driver.id,
        incomingOrder.id,
        token,
      );

      const job: DeliveryJob = {
        ...incomingOrder,
        ...accepted,
        status: 'OUT_FOR_DELIVERY',
      };

      clearIncomingOrder();
      setActiveDelivery(job);
      onJobAccepted?.(job);
    } catch (err) {
      setOfferError(err instanceof Error ? err.message : 'Accept failed.');
    } finally {
      setAccepting(false);
    }
  }, [clearIncomingOrder, driver.id, getToken, incomingOrder, onJobAccepted]);

  const handleCompleteDelivery = useCallback(() => {
    setActiveDelivery(null);
    setOfferError(null);
  }, []);

  if (activeDelivery) {
    return (
      <ActiveDeliveryScreen
        driver={driver}
        job={activeDelivery}
        onComplete={handleCompleteDelivery}
      />
    );
  }

  if (!coords || locating) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand} />
        <Text style={styles.loadingText}>Locating you on the map…</Text>
      </View>
    );
  }

  const linkLabel = connected
    ? 'Online'
    : lastError
      ? `Offline (${lastError})`
      : 'Connecting…';
  const statusSubtitle = loadingKitchens
    ? 'Refreshing kitchens…'
    : `${kitchens.filter((k) => k.isOpen).length} open · ${kitchens.length} total · ${linkLabel}${
        presenceError ? ` · ${presenceError}` : ''
      }${__DEV__ ? ` · ${API_ORIGIN}` : ''}`;

  return (
    <View style={styles.screen}>
      <DriverDiscoveryMap
        kitchens={kitchens}
        driverLocation={coords}
        apiKey={GOOGLE_MAPS_API_KEY}
        onMapReady={() => {
          setMapReady(true);
          setMapError(null);
        }}
        onMapError={(message) => {
          setMapReady(true);
          setMapError(message);
        }}
      />

      {!mapReady ? (
        <View style={styles.mapLoading} pointerEvents="none">
          <ActivityIndicator size="large" color={colors.brand} />
          <Text style={styles.loadingText}>Loading map…</Text>
        </View>
      ) : null}

      <DriverMapHeader subtitle={statusSubtitle} />

      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>Live map</Text>
        {locationError ? <Text style={styles.warn}>{locationError}</Text> : null}
        {locationError && !hasFix ? (
          <TouchableOpacity
            style={styles.retryBtn}
            activeOpacity={0.85}
            onPress={() => void refreshGps()}>
            <Text style={styles.retryText}>Retry GPS</Text>
          </TouchableOpacity>
        ) : null}
        {mapError ? <Text style={styles.warn}>{mapError}</Text> : null}
      </View>

      <View style={styles.legend}>
        <LegendDot color={colors.open} label="Open" />
        <LegendDot color={colors.closed} label="Closed" />
        <LegendDot color={colors.driverBlue} label="You" />
      </View>

      <NewDeliveryOverlay
        job={incomingOrder}
        visible={listening && Boolean(incomingOrder)}
        accepting={accepting}
        onAccept={() => void handleAccept()}
        onDecline={handleDecline}
      />

      {offerError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{offerError}</Text>
        </View>
      ) : null}
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: 12,
  },
  mapLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(232, 228, 223, 0.7)',
    gap: 10,
  },
  loadingText: {
    color: colors.slateMuted,
    fontWeight: '600',
  },
  statusCard: {
    position: 'absolute',
    top: 124,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.slate,
  },
  warn: {
    marginTop: 6,
    fontSize: 12,
    color: colors.brand,
  },
  retryBtn: {
    alignSelf: 'flex-start',
    marginTop: 8,
    backgroundColor: colors.brand,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  retryText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '800',
  },
  legend: {
    position: 'absolute',
    left: 16,
    bottom: 28,
    flexDirection: 'row',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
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
  legendText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.slateMuted,
  },
  errorBanner: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 90,
    backgroundColor: 'rgba(26,26,26,0.92)',
    borderRadius: 12,
    padding: 12,
  },
  errorText: {
    color: colors.white,
    textAlign: 'center',
    fontWeight: '600',
  },
});
