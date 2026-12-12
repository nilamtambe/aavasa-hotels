'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useLumaStore } from '@/hooks/useStore';
import { formatCurrency, formatReadableDate } from '@/lib/utils/format';

export default function AdminCustomersPage() {
  const { customers, bookings, settings } = useLumaStore();
  const [query, setQuery] = useState('');

  const enrichedCustomers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers
      .map((c) => {
        const guestBookings = bookings.filter(
          (b) => b.guestEmail.toLowerCase() === c.email.toLowerCase()
        );
        const totalSpend = guestBookings
          .filter((b) => b.status !== 'Cancelled')
          .reduce((sum, b) => sum + b.totalPrice, 0);

        return {
          ...c,
          bookingCount: guestBookings.length,
          totalSpend,
        };
      })
      .filter((c) => {
        if (!q) return true;
        return `${c.name} ${c.email} ${c.city} ${c.country}`.toLowerCase().includes(q);
      });
  }, [customers, bookings, query]);

  return (
    <AdminShell title="Customer Directory" breadcrumb="Guests / Customers">
      <div className="space-y-6">
        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guest name, email, or city..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
            />
          </div>
          <span className="font-mono-tabular text-xs text-[#5C625B]">
            {enrichedCustomers.length} Guests
          </span>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl overflow-hidden">
          {enrichedCustomers.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#5C625B]">
              No matching customers found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F8F6F0]/60 text-[11px] font-medium text-[#5C625B]">
                    <th className="py-3.5 px-5">Customer</th>
                    <th className="py-3.5 px-4">Phone</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">Tier</th>
                    <th className="py-3.5 px-4 text-right">Bookings</th>
                    <th className="py-3.5 px-4 text-right">Lifetime Spend</th>
                    <th className="py-3.5 px-5 text-right">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE1] text-sm">
                  {enrichedCustomers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-[#F8F6F0]/40">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#242724]">{customer.name}</p>
                        <p className="text-xs text-[#5C625B]">{customer.email}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#5C625B]">
                        {customer.phone}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#5C625B]">
                        {customer.city}, {customer.country}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-[#183C32]">
                        {customer.tier}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-xs font-semibold text-[#242724]">
                        {customer.bookingCount}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-xs font-semibold text-[#183C32]">
                        {formatCurrency(customer.totalSpend, settings.currency)}
                      </td>
                      <td className="py-3.5 px-5 text-right text-xs text-[#5C625B] tabular-nums">
                        {formatReadableDate(customer.joinedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
