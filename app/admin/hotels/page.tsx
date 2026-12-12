'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { HotelForm } from '@/components/admin/HotelForm';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { SafeImage } from '@/components/ui/SafeImage';
import { useToast } from '@/components/ui/ToastProvider';
import { useLumaStore } from '@/hooks/useStore';
import { lumaStore } from '@/lib/storage/store';
import { formatCurrency } from '@/lib/utils/format';
import { Hotel } from '@/types';

export default function AdminHotelsPage() {
  const { hotels, rooms, settings } = useLumaStore();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Hotel | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hotels.filter((h) => {
      if (statusFilter !== 'All' && h.status !== statusFilter) return false;
      if (q) {
        const hay = `${h.name} ${h.destination} ${h.location} ${h.propertyType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [hotels, query, statusFilter]);

  const handleSaveEdit = (updated: Hotel) => {
    lumaStore.upsertHotel(updated);
    setEditingHotel(null);
    showToast(`${updated.name} updated across customer and admin views.`, 'success');
  };

  const handleToggleStatus = (hotel: Hotel) => {
    const nextStatus = hotel.status === 'Active' ? 'Inactive' : 'Active';
    lumaStore.upsertHotel({ ...hotel, status: nextStatus });
    showToast(`${hotel.name} marked as ${nextStatus}.`, 'info');
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    lumaStore.deleteHotel(deleteTarget.id);
    showToast(`${deleteTarget.name} and its rooms were removed.`, 'info');
    setDeleteTarget(null);
  };

  return (
    <AdminShell
      title="Hotel Management"
      breadcrumb="Portfolio / Hotels"
      action={
        <Link
          href="/admin/hotels/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-xs font-medium transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add New Hotel
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hotel name, destination, or type..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-[#F8F6F0] p-1 rounded-lg">
            {(['All', 'Active', 'Inactive'] as const).map((st) => (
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
            ))}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#5C625B]">
              No hotels match the current search filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F8F6F0]/60 text-[11px] font-medium text-[#5C625B]">
                    <th className="py-3.5 px-5">Property</th>
                    <th className="py-3.5 px-4">Destination</th>
                    <th className="py-3.5 px-4">Rooms</th>
                    <th className="py-3.5 px-4">Rating</th>
                    <th className="py-3.5 px-4 text-right">Starting Rate</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE1] text-sm">
                  {filtered.map((hotel) => {
                    const roomCount = rooms.filter((r) => r.hotelId === hotel.id).length;
                    return (
                      <tr key={hotel.id} className="hover:bg-[#F8F6F0]/40">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3.5">
                            <div className="relative w-14 h-10 rounded-md overflow-hidden border border-[#E5E0D5] shrink-0">
                              <SafeImage
                                src={hotel.images[0] || ''}
                                alt={hotel.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#242724] truncate">
                                {hotel.name}
                              </p>
                              <p className="text-xs text-[#5C625B] truncate">
                                {hotel.propertyType} · {hotel.location}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#5C625B]">
                          {hotel.destination}
                        </td>
                        <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#242724]">
                          {roomCount} types
                        </td>
                        <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#242724]">
                          {hotel.rating.toFixed(1)}★
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-tabular text-sm font-semibold text-[#183C32]">
                          {formatCurrency(hotel.startingPrice, settings.currency)}
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(hotel)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                              hotel.status === 'Active'
                                ? 'bg-[#F2F7F4] text-[#183C32] border-[#C9DED2]'
                                : 'bg-stone-100 text-[#5C625B] border-stone-300'
                            }`}
                          >
                            {hotel.status}
                          </button>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingHotel(hotel)}
                              className="p-2 rounded-lg border border-[#E5E0D5] hover:border-[#183C32] text-[#242724]"
                              aria-label={`Edit ${hotel.name}`}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(hotel)}
                              className="p-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-700"
                              aria-label={`Delete ${hotel.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Edit Hotel Modal */}
      {editingHotel && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl max-w-3xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#F0ECE1]">
              <h2 className="font-serif text-2xl font-semibold text-[#242724]">
                Edit {editingHotel.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditingHotel(null)}
                className="p-1 text-[#5C625B] hover:text-[#242724]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <HotelForm
              initialHotel={editingHotel}
              onSave={handleSaveEdit}
              onCancel={() => setEditingHotel(null)}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Hotel?"
        description={`Removing ${deleteTarget?.name} will also remove its associated room inventory from the customer website.`}
        confirmLabel="Delete Hotel"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminShell>
  );
}
