'use client';

import React, { useMemo, useState } from 'react';
import { Check, Eye, Search, X, XCircle } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/ToastProvider';
import { useLumaStore } from '@/hooks/useStore';
import { lumaStore } from '@/lib/storage/store';
import { formatCurrency, formatReadableDate } from '@/lib/utils/format';
import { Booking, BookingStatus } from '@/types';

export default function AdminBookingsPage() {
  const { bookings, settings } = useLumaStore();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (q) {
        const hay = `${b.reference} ${b.guestName} ${b.guestEmail} ${b.hotelName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, query, statusFilter]);

  const handleStatusUpdate = (booking: Booking, nextStatus: BookingStatus) => {
    lumaStore.updateBookingStatus(booking.id, nextStatus);
    showToast(`Booking ${booking.reference} marked as ${nextStatus}.`, 'success');
    if (detailBooking?.id === booking.id) {
      setDetailBooking({ ...booking, status: nextStatus });
    }
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    handleStatusUpdate(cancelTarget, 'Cancelled');
    setCancelTarget(null);
  };

  return (
    <AdminShell title="Booking Management" breadcrumb="Operations / Bookings">
      <div className="space-y-6">
        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search booking ID, guest name, or hotel..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-[#F8F6F0] p-1 rounded-lg">
            {(['All', 'Confirmed', 'Pending', 'Completed', 'Cancelled'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    statusFilter === st
                      ? 'bg-[#FFFFFF] text-[#183C32] shadow-sm'
                      : 'text-[#5C625B]'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#5C625B]">
              No bookings match the current filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F8F6F0]/60 text-[11px] font-medium text-[#5C625B]">
                    <th className="py-3.5 px-5">Reference</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Hotel & Room</th>
                    <th className="py-3.5 px-4">Dates</th>
                    <th className="py-3.5 px-4 text-right">Total</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE1] text-sm">
                  {filtered.map((booking) => (
                    <tr key={booking.id} className="hover:bg-[#F8F6F0]/40">
                      <td className="py-3.5 px-5 font-mono-tabular text-xs font-semibold text-[#183C32]">
                        {booking.reference}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#242724]">{booking.guestName}</p>
                        <p className="text-xs text-[#5C625B]">{booking.guestEmail}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#242724]">{booking.hotelName}</p>
                        <p className="text-xs text-[#5C625B]">{booking.roomName}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#5C625B] tabular-nums whitespace-nowrap">
                        {formatReadableDate(booking.checkIn)} →{' '}
                        {formatReadableDate(booking.checkOut)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-[#242724]">
                        {formatCurrency(booking.totalPrice, settings.currency)}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={booking.status}
                          onChange={(e) =>
                            handleStatusUpdate(
                              booking,
                              e.target.value as BookingStatus
                            )
                          }
                          aria-label={`Status for ${booking.reference}`}
                          className="h-8 px-2.5 rounded-md border border-[#E5E0D5] bg-[#FFFFFF] text-xs font-medium text-[#242724]"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Pending">Pending</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailBooking(booking)}
                            className="p-2 rounded-lg border border-[#E5E0D5] hover:border-[#183C32] text-[#242724]"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {booking.status !== 'Confirmed' && (
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(booking, 'Confirmed')}
                              className="p-2 rounded-lg border border-[#C9DED2] bg-[#F2F7F4] text-[#183C32]"
                              title="Confirm Booking"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {booking.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(booking)}
                              className="p-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-700"
                              title="Cancel Booking"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {detailBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#F0ECE1] pb-4">
              <div>
                <p className="font-mono-tabular text-xs text-[#C5A46D]">
                  {detailBooking.reference}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#242724]">
                  {detailBooking.hotelName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailBooking(null)}
                className="p-1 text-[#5C625B] hover:text-[#242724]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5C625B]">Guest</span>
                <span className="font-medium text-[#242724]">
                  {detailBooking.guestName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#5C625B] shrink-0">Email / Phone</span>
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
                <span className="text-[#5C625B]">Room</span>
                <span className="text-[#242724]">
                  {detailBooking.roomName} × {detailBooking.roomsCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C625B]">Stay</span>
                <span className="tabular-nums text-[#242724]">
                  {formatReadableDate(detailBooking.checkIn)} —{' '}
                  {formatReadableDate(detailBooking.checkOut)} ({detailBooking.nights} nights)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C625B]">Payment</span>
                <span className="text-[#242724]">{detailBooking.paymentMethod}</span>
              </div>
              <div className="flex justify-between font-semibold pt-2 border-t border-[#F0ECE1]">
                <span>Total Amount</span>
                <span className="font-mono-tabular text-[#183C32]">
                  {formatCurrency(detailBooking.totalPrice, settings.currency)}
                </span>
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
        title="Cancel Customer Booking?"
        description={`Are you sure you want to mark booking ${cancelTarget?.reference} (${cancelTarget?.guestName}) as Cancelled?`}
        confirmLabel="Cancel Booking"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </AdminShell>
  );
}
