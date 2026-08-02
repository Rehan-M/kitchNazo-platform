import type { DeliveryJob, OrderReadyEvent } from '@/types/order';
import { USE_MOCK_SERVICES } from '@/config/api';

type ReadyListener = (event: OrderReadyEvent) => void;

/**
 * Live order sync for "kitchen marked READY / Complete — ready for pickup".
 *
 * Mock path emits offers only while the driver is idle on the map (not paused).
 */
class OrderSocketService {
  private listeners = new Set<ReadyListener>();
  private mockTimer: ReturnType<typeof setTimeout> | null = null;
  private mockInterval: ReturnType<typeof setInterval> | null = null;
  private connected = false;
  private paused = false;
  private driverId: string | null = null;
  /** After finishing a trip, wait before offering another mock job. */
  private cooldownUntil = 0;

  connect(driverId: string) {
    this.driverId = driverId;
    if (this.connected) {
      this.resume();
      return;
    }
    this.connected = true;
    this.paused = false;

    if (USE_MOCK_SERVICES) {
      this.scheduleMockOffers();
      return;
    }

    console.info('[orderSocket] Live transport not wired — enable mocks or attach WS/SSE.');
  }

  disconnect() {
    this.connected = false;
    this.paused = true;
    this.clearMockTimers();
  }

  /** Stop offering jobs while the driver is on an active trip. */
  pause() {
    this.paused = true;
    this.clearMockTimers();
  }

  /** Resume offers after returning to the map (with cooldown). */
  resume(cooldownMs = 20000) {
    this.paused = false;
    this.cooldownUntil = Date.now() + cooldownMs;
    if (this.connected && USE_MOCK_SERVICES) {
      this.scheduleMockOffers();
    }
  }

  onReady(listener: ReadyListener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emitReady(order: DeliveryJob) {
    if (this.paused) return;
    const event: OrderReadyEvent = {
      type: 'order.ready_for_pickup',
      order,
    };
    this.listeners.forEach((listener) => listener(event));
  }

  private clearMockTimers() {
    if (this.mockTimer) clearTimeout(this.mockTimer);
    if (this.mockInterval) clearInterval(this.mockInterval);
    this.mockTimer = null;
    this.mockInterval = null;
  }

  private scheduleMockOffers() {
    this.clearMockTimers();
    if (this.paused || !this.connected) return;

    const waitMs = Math.max(this.cooldownUntil - Date.now(), 8000);

    this.mockTimer = setTimeout(() => {
      if (!this.paused && this.connected) {
        this.emitReady(buildMockJob());
      }
    }, waitMs);

    // Follow-up offers only while idle on the map.
    this.mockInterval = setInterval(() => {
      if (!this.paused && this.connected && Date.now() >= this.cooldownUntil) {
        this.emitReady(buildMockJob());
      }
    }, 60000);
  }
}

function buildMockJob(): DeliveryJob {
  const stamp = Date.now();
  return {
    id: `ord_ready_${stamp}`,
    status: 'READY',
    kitchen: {
      id: '1',
      name: 'Spice Route Kitchen',
      address: '128 King St W, Hamilton, ON',
      latitude: 43.2557,
      longitude: -79.8711,
    },
    customer: {
      name: 'Jordan Lee',
      address: '72 Hess St S, Hamilton, ON',
      latitude: 43.2518,
      longitude: -79.8789,
      phone: '(905) 555-0199',
    },
    itemsSummary: '1× Biryani Platter · 1× Mango Lassi',
    payoutEstimate: 9.25,
    createdAt: new Date(stamp).toISOString(),
  };
}

export const orderSocket = new OrderSocketService();
