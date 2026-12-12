import {
  SEED_BOOKINGS,
  SEED_CUSTOMERS,
  SEED_HOTELS,
  SEED_REVIEWS,
  SEED_ROOMS,
  SEED_SETTINGS,
} from '@/lib/data/seed';
import {
  Booking,
  Customer,
  Hotel,
  PlatformSettings,
  Review,
  Room,
  UserSession,
} from '@/types';

const STORAGE_KEYS = {
  hotels: 'aavasa_hotels_v1',
  rooms: 'aavasa_rooms_v1',
  bookings: 'aavasa_bookings_v1',
  customers: 'aavasa_customers_v1',
  reviews: 'aavasa_reviews_v1',
  settings: 'aavasa_settings_v1',
  customerSession: 'aavasa_customer_session_v1',
  adminSession: 'aavasa_admin_session_v1',
  newsletter: 'aavasa_newsletter_v1',
} as const;

export const STORE_UPDATE_EVENT = 'aavasa:store-updated';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function emitStoreUpdate(): void {
  if (isBrowser()) {
    window.dispatchEvent(new CustomEvent(STORE_UPDATE_EVENT));
  }
}

function readCollection<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeCollection<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    emitStoreUpdate();
  } catch {
    // Ignore storage quota errors gracefully in private mode
  }
}

export const aavasaStore = {
  // Hotels
  getHotels(): Hotel[] {
    return readCollection<Hotel[]>(STORAGE_KEYS.hotels, SEED_HOTELS);
  },
  getActiveHotels(): Hotel[] {
    return this.getHotels().filter((h) => h.status === 'Active');
  },
  getHotelBySlug(slug: string): Hotel | undefined {
    return this.getHotels().find((h) => h.slug === slug);
  },
  getHotelById(id: string): Hotel | undefined {
    return this.getHotels().find((h) => h.id === id);
  },
  saveHotels(hotels: Hotel[]): void {
    writeCollection(STORAGE_KEYS.hotels, hotels);
  },
  upsertHotel(hotel: Hotel): Hotel[] {
    const list = this.getHotels();
    const index = list.findIndex((h) => h.id === hotel.id);
    const updated =
      index >= 0
        ? list.map((h) => (h.id === hotel.id ? hotel : h))
        : [hotel, ...list];
    this.saveHotels(updated);
    return updated;
  },
  deleteHotel(id: string): void {
    const hotels = this.getHotels().filter((h) => h.id !== id);
    const rooms = this.getRooms().filter((r) => r.hotelId !== id);
    this.saveHotels(hotels);
    this.saveRooms(rooms);
  },

  // Rooms
  getRooms(): Room[] {
    return readCollection<Room[]>(STORAGE_KEYS.rooms, SEED_ROOMS);
  },
  getRoomsByHotel(hotelId: string): Room[] {
    return this.getRooms().filter((r) => r.hotelId === hotelId);
  },
  getRoomById(id: string): Room | undefined {
    return this.getRooms().find((r) => r.id === id);
  },
  saveRooms(rooms: Room[]): void {
    writeCollection(STORAGE_KEYS.rooms, rooms);
  },
  upsertRoom(room: Room): Room[] {
    const list = this.getRooms();
    const index = list.findIndex((r) => r.id === room.id);
    const updated =
      index >= 0
        ? list.map((r) => (r.id === room.id ? room : r))
        : [room, ...list];
    this.saveRooms(updated);
    this.syncHotelStartingPrice(room.hotelId, updated);
    return updated;
  },
  deleteRoom(id: string): void {
    const room = this.getRoomById(id);
    const updated = this.getRooms().filter((r) => r.id !== id);
    this.saveRooms(updated);
    if (room) {
      this.syncHotelStartingPrice(room.hotelId, updated);
    }
  },
  syncHotelStartingPrice(hotelId: string, currentRooms?: Room[]): void {
    const rooms = (currentRooms ?? this.getRooms()).filter(
      (r) => r.hotelId === hotelId && r.status === 'Available'
    );
    if (rooms.length === 0) return;
    const minPrice = Math.min(...rooms.map((r) => r.pricePerNight));
    const hotel = this.getHotelById(hotelId);
    if (hotel && hotel.startingPrice !== minPrice) {
      this.upsertHotel({ ...hotel, startingPrice: minPrice });
    }
  },

  // Bookings
  getBookings(): Booking[] {
    return readCollection<Booking[]>(STORAGE_KEYS.bookings, SEED_BOOKINGS);
  },
  saveBookings(bookings: Booking[]): void {
    writeCollection(STORAGE_KEYS.bookings, bookings);
  },
  createBooking(booking: Booking): Booking {
    const bookings = this.getBookings();
    this.saveBookings([booking, ...bookings]);

    const room = this.getRoomById(booking.roomId);
    if (room && room.availableCount > 0) {
      const nextCount = Math.max(0, room.availableCount - booking.roomsCount);
      this.upsertRoom({
        ...room,
        availableCount: nextCount,
        status: nextCount === 0 ? 'Unavailable' : room.status,
      });
    }

    const customers = this.getCustomers();
    const existingCustomer = customers.find(
      (c) => c.email.toLowerCase() === booking.guestEmail.toLowerCase()
    );
    if (!existingCustomer) {
      this.saveCustomers([
        {
          id: `cust-${Date.now()}`,
          name: booking.guestName,
          email: booking.guestEmail,
          phone: booking.guestPhone,
          city: booking.guestCity || 'Pune',
          state: booking.guestState || 'Maharashtra',
          country: 'India',
          joinedAt: new Date().toISOString(),
          tier: 'Member',
        },
        ...customers,
      ]);
    }
    return booking;
  },
  updateBookingStatus(id: string, status: Booking['status']): Booking[] {
    const updated = this.getBookings().map((b) =>
      b.id === id ? { ...b, status } : b
    );
    this.saveBookings(updated);
    return updated;
  },

  // Customers
  getCustomers(): Customer[] {
    return readCollection<Customer[]>(STORAGE_KEYS.customers, SEED_CUSTOMERS);
  },
  saveCustomers(customers: Customer[]): void {
    writeCollection(STORAGE_KEYS.customers, customers);
  },
  registerCustomer(payload: {
    name: string;
    email: string;
    phone: string;
    city: string;
    country: string;
    password: string;
  }): { customer?: Customer; error?: string } {
    const customers = this.getCustomers();
    const exists = customers.some(
      (c) => c.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (exists) {
      return { error: 'An account with this email already exists in the demo directory.' };
    }
    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      city: payload.city.trim() || 'Pune',
      country: payload.country.trim() || 'India',
      joinedAt: new Date().toISOString(),
      tier: 'Member',
      password: payload.password,
    };
    this.saveCustomers([newCustomer, ...customers]);
    this.setCustomerSession({
      role: 'customer',
      id: newCustomer.id,
      name: newCustomer.name,
      email: newCustomer.email,
    });
    return { customer: newCustomer };
  },

  // Reviews
  getReviews(): Review[] {
    return readCollection<Review[]>(STORAGE_KEYS.reviews, SEED_REVIEWS);
  },
  saveReviews(reviews: Review[]): void {
    writeCollection(STORAGE_KEYS.reviews, reviews);
  },
  addReview(review: Review): Review[] {
    const updated = [review, ...this.getReviews()];
    this.saveReviews(updated);
    return updated;
  },
  updateReviewStatus(id: string, status: Review['status']): Review[] {
    const updated = this.getReviews().map((r) =>
      r.id === id ? { ...r, status } : r
    );
    this.saveReviews(updated);
    return updated;
  },

  // Settings
  getSettings(): PlatformSettings {
    return readCollection<PlatformSettings>(STORAGE_KEYS.settings, SEED_SETTINGS);
  },
  saveSettings(settings: PlatformSettings): void {
    writeCollection(STORAGE_KEYS.settings, settings);
  },

  // Auth Sessions (Demo Only)
  getCustomerSession(): UserSession | null {
    return readCollection<UserSession | null>(STORAGE_KEYS.customerSession, null);
  },
  setCustomerSession(session: UserSession | null): void {
    writeCollection(STORAGE_KEYS.customerSession, session);
  },
  getAdminSession(): UserSession | null {
    return readCollection<UserSession | null>(STORAGE_KEYS.adminSession, null);
  },
  setAdminSession(session: UserSession | null): void {
    writeCollection(STORAGE_KEYS.adminSession, session);
  },

  // Newsletter
  subscribeNewsletter(email: string): void {
    const list = readCollection<string[]>(STORAGE_KEYS.newsletter, []);
    if (!list.includes(email.toLowerCase())) {
      writeCollection(STORAGE_KEYS.newsletter, [...list, email.toLowerCase()]);
    }
  },

  // Reset Demo Data
  resetDemoData(): void {
    if (!isBrowser()) return;
    writeCollection(STORAGE_KEYS.hotels, SEED_HOTELS);
    writeCollection(STORAGE_KEYS.rooms, SEED_ROOMS);
    writeCollection(STORAGE_KEYS.bookings, SEED_BOOKINGS);
    writeCollection(STORAGE_KEYS.customers, SEED_CUSTOMERS);
    writeCollection(STORAGE_KEYS.reviews, SEED_REVIEWS);
    writeCollection(STORAGE_KEYS.settings, SEED_SETTINGS);
  },
};

export const lumaStore = aavasaStore;
