'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  IndianRupee,
  Plus,
  Users,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useLumaStore } from '@/hooks/useStore';
import { SEED_BOOKINGS, SEED_CUSTOMERS, SEED_ROOMS } from '@/lib/data/seed';
import { formatCurrency, formatReadableDate } from '@/lib/utils/format';

// Fictional demonstration monthly INR series
const MONTHLY_BASELINE = [
  { month: 'Jul', bookings: 38, revenue: 245000 },
  { month: 'Aug', bookings: 44, revenue: 288000 },
  { month: 'Sep', bookings: 41, revenue: 264000 },
  { month: 'Oct', bookings: 49, revenue: 332000 },
  { month: 'Nov', bookings: 54, revenue: 368000 },
  { month: 'Dec', bookings: 60, revenue: 378000 },
];

export default function AdminDashboardPage() {
  const { hotels, rooms, bookings, customers, settings } = useLumaStore();

  const stats = useMemo(() => {
    const seedRoomInventory = SEED_ROOMS.reduce((s, r) => s + r.availableCount, 0);
    const liveRoomInventory = rooms.reduce((s, r) => s + r.availableCount, 0);
    // Anchor at 124 rooms for demo dataset + live room count changes
    const displayRooms = Math.max(0, 124 + (liveRoomInventory - seedRoomInventory));

    const seedActiveRev = SEED_BOOKINGS.filter(
      (b) => b.status === 'Confirmed' || b.status === 'Completed'
    ).reduce((s, b) => s + b.totalPrice, 0);
    const liveActiveRev = bookings
      .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
      .reduce((s, b) => s + b.totalPrice, 0);
    // Anchor at ₹18,75,000 for demo dataset + live booking revenue changes
    const displayRevenue = Math.max(0, 1875000 + (liveActiveRev - seedActiveRev));

    const displayBookings = Math.max(
      0,
      286 + (bookings.length - SEED_BOOKINGS.length)
    );
    const displayCustomers = Math.max(
      0,
      215 + (customers.length - SEED_CUSTOMERS.length)
    );

    const statusCounts = {
      Confirmed: bookings.filter((b) => b.status === 'Confirmed').length,
      Pending: bookings.filter((b) => b.status === 'Pending').length,
      Completed: bookings.filter((b) => b.status === 'Completed').length,
      Cancelled: bookings.filter((b) => b.status === 'Cancelled').length,
    };

    const byHotel = hotels
      .map((hotel) => {
        const hotelBookings = bookings.filter(
          (b) => b.hotelId === hotel.id && b.status !== 'Cancelled'
        );
        const rev = hotelBookings.reduce((s, b) => s + b.totalPrice, 0);
        return {
          id: hotel.id,
          name: hotel.name,
          destination: hotel.destination,
          bookingsCount: hotelBookings.length,
          revenue: rev,
          rating: hotel.rating,
        };
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return {
      totalHotels: hotels.length,
      totalRoomTypes: rooms.length,
      displayRooms,
      displayBookings,
      displayCustomers,
      displayRevenue,
      liveActiveRev,
      seedActiveRev,
      statusCounts,
      popularHotels: byHotel,
    };
  }, [hotels, rooms, bookings, customers]);

  const monthlySeries = useMemo(() => {
    const revDelta = stats.liveActiveRev - stats.seedActiveRev;
    const countDelta = bookings.length - SEED_BOOKINGS.length;
    return MONTHLY_BASELINE.map((item, idx) =>
      idx === MONTHLY_BASELINE.length - 1
        ? {
            ...item,
            bookings: Math.max(0, item.bookings + countDelta),
            revenue: Math.max(0, item.revenue + revDelta),
          }
        : item
    );
  }, [bookings.length, stats.liveActiveRev, stats.seedActiveRev]);

  const maxMonthlyRev = Math.max(...monthlySeries.map((m) => m.revenue), 1);

  const kpis = [
    {
      label: 'Total Hotels',
      value: String(stats.totalHotels),
      sub: `${hotels.filter((h) => h.status === 'Active').length} active in India`,
      icon: Building2,
    },
    {
      label: 'Total Rooms',
      value: String(stats.displayRooms),
      sub: `${stats.totalRoomTypes} room categories (demo)`,
      icon: BedDouble,
    },
    {
      label: 'Total Bookings',
      value: String(stats.displayBookings),
      sub: 'Fictional demo total + live stays',
      icon: CalendarCheck,
    },
    {
      label: 'Total Customers',
      value: String(stats.displayCustomers),
      sub: 'Registered Indian guests (demo)',
      icon: Users,
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.displayRevenue, settings.currency),
      sub: 'Demo cumulative INR revenue',
      icon: IndianRupee,
    },
  ];

  return (
    <AdminShell
      title="Executive Overview"
      breadcrumb="Dashboard · Demo Business Statistics"
      action={
        <Link
          href="/admin/hotels/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-xs font-medium transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Hotel
        </Link>
      }
    >
      <div className="space-y-8">
        {/* KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-5"
              >
                <div className="flex items-center justify-between text-[#5C625B]">
                  <span className="text-xs font-medium">{kpi.label}</span>
                  <Icon className="w-4 h-4 text-[#C5A46D]" />
                </div>
                <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#242724]">
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs text-[#5C625B]">{kpi.sub}</p>
              </div>
            );
          })}
        </section>

        {/* Chart & Status Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#242724]">
                  Monthly Revenue & Booking Volume (Demo)
                </h2>
                <p className="text-xs text-[#5C625B]">
                  6-month Indian hospitality trend in INR (₹) synced with live booking updates.
                </p>
              </div>
              <span className="font-mono-tabular text-xs text-[#183C32] bg-[#F8F6F0] px-2.5 py-1 rounded border border-[#E5E0D5]">
                {settings.currency} (₹)
              </span>
            </div>

            <div className="grid grid-cols-6 gap-3 sm:gap-5 items-end h-56 pt-4 border-b border-[#E5E0D5] pb-3">
              {monthlySeries.map((bar) => {
                const heightPct = Math.max(14, Math.round((bar.revenue / maxMonthlyRev) * 100));
                return (
                  <div
                    key={bar.month}
                    className="flex flex-col items-center justify-end h-full gap-2 group"
                  >
                    <span className="font-mono-tabular text-[11px] text-[#5C625B] group-hover:text-[#183C32] transition-colors">
                      {formatCurrency(bar.revenue, settings.currency)}
                    </span>
                    <div className="w-full max-w-[44px] flex-1 flex items-end">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full rounded-t-md bg-[#183C32] group-hover:bg-[#C5A46D] transition-colors"
                        title={`${bar.month}: ${bar.bookings} bookings · ${formatCurrency(
                          bar.revenue,
                          settings.currency
                        )}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-6 gap-3 sm:gap-5 pt-2.5 text-center">
              {monthlySeries.map((bar) => (
                <div key={bar.month}>
                  <p className="text-xs font-medium text-[#242724]">{bar.month}</p>
                  <p className="font-mono-tabular text-[11px] text-[#5C625B]">
                    {bar.bookings} stays
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#242724]">
                Booking Status
              </h2>
              <p className="text-xs text-[#5C625B] mt-1">
                Breakdown across {bookings.length} recent sample & live reservations.
              </p>

              <div className="mt-6 space-y-4">
                {(
                  [
                    { label: 'Confirmed', count: stats.statusCounts.Confirmed, color: 'bg-[#183C32]' },
                    { label: 'Pending', count: stats.statusCounts.Pending, color: 'bg-[#C5A46D]' },
                    { label: 'Completed', count: stats.statusCounts.Completed, color: 'bg-[#5C625B]' },
                    { label: 'Cancelled', count: stats.statusCounts.Cancelled, color: 'bg-red-700' },
                  ] as const
                ).map((item) => {
                  const pct =
                    bookings.length > 0
                      ? Math.round((item.count / bookings.length) * 100)
                      : 0;
                  return (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#242724]">{item.label}</span>
                        <span className="font-mono-tabular text-[#5C625B]">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F8F6F0] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <Link
              href="/admin/bookings"
              className="mt-6 w-full text-center py-2.5 rounded-lg border border-[#E5E0D5] hover:border-[#183C32] text-xs font-medium text-[#242724] transition-colors"
            >
              Manage All Bookings
            </Link>
          </div>
        </section>

        {/* Recent Bookings & Popular Hotels */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#F0ECE1] flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-[#242724]">
                Recent Bookings
              </h2>
              <Link
                href="/admin/bookings"
                className="text-xs font-medium text-[#183C32] hover:underline"
              >
                View All
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F0ECE1] text-[11px] font-medium text-[#5C625B] bg-[#F8F6F0]/60">
                    <th className="py-3 px-4">Reference</th>
                    <th className="py-3 px-4">Guest</th>
                    <th className="py-3 px-4">Property</th>
                    <th className="py-3 px-4">Check-in</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE1] text-xs">
                  {bookings.slice(0, 6).map((b) => (
                    <tr key={b.id} className="hover:bg-[#F8F6F0]/50">
                      <td className="py-3 px-4 font-mono-tabular font-medium text-[#183C32]">
                        {b.reference}
                      </td>
                      <td className="py-3 px-4 text-[#242724] font-medium">
                        {b.guestName}
                      </td>
                      <td className="py-3 px-4 text-[#5C625B]">{b.hotelName}</td>
                      <td className="py-3 px-4 text-[#5C625B] tabular-nums whitespace-nowrap">
                        {formatReadableDate(b.checkIn)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-[#242724]">
                        {formatCurrency(b.totalPrice, settings.currency)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-[#242724]">{b.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#F0ECE1] flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-[#242724]">
                Popular Properties
              </h2>
              <Link
                href="/admin/hotels"
                className="text-xs font-medium text-[#183C32] hover:underline"
              >
                Manage Hotels
              </Link>
            </div>
            <div className="divide-y divide-[#F0ECE1]">
              {stats.popularHotels.map((item, idx) => (
                <div
                  key={item.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#242724] truncate">
                      {idx + 1}. {item.name}
                    </p>
                    <p className="text-xs text-[#5C625B]">
                      {item.destination} · {item.rating.toFixed(1)}★
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono-tabular text-sm font-semibold text-[#183C32]">
                      {formatCurrency(item.revenue, settings.currency)}
                    </p>
                    <p className="font-mono-tabular text-[11px] text-[#5C625B]">
                      {item.bookingsCount} stays
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
