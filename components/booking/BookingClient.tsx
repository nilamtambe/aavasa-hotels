'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { useLumaStore } from '@/hooks/useStore';
import { aavasaStore } from '@/lib/storage/store';
import { INDIAN_STATES } from '@/lib/data/seed';
import {
  calculateNights,
  formatCurrency,
  formatReadableDate,
  generateBookingId,
  generateBookingReference,
  getDefaultDates,
  getTodayISO,
} from '@/lib/utils/format';
import {
  isValidEmail,
  isValidIndianPinCode,
  isValidPhone,
  validateDateRange,
} from '@/lib/validations/forms';
import { useToast } from '@/components/ui/ToastProvider';
import { SafeImage } from '@/components/ui/SafeImage';
import { Booking } from '@/types';

export function BookingClient() {
  const searchParams = useSearchParams();
  const { activeHotels, rooms, settings, customerSession } = useLumaStore();
  const { showToast } = useToast();

  const defaults = useMemo(() => getDefaultDates(), []);

  const [selectedHotelId, setSelectedHotelId] = useState(
    searchParams.get('hotelId') || ''
  );
  const [selectedRoomId, setSelectedRoomId] = useState(
    searchParams.get('roomId') || ''
  );
  const [checkIn, setCheckIn] = useState(
    searchParams.get('checkIn') || defaults.checkIn
  );
  const [checkOut, setCheckOut] = useState(
    searchParams.get('checkOut') || defaults.checkOut
  );
  const [roomsCount, setRoomsCount] = useState(
    Number(searchParams.get('rooms')) || 1
  );
  const [adults, setAdults] = useState(
    Number(searchParams.get('adults')) || 2
  );
  const [children, setChildren] = useState(
    Number(searchParams.get('children')) || 0
  );

  const [guestNameInput, setGuestNameInput] = useState<string | null>(null);
  const [guestEmailInput, setGuestEmailInput] = useState<string | null>(null);
  const [guestPhoneDigits, setGuestPhoneDigits] = useState('');
  const [guestAddress, setGuestAddress] = useState('');
  const [guestCity, setGuestCity] = useState('');
  const [guestState, setGuestState] = useState('Maharashtra');
  const [guestPinCode, setGuestPinCode] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<Booking['paymentMethod']>('UPI (demo only)');

  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const guestName = guestNameInput ?? customerSession?.name ?? '';
  const guestEmail = guestEmailInput ?? customerSession?.email ?? '';

  const selectedHotel = useMemo(
    () =>
      activeHotels.find((h) => h.id === selectedHotelId) || activeHotels[0],
    [activeHotels, selectedHotelId]
  );

  const availableRooms = useMemo(
    () =>
      selectedHotel
        ? rooms.filter(
            (r) =>
              r.hotelId === selectedHotel.id &&
              r.status === 'Available' &&
              r.availableCount > 0
          )
        : [],
    [selectedHotel, rooms]
  );

  const selectedRoom = useMemo(
    () =>
      availableRooms.find((r) => r.id === selectedRoomId) || availableRooms[0],
    [availableRooms, selectedRoomId]
  );

  const dateError = useMemo(
    () => validateDateRange(checkIn, checkOut),
    [checkIn, checkOut]
  );

  const nights = useMemo(
    () => calculateNights(checkIn, checkOut),
    [checkIn, checkOut]
  );

  const nightlyRate = selectedRoom?.pricePerNight ?? 0;
  const subtotal = nightlyRate * Math.max(1, nights) * roomsCount;
  const taxesAndFees = Math.round(subtotal * (settings.taxRatePercent / 100));
  const totalPrice = subtotal + taxesAndFees;

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedHotel || !selectedRoom) {
      showToast('Please select an available property and room.', 'error');
      return;
    }
    if (dateError || nights <= 0) {
      showToast(
        dateError || 'Please select valid check-in and check-out dates.',
        'error'
      );
      return;
    }
    if (roomsCount > selectedRoom.availableCount) {
      showToast(
        `Only ${selectedRoom.availableCount} room(s) available for this category.`,
        'error'
      );
      return;
    }
    if (!guestName.trim()) {
      showToast('Please enter the primary guest full name.', 'error');
      return;
    }
    if (!isValidEmail(guestEmail)) {
      showToast('Please enter a valid guest email address.', 'error');
      return;
    }
    const formattedPhone = `+91 ${guestPhoneDigits.replace(/^\+?91\s*/, '').trim()}`;
    if (!isValidPhone(formattedPhone)) {
      showToast(
        'Please enter a valid 10-digit Indian mobile number.',
        'error'
      );
      return;
    }
    if (!guestAddress.trim() || !guestCity.trim()) {
      showToast('Please enter your street address and city.', 'error');
      return;
    }
    if (!isValidIndianPinCode(guestPinCode)) {
      showToast('Please enter a valid 6-digit Indian PIN code.', 'error');
      return;
    }

    const newBooking: Booking = {
      id: generateBookingId(),
      reference: generateBookingReference(),
      hotelId: selectedHotel.id,
      hotelName: selectedHotel.name,
      hotelLocation: selectedHotel.location,
      roomId: selectedRoom.id,
      roomName: selectedRoom.name,
      customerId: customerSession?.id,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim().toLowerCase(),
      guestPhone: formattedPhone,
      guestAddress: guestAddress.trim(),
      guestCity: guestCity.trim(),
      guestState,
      guestPinCode: guestPinCode.trim(),
      specialRequests: specialRequests.trim() || undefined,
      checkIn,
      checkOut,
      nights,
      roomsCount,
      adults,
      children,
      nightlyRate,
      subtotal,
      taxesAndFees,
      totalPrice,
      paymentMethod,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    aavasaStore.createBooking(newBooking);
    setConfirmedBooking(newBooking);
    showToast(`Reservation ${newBooking.reference} confirmed!`, 'success');
  };

  if (confirmedBooking) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-8 sm:p-10 shadow-sm">
          <div className="flex items-center gap-3 text-[#183C32] mb-4">
            <CheckCircle2 className="w-8 h-8" />
            <span className="text-xs font-medium tracking-wide text-[#C5A46D]">
              Reservation Confirmed
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#242724]">
            Namaste — We Look Forward to Welcoming You
          </h1>
          <p className="mt-2 text-sm text-[#5C625B]">
            Your demonstration reservation has been recorded locally and is immediately visible in My Bookings and the Admin Dashboard.
          </p>

          <div className="mt-7 p-5 rounded-xl bg-[#F8F6F0] border border-[#E5E0D5] flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs text-[#5C625B] block">Booking Reference</span>
              <span className="font-mono-tabular text-xl font-semibold text-[#183C32]">
                {confirmedBooking.reference}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#5C625B] block">Status</span>
              <span className="text-sm font-semibold text-[#183C32]">
                {confirmedBooking.status}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#5C625B] block">Total Amount (Demo)</span>
              <span className="font-mono-tabular text-xl font-semibold text-[#242724]">
                {formatCurrency(confirmedBooking.totalPrice, settings.currency)}
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm border-t border-[#F0ECE1] pt-6">
            <div>
              <p className="text-xs text-[#5C625B]">Property</p>
              <p className="font-semibold text-[#242724] mt-0.5">
                {confirmedBooking.hotelName}
              </p>
              <p className="text-xs text-[#5C625B]">{confirmedBooking.hotelLocation}</p>
            </div>
            <div>
              <p className="text-xs text-[#5C625B]">Accommodation</p>
              <p className="font-semibold text-[#242724] mt-0.5">
                {confirmedBooking.roomName} ({confirmedBooking.roomsCount}{' '}
                {confirmedBooking.roomsCount === 1 ? 'room' : 'rooms'})
              </p>
              <p className="text-xs text-[#5C625B] tabular-nums">
                {confirmedBooking.adults} Adults
                {confirmedBooking.children > 0
                  ? `, ${confirmedBooking.children} Children`
                  : ''}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5C625B]">Stay Dates (DD/MM/YYYY)</p>
              <p className="font-semibold text-[#242724] mt-0.5 tabular-nums">
                {formatReadableDate(confirmedBooking.checkIn)} —{' '}
                {formatReadableDate(confirmedBooking.checkOut)}
              </p>
              <p className="text-xs text-[#5C625B] tabular-nums">
                {confirmedBooking.nights}{' '}
                {confirmedBooking.nights === 1 ? 'night' : 'nights'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5C625B]">Primary Guest & Address</p>
              <p className="font-semibold text-[#242724] mt-0.5">
                {confirmedBooking.guestName} ({confirmedBooking.guestPhone})
              </p>
              <p className="text-xs text-[#5C625B]">
                {confirmedBooking.guestAddress}, {confirmedBooking.guestCity},{' '}
                {confirmedBooking.guestState} – {confirmedBooking.guestPinCode}
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#F0ECE1] flex flex-wrap items-center gap-4">
            <Link
              href="/my-bookings"
              className="px-5 py-2.5 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium transition-colors"
            >
              View My Bookings
            </Link>
            <Link
              href="/hotels"
              className="px-5 py-2.5 rounded-lg border border-[#E5E0D5] hover:border-[#183C32] text-[#242724] text-sm font-medium transition-colors"
            >
              Explore More Stays
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-8">
        <Link
          href={selectedHotel ? `/hotels/${selectedHotel.slug}` : '/hotels'}
          className="inline-flex items-center gap-2 text-sm text-[#5C625B] hover:text-[#183C32] mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Property Details
        </Link>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#242724]">
          Complete Your Reservation
        </h1>
        <p className="mt-1.5 text-sm text-[#5C625B]">
          Review your dates, enter your Indian guest details, and confirm your stay in ₹ INR.
        </p>
      </div>

      <form
        onSubmit={handleConfirmBooking}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#242724]">
              01. Stay & Dates
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Property
                </label>
                <select
                  value={selectedHotel?.id || ''}
                  onChange={(e) => {
                    setSelectedHotelId(e.target.value);
                    setSelectedRoomId('');
                  }}
                  className="w-full h-11 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                >
                  {activeHotels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.destination})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Room Type
                </label>
                <select
                  value={selectedRoom?.id || ''}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                >
                  {availableRooms.length === 0 ? (
                    <option value="">No rooms available</option>
                  ) : (
                    availableRooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} — {formatCurrency(r.pricePerNight, settings.currency)}/nt
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Check-in Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    min={getTodayISO()}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Check-out Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    min={checkIn || getTodayISO()}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
                  />
                </div>
              </div>
            </div>

            {dateError && (
              <p className="text-xs text-red-700 font-medium">{dateError}</p>
            )}

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Rooms
                </label>
                <select
                  value={roomsCount}
                  onChange={(e) => setRoomsCount(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
                >
                  {Array.from(
                    { length: Math.max(1, selectedRoom?.availableCount || 1) },
                    (_, idx) => idx + 1
                  ).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Room' : 'Rooms'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Adults
                </label>
                <select
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Adult' : 'Adults'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Children
                </label>
                <select
                  value={children}
                  onChange={(e) => setChildren(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
                >
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Child' : 'Children'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#242724]">
              02. Guest Information & Address
            </h2>

            <div>
              <label className="block text-xs font-medium text-[#5C625B] mb-1">
                Primary Guest Full Name *
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestNameInput(e.target.value)}
                placeholder="Aarav Deshmukh"
                className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmailInput(e.target.value)}
                  placeholder="guest@aavasa.example"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Mobile Number (+91) *
                </label>
                <div className="flex items-center">
                  <span className="h-11 px-3 inline-flex items-center rounded-l-lg border border-r-0 border-[#E5E0D5] bg-[#EDE9DE] text-xs font-semibold text-[#242724] tabular-nums">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    value={guestPhoneDigits}
                    onChange={(e) => setGuestPhoneDigits(e.target.value)}
                    placeholder="98200 11223"
                    className="w-full h-11 px-3.5 rounded-r-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C625B] mb-1">
                Street Address *
              </label>
              <input
                type="text"
                required
                value={guestAddress}
                onChange={(e) => setGuestAddress(e.target.value)}
                placeholder="Flat 402, Baner Road, Baner"
                className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={guestCity}
                  onChange={(e) => setGuestCity(e.target.value)}
                  placeholder="Pune"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  State *
                </label>
                <select
                  value={guestState}
                  onChange={(e) => setGuestState(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={guestPinCode}
                  onChange={(e) => setGuestPinCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="411045"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] font-mono-tabular"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C625B] mb-1">
                Special Requests (Optional)
              </label>
              <textarea
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Arrival time (IST), Jain/vegetarian dietary preferences, or airport transfer notes..."
                className="w-full p-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
              />
            </div>
          </section>

          <section className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-semibold text-[#242724]">
                03. Payment Method (Simulation)
              </h2>
              <CreditCard className="w-5 h-5 text-[#C5A46D]" />
            </div>

            <div className="p-3.5 rounded-lg bg-[#F8F6F0] border border-[#E5E0D5] flex items-start gap-2.5 text-xs text-[#5C625B]">
              <Info className="w-4 h-4 text-[#183C32] shrink-0 mt-0.5" />
              <span>
                Demonstration Notice: No live UPI, card, or banking transaction is processed. Select a simulated payment option below for assignment evaluation.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  'UPI (demo only)',
                  'Credit/Debit Card (demo only)',
                  'Net Banking (demo only)',
                ] as Booking['paymentMethod'][]
              ).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`p-3.5 rounded-lg border text-left text-xs font-medium transition-colors ${
                    paymentMethod === method
                      ? 'border-[#183C32] bg-[#183C32] text-white'
                      : 'border-[#E5E0D5] bg-[#FFFFFF] text-[#242724] hover:border-[#183C32]'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5 sticky top-24">
          <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl overflow-hidden shadow-sm">
            {selectedRoom && (
              <div className="relative h-48 w-full">
                <SafeImage
                  src={selectedRoom.image}
                  alt={selectedRoom.name}
                  fill
                  className="object-cover"
                />
              </div>
            )}

            <div className="p-6 space-y-5">
              <div>
                <p className="text-xs text-[#C5A46D] font-medium">
                  Reservation Summary
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#242724]">
                  {selectedHotel?.name || 'Select a Property'}
                </h3>
                <p className="text-xs text-[#5C625B]">
                  {selectedRoom?.name || 'No room available'} · {selectedHotel?.location}
                </p>
              </div>

              <div className="py-4 border-y border-[#F0ECE1] grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[#5C625B] block">Check-in (DD/MM/YYYY)</span>
                  <span className="font-semibold text-[#242724] tabular-nums">
                    {formatReadableDate(checkIn)}
                  </span>
                </div>
                <div>
                  <span className="text-[#5C625B] block">Check-out (DD/MM/YYYY)</span>
                  <span className="font-semibold text-[#242724] tabular-nums">
                    {formatReadableDate(checkOut)}
                  </span>
                </div>
                <div>
                  <span className="text-[#5C625B] block">Duration</span>
                  <span className="font-semibold text-[#242724] tabular-nums">
                    {nights} {nights === 1 ? 'night' : 'nights'}
                  </span>
                </div>
                <div>
                  <span className="text-[#5C625B] block">Party</span>
                  <span className="font-semibold text-[#242724] tabular-nums">
                    {roomsCount} {roomsCount === 1 ? 'Room' : 'Rooms'} · {adults} Adults
                    {children > 0 ? `, ${children} Children` : ''}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-[#5C625B]">
                  <span className="tabular-nums">
                    {formatCurrency(nightlyRate, settings.currency)} × {Math.max(1, nights)}{' '}
                    {nights === 1 ? 'night' : 'nights'} × {roomsCount}{' '}
                    {roomsCount === 1 ? 'room' : 'rooms'}
                  </span>
                  <span className="font-mono-tabular text-[#242724]">
                    {formatCurrency(subtotal, settings.currency)}
                  </span>
                </div>

                <div className="flex justify-between text-[#5C625B]">
                  <span className="tabular-nums">
                    Taxes & Hospitality Fees ({settings.taxRatePercent}%)
                  </span>
                  <span className="font-mono-tabular text-[#242724]">
                    {formatCurrency(taxesAndFees, settings.currency)}
                  </span>
                </div>

                <div className="pt-3 border-t border-[#E5E0D5] flex justify-between items-baseline">
                  <span className="font-serif text-lg font-semibold text-[#242724]">
                    Total Amount (₹)
                  </span>
                  <span className="font-mono-tabular text-2xl font-semibold text-[#183C32]">
                    {formatCurrency(totalPrice, settings.currency)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={!selectedRoom || Boolean(dateError)}
                className="w-full py-3.5 px-5 rounded-lg bg-[#183C32] hover:bg-[#112B24] disabled:bg-[#D6D2C4] disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
              >
                Confirm Booking
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#5C625B]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#183C32]" />
                Instant demonstration confirmation · IST (Asia/Kolkata)
              </p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
