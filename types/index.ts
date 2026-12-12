export type PropertyType =
  | 'Heritage Palace'
  | 'Lakefront Retreat'
  | 'Beach Resort'
  | 'Hill Retreat'
  | 'Boutique Hotel'
  | 'Garden Resort'
  | 'Mountain Lodge'
  | 'Heritage Residency';

export type HotelStatus = 'Active' | 'Inactive';
export type RoomStatus = 'Available' | 'Maintenance' | 'Unavailable';
export type BookingStatus = 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
export type ReviewStatus = 'Approved' | 'Pending' | 'Hidden';

export interface Hotel {
  id: string;
  slug: string;
  name: string;
  destination: string;
  state: string;
  location: string;
  country: string;
  propertyType: PropertyType;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  shortDescription: string;
  description: string;
  amenities: string[];
  images: string[];
  featured: boolean;
  status: HotelStatus;
  phone: string;
  email: string;
  address: string;
  checkInTime: string;
  checkOutTime: string;
  createdAt: string;
}

export interface Room {
  id: string;
  hotelId: string;
  name: string;
  type: string;
  capacityAdults: number;
  capacityChildren: number;
  bedConfig: string;
  sizeSqm: number;
  pricePerNight: number;
  availableCount: number;
  description: string;
  amenities: string[];
  image: string;
  status: RoomStatus;
}

export interface Booking {
  id: string;
  reference: string;
  hotelId: string;
  hotelName: string;
  hotelLocation: string;
  roomId: string;
  roomName: string;
  customerId?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestAddress?: string;
  guestCity?: string;
  guestState?: string;
  guestPinCode?: string;
  specialRequests?: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomsCount: number;
  adults: number;
  children: number;
  nightlyRate: number;
  subtotal: number;
  taxesAndFees: number;
  totalPrice: number;
  paymentMethod:
    | 'UPI (demo only)'
    | 'Credit/Debit Card (demo only)'
    | 'Net Banking (demo only)';
  status: BookingStatus;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state?: string;
  country: string;
  joinedAt: string;
  tier: 'Member' | 'Privilege' | 'Private Circle';
  password?: string;
}

export interface Review {
  id: string;
  hotelId: string;
  hotelName: string;
  customerName: string;
  stayType: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  status: ReviewStatus;
}

export interface PlatformSettings {
  brandName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  headquartersAddress: string;
  currency: 'INR' | 'USD' | 'EUR';
  taxRatePercent: number;
  conciergeHours: string;
  timezone: string;
  allowInstantDemoBooking: boolean;
}

export interface UserSession {
  role: 'customer' | 'admin';
  id: string;
  name: string;
  email: string;
}

export interface DestinationSummary {
  id: string;
  name: string;
  region: string;
  description: string;
  image: string;
  propertyCount: number;
}
