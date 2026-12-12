'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useLumaStore } from '@/hooks/useStore';
import { lumaStore } from '@/lib/storage/store';
import { formatCurrency, formatReadableDate } from '@/lib/utils/format';
import { useToast } from '@/components/ui/ToastProvider';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Booking, BookingStatus } from '@/types';

function StatusBadge({ status }: { status: BookingStatus }) {
  const styles: Record<BookingStatus, string> = {
    Confirmed: 'text-[#183C32] bg-[#F2F7F4] border-[#C9DED2]',
    Pending: 'text-amber-800 bg-amber-50 border-amber-200',
    Completed: 'text-[#242724] bg-[#F8F6F0] border-[#E5E0D5]',
    Cancelled: 'text-red-800 bg-red-50 border-red-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium ${styles[status]}`}
    >
      {status === 'Confirmed' && <CheckCircle2 className="w-3.5 h-3.5" />}
      {status === 'Pending' && <Clock className="w-3.5 h-3.5" />}
      {status === 'Cancelled' && <XCircle className="w-3.5 h-3.5" />}
      {status}
    </span>
  );
}

export default function MyBookingsPage() {
  const { bookings, settings, customerSession, hydrated } = useLumaStore();
  const { showToast } = useToast();

  const [lookupQuery, setLookupQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const visibleBookings = useMemo(() => {
    const q = lookupQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (customerSession && !q) {
        if (b.guestEmail.toLowerCase() !== customerSession.email.toLowerCase()) {
          return false;
        }
      }
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (q) {
        const hay = `${b.reference} ${b.guestEmail} ${b.guestName} ${b.hotelName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, customerSession, lookupQuery, statusFilter]);

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    lumaStore.updateBookingStatus(cancelTarget.id, 'Cancelled');
    showToast(`Booking ${cancelTarget.reference} has been cancelled.`, 'info');
    if (detailBooking?.id === cancelTarget.id) {
      setDetailBooking({ ...cancelTarget, status: 'Cancelled' });
    }
    setCancelTarget(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0]">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
              Guest Reservations
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#242724]">
              My Bookings
            </h1>
            <p className="mt-1.5 text-sm text-[#5C625B]">
              {customerSession
                ? `Showing reservations for ${customerSession.name} (${customerSession.email}).`
                : 'Search by booking reference or email, or view all demonstration reservations below.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!customerSession && (
              <Link
                href="/login"
                className="px-4 py-2 text-xs font-medium rounded-lg border border-[#183C32] text-[#183C32] hover:bg-[#183C32] hover:text-white transition-colors whitespace-nowrap"
              >
                Sign In as Guest
              </Link>
            )}
            <Link
              href="/hotels"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#183C32] text-white hover:bg-[#112B24] transition-colors whitespace-nowrap"
            >
              Book New Stay
            </Link>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-4 mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="Search reference (e.g. AV-2026-...), hotel, or email..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] focus:outline-none focus:border-[#183C32]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-[#F8F6F0] p-1 rounded-lg">
            {['All', 'Confirmed', 'Pending', 'Completed', 'Cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[#FFFFFF] text-[#183C32] shadow-sm'
                    : 'text-[#5C625B] hover:text-[#242724]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings List */}
        {!hydrated ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : visibleBookings.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-12 text-center">
            <Calendar className="w-10 h-10 text-[#C5A46D] mx-auto mb-3" />
            <h2 className="font-serif text-2xl font-semibold text-[#242724]">
              No reservations found
            </h2>
            <p className="mt-2 text-sm text-[#5C625B] max-w-md mx-auto">
              {customerSession
                ? 'You have no reservations matching the current filter. Try exploring our curated properties.'
                : 'No bookings match your search criteria. Clear filters or create a new reservation.'}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setLookupQuery('');
                  setStatusFilter('All');
                }}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-[#E5E0D5] text-[#242724]"
              >
                Clear Filters
              </button>
              <Link
                href="/hotels"
                className="px-5 py-2 text-sm font-medium rounded-lg bg-[#183C32] text-white"
              >
                Browse Hotels
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleBookings.map((booking) => (
              <article
                key={booking.id}
                className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-tabular text-xs font-medium text-[#183C32] bg-[#F8F6F0] px-2.5 py-1 rounded border border-[#E5E0D5]">
                      {booking.reference}
                    </span>
                    <StatusBadge status={booking.status} />
                  </div>

                  <h2 className="font-serif text-2xl font-semibold text-[#242724]">
                    {booking.hotelName}
                  </h2>
                  <p className="text-sm text-[#5C625B]">
                    {booking.roomName} · {booking.hotelLocation}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5C625B] tabular-nums">
                    <span>
                      <strong className="text-[#242724]">Check-in:</strong>{' '}
                      {formatReadableDate(booking.checkIn)}
                    </span>
                    <span>
                      <strong className="text-[#242724]">Check-out:</strong>{' '}
                      {formatReadableDate(booking.checkOut)} ({booking.nights}{' '}
                      {booking.nights === 1 ? 'night' : 'nights'})
                    </span>
                    <span>
                      <strong className="text-[#242724]">Guest:</strong> {booking.guestName} ({booking.guestEmail})
                    </span>
                  </div>
                </div>

                <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-4 border-t lg:border-t-0 pt-4 lg:pt-0 border-[#F0ECE1] shrink-0">
                  <div className="text-left lg:text-right">
                    <span className="text-xs text-[#5C625B] block">Total Price</span>
                    <span className="font-mono-tabular text-xl font-semibold text-[#183C32]">
                      {formatCurrency(booking.totalPrice, settings.currency)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDetailBooking(booking)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#E5E0D5] hover:border-[#183C32] text-[#242724] transition-colors whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Details
                    </button>
                    {(booking.status === 'Confirmed' || booking.status === 'Pending') && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(booking)}
                        className="px-3.5 py-2 text-xs font-medium rounded-lg border border-red-200 text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <Footer />

      {/* Booking Details Modal */}
      {detailBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#F0ECE1] pb-4">
              <div>
                <p className="font-mono-tabular text-xs text-[#C5A46D]">
                  {detailBooking.reference}
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#242724] mt-0.5">
                  {detailBooking.hotelName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailBooking(null)}
                className="p-1 text-[#5C625B] hover:text-[#242724]"
                aria-label="Close booking details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#5C625B]">Status</span>
                <StatusBadge status={detailBooking.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C625B]">Room Type</span>
                <span className="font-medium text-[#242724]">
                  {detailBooking.roomName} ({detailBooking.roomsCount} rm)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C625B]">Dates</span>
                <span className="font-medium text-[#242724] tabular-nums">
                  {formatReadableDate(detailBooking.checkIn)} —{' '}
                  {formatReadableDate(detailBooking.checkOut)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C625B]">Guest</span>
                <span className="font-medium text-[#242724]">
                  {detailBooking.guestName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#5C625B] shrink-0">Contact</span>
                <span className="text-[#242724] text-right">
                  {detailBooking.guestEmail} · {detailBooking.guestPhone}
                </span>
              </div>
              {detailBooking.guestAddress && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#5C625B] shrink-0">Address</span>
                  <span className="text-[#242724] text-right">
                    {detailBooking.guestAddress}
                    {detailBooking.guestCity ? `, ${detailBooking.guestCity}` : ''}
                    {detailBooking.guestState ? `, ${detailBooking.guestState}` : ''}
                    {detailBooking.guestPinCode ? ` – ${detailBooking.guestPinCode}` : ''}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5C625B]">Payment Method</span>
                <span className="text-[#242724]">{detailBooking.paymentMethod}</span>
              </div>
              {detailBooking.specialRequests && (
                <div className="pt-2 border-t border-[#F0ECE1]">
                  <span className="text-xs text-[#5C625B] block mb-1">
                    Special Requests
                  </span>
                  <p className="text-xs text-[#242724] bg-[#F8F6F0] p-3 rounded-lg">
                    {detailBooking.specialRequests}
                  </p>
                </div>
              )}
              <div className="pt-3 border-t border-[#E5E0D5] space-y-1.5">
                <div className="flex justify-between text-xs text-[#5C625B]">
                  <span>Room Subtotal ({detailBooking.nights} nights)</span>
                  <span className="font-mono-tabular">
                    {formatCurrency(detailBooking.subtotal, settings.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#5C625B]">
                  <span>Taxes & Fees</span>
                  <span className="font-mono-tabular">
                    {formatCurrency(detailBooking.taxesAndFees, settings.currency)}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-base text-[#183C32] pt-1">
                  <span>Total</span>
                  <span className="font-mono-tabular">
                    {formatCurrency(detailBooking.totalPrice, settings.currency)}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#F0ECE1] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDetailBooking(null)}
                className="px-4 py-2 rounded-lg bg-[#183C32] text-white text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Reservation?"
        description={`Are you sure you want to cancel booking ${cancelTarget?.reference} at ${cancelTarget?.hotelName}? This status update is immediately reflected in the Admin Dashboard.`}
        confirmLabel="Cancel Booking"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
