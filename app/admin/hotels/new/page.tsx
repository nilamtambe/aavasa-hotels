'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { HotelForm } from '@/components/admin/HotelForm';
import { lumaStore } from '@/lib/storage/store';
import { useToast } from '@/components/ui/ToastProvider';
import { Hotel } from '@/types';
import { IMAGE_PATHS } from '@/lib/data/seed';

export default function AdminNewHotelPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const handleSave = (hotel: Hotel) => {
    lumaStore.upsertHotel(hotel);
    // Seed a default bookable signature suite so newly created hotels are immediately bookable
    lumaStore.upsertRoom({
      id: `room-${Date.now()}`,
      hotelId: hotel.id,
      name: `${hotel.name} Signature Suite`,
      type: 'Signature Suite',
      capacityAdults: 2,
      capacityChildren: 1,
      bedConfig: '1 King Bed',
      sizeSqm: 58,
      pricePerNight: hotel.startingPrice,
      availableCount: 4,
      description: `Refined signature accommodation at ${hotel.name} featuring local materials and private terrace views.`,
      amenities: hotel.amenities.slice(0, 4),
      image: hotel.images[0] || IMAGE_PATHS.indianHeritageSuite,
      status: 'Available',
    });
    showToast(`${hotel.name} added and published to the customer catalog.`, 'success');
    router.push('/admin/hotels');
  };

  return (
    <AdminShell
      title="Add New Property"
      breadcrumb="Portfolio / Hotels / New"
      action={
        <Link
          href="/admin/hotels"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E0D5] text-xs font-medium text-[#242724] hover:border-[#183C32]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Hotels
        </Link>
      }
    >
      <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 sm:p-8 max-w-4xl">
        <HotelForm
          onSave={handleSave}
          onCancel={() => router.push('/admin/hotels')}
        />
      </div>
    </AdminShell>
  );
}
