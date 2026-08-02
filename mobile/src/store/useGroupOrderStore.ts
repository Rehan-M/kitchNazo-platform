import { create } from 'zustand';
import type { GroupOrderSession } from '@/lib/group-order-api';

type GroupOrderState = {
  session: GroupOrderSession | null;
  participantName: string;
  setSession: (session: GroupOrderSession | null) => void;
  setParticipantName: (name: string) => void;
  clearGroupOrder: () => void;
  isActive: () => boolean;
  isHost: () => boolean;
};

function sessionsEqual(
  a: GroupOrderSession | null,
  b: GroupOrderSession | null,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;

  return (
    a.orderId === b.orderId &&
    a.groupOrderCode === b.groupOrderCode &&
    a.status === b.status &&
    a.isHost === b.isHost &&
    a.subtotal === b.subtotal &&
    a.serviceFee === b.serviceFee &&
    a.totalPrice === b.totalPrice &&
    a.items.length === b.items.length &&
    JSON.stringify(a.items) === JSON.stringify(b.items)
  );
}

export const useGroupOrderStore = create<GroupOrderState>((set, get) => ({
  session: null,
  participantName: '',
  setSession: (session) => {
    const current = get().session;
    if (sessionsEqual(current, session)) {
      return;
    }
    set({ session });
  },
  setParticipantName: (participantName) => set({ participantName }),
  clearGroupOrder: () => set({ session: null, participantName: '' }),
  isActive: () => {
    const session = get().session;
    return Boolean(session?.groupOrderCode && session.status === 'GROUP_OPEN');
  },
  isHost: () => Boolean(get().session?.isHost),
}));
