'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { lumaStore, STORE_UPDATE_EVENT } from '@/lib/storage/store';
import {
  Booking,
  Customer,
  Hotel,
  PlatformSettings,
  Review,
  Room,
  UserSession,
} from '@/types';
import {
  SEED_BOOKINGS,
  SEED_CUSTOMERS,
  SEED_HOTELS,
  SEED_REVIEWS,
  SEED_ROOMS,
  SEED_SETTINGS,
} from '@/lib/data/seed';

interface StoreSnapshot {
  hotels: Hotel[];
  activeHotels: Hotel[];
  rooms: Room[];
  bookings: Booking[];
  customers: Customer[];
  reviews: Review[];
  settings: PlatformSettings;
  customerSession: UserSession | null;
  adminSession: UserSession | null;
}

const SERVER_SNAPSHOT: StoreSnapshot = {
  hotels: SEED_HOTELS,
  activeHotels: SEED_HOTELS.filter((h) => h.status === 'Active'),
  rooms: SEED_ROOMS,
  bookings: SEED_BOOKINGS,
  customers: SEED_CUSTOMERS,
  reviews: SEED_REVIEWS,
  settings: SEED_SETTINGS,
  customerSession: null,
  adminSession: null,
};

let cachedClientSnapshot: StoreSnapshot | null = null;

function buildClientSnapshot(): StoreSnapshot {
  const hotels = lumaStore.getHotels();
  return {
    hotels,
    activeHotels: hotels.filter((h) => h.status === 'Active'),
    rooms: lumaStore.getRooms(),
    bookings: lumaStore.getBookings(),
    customers: lumaStore.getCustomers(),
    reviews: lumaStore.getReviews(),
    settings: lumaStore.getSettings(),
    customerSession: lumaStore.getCustomerSession(),
    adminSession: lumaStore.getAdminSession(),
  };
}

function getClientSnapshot(): StoreSnapshot {
  if (!cachedClientSnapshot) {
    cachedClientSnapshot = buildClientSnapshot();
  }
  return cachedClientSnapshot;
}

function getServerSnapshot(): StoreSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribeToStore(onStoreChange: () => void): () => void {
  const handler = () => {
    cachedClientSnapshot = buildClientSnapshot();
    onStoreChange();
  };
  window.addEventListener(STORE_UPDATE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(STORE_UPDATE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

const noopSubscribe = () => () => {};

export function useLumaStore() {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

  const snapshot = useSyncExternalStore(
    subscribeToStore,
    getClientSnapshot,
    getServerSnapshot
  );

  const refresh = useCallback(() => {
    cachedClientSnapshot = buildClientSnapshot();
    window.dispatchEvent(new CustomEvent(STORE_UPDATE_EVENT));
  }, []);

  return {
    hydrated,
    ...snapshot,
    refresh,
  };
}
