'use client';

import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { SafeImage } from '@/components/ui/SafeImage';
import { useToast } from '@/components/ui/ToastProvider';
import { useLumaStore } from '@/hooks/useStore';
import { IMAGE_PATHS } from '@/lib/data/seed';
import { lumaStore } from '@/lib/storage/store';
import { formatCurrency } from '@/lib/utils/format';
import { Room, RoomStatus } from '@/types';

const ROOM_IMAGE_PRESETS = [
  { label: 'Indian Heritage Suite', url: IMAGE_PATHS.indianHeritageSuite },
  { label: 'Jaipur Palace', url: IMAGE_PATHS.jaipurHeritage },
  { label: 'Goa Coastal', url: IMAGE_PATHS.goaCoastal },
  { label: 'Munnar Tea Hills', url: IMAGE_PATHS.keralaHills },
  { label: 'Udaipur Lakeside', url: IMAGE_PATHS.heroPalace },
  { label: 'Forest King Suite', url: IMAGE_PATHS.forestSuite },
];

export default function AdminRoomsPage() {
  const { hotels, rooms, settings } = useLumaStore();
  const { showToast } = useToast();

  const [hotelFilter, setHotelFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null);

  // Room form state
  const [hotelId, setHotelId] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('King Suite');
  const [capacityAdults, setCapacityAdults] = useState(2);
  const [capacityChildren, setCapacityChildren] = useState(1);
  const [bedConfig, setBedConfig] = useState('1 King Bed');
  const [sizeSqm, setSizeSqm] = useState(55);
  const [pricePerNight, setPricePerNight] = useState(4500);
  const [availableCount, setAvailableCount] = useState(3);
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(IMAGE_PATHS.indianHeritageSuite);
  const [status, setStatus] = useState<RoomStatus>('Available');

  const openCreateModal = () => {
    setEditingRoom(null);
    setHotelId(hotels[0]?.id || '');
    setName('');
    setType('King Suite');
    setCapacityAdults(2);
    setCapacityChildren(1);
    setBedConfig('1 King Bed');
    setSizeSqm(55);
    setPricePerNight(4500);
    setAvailableCount(3);
    setDescription('');
    setImage(IMAGE_PATHS.indianHeritageSuite);
    setStatus('Available');
    setModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    setEditingRoom(room);
    setHotelId(room.hotelId);
    setName(room.name);
    setType(room.type);
    setCapacityAdults(room.capacityAdults);
    setCapacityChildren(room.capacityChildren);
    setBedConfig(room.bedConfig);
    setSizeSqm(room.sizeSqm);
    setPricePerNight(room.pricePerNight);
    setAvailableCount(room.availableCount);
    setDescription(room.description);
    setImage(room.image);
    setStatus(room.status);
    setModalOpen(true);
  };

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelId || !name.trim()) {
      showToast('Please select a hotel and enter a room name.', 'error');
      return;
    }
    if (pricePerNight <= 0) {
      showToast('Room nightly price must be greater than 0.', 'error');
      return;
    }

    const payload: Room = {
      id: editingRoom?.id || `room-${Date.now()}`,
      hotelId,
      name: name.trim(),
      type: type.trim() || 'Suite',
      capacityAdults: Number(capacityAdults),
      capacityChildren: Number(capacityChildren),
      bedConfig: bedConfig.trim() || '1 King Bed',
      sizeSqm: Number(sizeSqm),
      pricePerNight: Number(pricePerNight),
      availableCount: Number(availableCount),
      description:
        description.trim() || 'Curated Indian luxury suite with handcrafted regional furnishings.',
      amenities: editingRoom?.amenities || ['Rain Shower', 'Artisanal Tea Bar', 'Organic Cotton Linen'],
      image: image.trim() || IMAGE_PATHS.indianHeritageSuite,
      status,
    };

    lumaStore.upsertRoom(payload);
    setModalOpen(false);
    showToast(
      editingRoom ? `${payload.name} updated.` : `${payload.name} added to inventory.`,
      'success'
    );
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    lumaStore.deleteRoom(deleteTarget.id);
    showToast(`${deleteTarget.name} removed from inventory.`, 'info');
    setDeleteTarget(null);
  };

  const filteredRooms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rooms.filter((r) => {
      if (hotelFilter !== 'All' && r.hotelId !== hotelFilter) return false;
      if (q) {
        const hotelName = hotels.find((h) => h.id === r.hotelId)?.name || '';
        const hay = `${r.name} ${r.type} ${hotelName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rooms, hotels, hotelFilter, query]);

  return (
    <AdminShell
      title="Room Inventory"
      breadcrumb="Portfolio / Rooms"
      action={
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-xs font-medium transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Room
        </button>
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
              placeholder="Search room name, type, or hotel..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
            />
          </div>

          <select
            value={hotelFilter}
            onChange={(e) => setHotelFilter(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#FFFFFF] text-xs font-medium text-[#242724]"
          >
            <option value="All">All Hotels ({hotels.length})</option>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl overflow-hidden">
          {filteredRooms.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#5C625B]">
              No rooms match your filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F8F6F0]/60 text-[11px] font-medium text-[#5C625B]">
                    <th className="py-3.5 px-5">Room</th>
                    <th className="py-3.5 px-4">Hotel</th>
                    <th className="py-3.5 px-4">Capacity</th>
                    <th className="py-3.5 px-4">Available</th>
                    <th className="py-3.5 px-4 text-right">Nightly Price</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE1] text-sm">
                  {filteredRooms.map((room) => {
                    const hotel = hotels.find((h) => h.id === room.hotelId);
                    return (
                      <tr key={room.id} className="hover:bg-[#F8F6F0]/40">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-9 rounded-md overflow-hidden border border-[#E5E0D5] shrink-0">
                              <SafeImage
                                src={room.image}
                                alt={room.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#242724] truncate">
                                {room.name}
                              </p>
                              <p className="text-xs text-[#5C625B]">
                                {room.type} · {room.sizeSqm} m²
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#5C625B]">
                          {hotel?.name || 'Unknown Property'}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#242724] tabular-nums">
                          {room.capacityAdults}A / {room.capacityChildren}C
                        </td>
                        <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#242724]">
                          {room.availableCount}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-[#183C32]">
                          {formatCurrency(room.pricePerNight, settings.currency)}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-[#242724]">
                          {room.status}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(room)}
                              className="p-2 rounded-lg border border-[#E5E0D5] hover:border-[#183C32] text-[#242724]"
                              aria-label={`Edit ${room.name}`}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(room)}
                              className="p-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-700"
                              aria-label={`Delete ${room.name}`}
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

      {/* Add / Edit Room Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl max-w-2xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#F0ECE1]">
              <h2 className="font-serif text-2xl font-semibold text-[#242724]">
                {editingRoom ? `Edit ${editingRoom.name}` : 'Add New Room'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-[#5C625B] hover:text-[#242724]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5C625B] mb-1">
                    Property *
                  </label>
                  <select
                    value={hotelId}
                    onChange={(e) => setHotelId(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                  >
                    {hotels.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C625B] mb-1">
                    Room Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Maharaja Courtyard Suite"
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C625B] mb-1">
                    Room Type
                  </label>
                  <input
                    type="text"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    placeholder="King Suite, Penthouse..."
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C625B] mb-1">
                    Bed Configuration
                  </label>
                  <input
                    type="text"
                    value={bedConfig}
                    onChange={(e) => setBedConfig(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C625B] mb-1">
                    Adults
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={capacityAdults}
                    onChange={(e) => setCapacityAdults(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C625B] mb-1">
                    Children
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    value={capacityChildren}
                    onChange={(e) => setCapacityChildren(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C625B] mb-1">
                    Price / Night (₹)
                  </label>
                  <input
                    type="number"
                    min={500}
                    required
                    value={pricePerNight}
                    onChange={(e) => setPricePerNight(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C625B] mb-1">
                    Available Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={availableCount}
                    onChange={(e) => setAvailableCount(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5C625B] mb-1">
                    Size (m²)
                  </label>
                  <input
                    type="number"
                    min={15}
                    value={sizeSqm}
                    onChange={(e) => setSizeSqm(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C625B] mb-1">
                    Room Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as RoomStatus)}
                    className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                  >
                    <option value="Available">Available</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Unavailable">Unavailable</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1.5">
                  Room Image Preset
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {ROOM_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setImage(preset.url)}
                      className={`px-2.5 py-1 rounded text-xs border ${
                        image === preset.url
                          ? 'bg-[#183C32] text-white border-[#183C32]'
                          : 'bg-[#F8F6F0] text-[#242724] border-[#E5E0D5]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe suite layout, view, and soaking features..."
                  className="w-full p-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-[#F0ECE1]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E5E0D5] text-sm font-medium text-[#242724]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium"
                >
                  {editingRoom ? 'Save Room' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Room Category?"
        description={`Are you sure you want to remove "${deleteTarget?.name}" from this property?`}
        confirmLabel="Delete Room"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminShell>
  );
}
