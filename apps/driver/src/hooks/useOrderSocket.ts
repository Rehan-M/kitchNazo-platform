import { playOfferAlert } from '@/lib/playOfferAlert';
import { API_ORIGIN } from '@/config/api';
import type { DeliveryJob } from '@/types/order';
import { useAuth } from '@clerk/clerk-expo';
import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';

/**
 * Normalize gateway payloads into the DeliveryJob shape used by NewDeliveryOverlay.
 */
export function normalizeIncomingOrder(payload: unknown): DeliveryJob | null {
  if (!payload || typeof payload !== 'object') return null;

  const root = payload as Record<string, unknown>;
  const raw =
    root.order && typeof root.order === 'object'
      ? (root.order as Record<string, unknown>)
      : root;

  const kitchenRaw =
    raw.kitchen && typeof raw.kitchen === 'object'
      ? (raw.kitchen as Record<string, unknown>)
      : {};
  const customerRaw =
    raw.customer && typeof raw.customer === 'object'
      ? (raw.customer as Record<string, unknown>)
      : {};

  const id = typeof raw.id === 'string' ? raw.id : null;
  if (!id) return null;

  const kitchenName =
    (typeof kitchenRaw.name === 'string' && kitchenRaw.name) ||
    (typeof raw.restaurantName === 'string' && raw.restaurantName) ||
    (typeof raw.kitchenName === 'string' && raw.kitchenName) ||
    'Kitchen';

  const kitchenAddress =
    (typeof kitchenRaw.address === 'string' && kitchenRaw.address) ||
    (typeof raw.pickupAddress === 'string' && raw.pickupAddress) ||
    'Pickup address TBD';

  const customerAddress =
    (typeof customerRaw.address === 'string' && customerRaw.address) ||
    (typeof raw.deliveryAddress === 'string' && raw.deliveryAddress) ||
    (typeof raw.dropoffAddress === 'string' && raw.dropoffAddress) ||
    'Drop-off TBD';

  const customerName =
    (typeof customerRaw.name === 'string' && customerRaw.name) ||
    (typeof raw.customerName === 'string' && raw.customerName) ||
    'Customer';

  let itemsSummary =
    typeof raw.itemsSummary === 'string' ? raw.itemsSummary : '';
  if (!itemsSummary && Array.isArray(raw.items)) {
    itemsSummary = (raw.items as Array<Record<string, unknown>>)
      .map((item) => {
        const qty = typeof item.quantity === 'number' ? item.quantity : 1;
        const name = typeof item.name === 'string' ? item.name : 'Item';
        return `${qty}× ${name}`;
      })
      .join(' · ');
  }
  if (!itemsSummary) itemsSummary = 'Order items';

  const payoutRaw = raw.payoutEstimate ?? raw.payout ?? raw.totalAmount;
  const payoutEstimate =
    typeof payoutRaw === 'number'
      ? payoutRaw
      : typeof payoutRaw === 'string'
        ? Number.parseFloat(payoutRaw) || 0
        : 0;

  const totalRaw = raw.orderTotal ?? raw.totalAmount ?? raw.total;
  const orderTotal =
    typeof totalRaw === 'number'
      ? totalRaw
      : typeof totalRaw === 'string'
        ? Number.parseFloat(totalRaw) || undefined
        : undefined;

  return {
    id,
    status: 'READY',
    kitchen: {
      id:
        (typeof kitchenRaw.id === 'string' && kitchenRaw.id) ||
        (typeof raw.externalKitchenId === 'string' && raw.externalKitchenId) ||
        (typeof raw.kitchenId === 'string' && raw.kitchenId) ||
        'unknown',
      name: kitchenName,
      address: kitchenAddress,
      latitude:
        typeof kitchenRaw.latitude === 'number' ? kitchenRaw.latitude : 0,
      longitude:
        typeof kitchenRaw.longitude === 'number' ? kitchenRaw.longitude : 0,
    },
    customer: {
      name: customerName,
      address: customerAddress,
      latitude:
        typeof customerRaw.latitude === 'number' ? customerRaw.latitude : 0,
      longitude:
        typeof customerRaw.longitude === 'number' ? customerRaw.longitude : 0,
      phone:
        typeof customerRaw.phone === 'string' ? customerRaw.phone : undefined,
    },
    itemsSummary,
    payoutEstimate,
    orderTotal,
    createdAt:
      typeof raw.createdAt === 'string'
        ? raw.createdAt
        : new Date().toISOString(),
  };
}

type UseOrderSocketOptions = {
  /** When false, ignore incoming offers (e.g. map not focused / on active trip). */
  listening?: boolean;
};

async function waitForClerkToken(
  getToken: () => Promise<string | null>,
  attempts = 8,
): Promise<string | null> {
  for (let i = 0; i < attempts; i += 1) {
    const token = await getToken();
    if (token) return token;
    await new Promise((r) => setTimeout(r, 400));
  }
  return null;
}

/**
 * Authenticated Socket.IO connection for live delivery offers.
 */
export function useOrderSocket(options: UseOrderSocketOptions = {}) {
  const { listening = true } = options;
  const { isSignedIn, getToken } = useAuth();
  const [incomingOrder, setIncomingOrder] = useState<DeliveryJob | null>(null);
  const [connected, setConnected] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const listeningRef = useRef(listening);
  const getTokenRef = useRef(getToken);

  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);

  useEffect(() => {
    listeningRef.current = listening;
    if (!listening) {
      setIncomingOrder(null);
    }
  }, [listening]);

  useEffect(() => {
    if (!isSignedIn) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setConnected(false);
      setIncomingOrder(null);
      setLastError(null);
      return;
    }

    let cancelled = false;
    let socket: Socket | null = null;

    async function connect() {
      const token = await waitForClerkToken(() => getTokenRef.current());
      if (cancelled) return;

      if (!token) {
        setLastError('No auth token yet');
        console.warn('[useOrderSocket] no Clerk token after retries');
        return;
      }

      console.log('[useOrderSocket] connecting →', `${API_ORIGIN}/orders`);

      // Prefer polling first — websocket-only often fails on Android emulators
      // even when HTTP API calls succeed.
      socket = io(`${API_ORIGIN}/orders`, {
        auth: { token },
        transports: ['polling', 'websocket'],
        upgrade: true,
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 30,
        reconnectionDelay: 1000,
        timeout: 12000,
        forceNew: true,
      });

      socketRef.current = socket;

      socket.on('connect', () => {
        console.log('[useOrderSocket] connected', socket?.id);
        if (!cancelled) {
          setConnected(true);
          setLastError(null);
        }
      });

      socket.io.on('reconnect_attempt', () => {
        void (async () => {
          const fresh = await getTokenRef.current();
          if (fresh && socket) {
            socket.auth = { token: fresh };
          }
        })();
      });

      socket.on('disconnect', (reason) => {
        console.warn('[useOrderSocket] disconnect', reason);
        if (!cancelled) setConnected(false);
      });

      socket.on('connect_error', (err) => {
        console.warn('[useOrderSocket] connect_error', err.message);
        if (!cancelled) {
          setConnected(false);
          setLastError(err.message);
        }
      });

      socket.on('new_delivery_available', (payload: unknown) => {
        if (!listeningRef.current) return;
        const job = normalizeIncomingOrder(payload);
        if (!job) return;
        setIncomingOrder(job);
        void playOfferAlert();
      });
    }

    void connect();

    return () => {
      cancelled = true;
      socket?.removeAllListeners();
      socket?.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [isSignedIn]);

  const clearIncomingOrder = useCallback(() => {
    setIncomingOrder(null);
  }, []);

  return {
    incomingOrder,
    clearIncomingOrder,
    connected,
    lastError,
  };
}
