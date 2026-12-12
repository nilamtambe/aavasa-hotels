'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, MapPin, Search } from 'lucide-react';
import { getDefaultDates, getTodayISO } from '@/lib/utils/format';
import { validateDateRange } from '@/lib/validations/forms';
import { INDIAN_DESTINATIONS_BY_REGION } from '@/lib/data/seed';
import { useToast } from '@/components/ui/ToastProvider';

interface SearchWidgetProps {
  initialDestination?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialRooms?: number;
  initialAdults?: number;
  initialChildren?: number;
  compact?: boolean;
}

export function SearchWidget({
  initialDestination = '',
  initialCheckIn,
  initialCheckOut,
  initialRooms = 1,
  initialAdults = 2,
  initialChildren = 0,
  compact = false,
}: SearchWidgetProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const defaults = useMemo(() => getDefaultDates(), []);

  const [destination, setDestination] = useState(initialDestination);
  const [checkIn, setCheckIn] = useState(initialCheckIn || defaults.checkIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut || defaults.checkOut);
  const [rooms, setRooms] = useState(initialRooms);
  const [adults, setAdults] = useState(initialAdults);
  const [children, setChildren] = useState(initialChildren);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dateError = validateDateRange(checkIn, checkOut);
    if (dateError) {
      showToast(dateError, 'error');
      return;
    }
    const params = new URLSearchParams();
    if (destination.trim()) params.set('destination', destination.trim());
    params.set('checkIn', checkIn);
    params.set('checkOut', checkOut);
    params.set('rooms', String(rooms));
    params.set('adults', String(adults));
    params.set('children', String(children));
    params.set('guests', String(adults + children));
    router.push(`/hotels?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl shadow-lg ${
        compact ? 'p-4' : 'p-4 sm:p-5'
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="lg:col-span-3">
          <label
            htmlFor="search-destination"
            className="block text-xs font-medium text-[#5C625B] mb-1.5"
          >
            Destination
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="search-destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] focus:outline-none focus:border-[#183C32]"
            >
              <option value="">Where would you like to go?</option>
              {INDIAN_DESTINATIONS_BY_REGION.map((group) => (
                <optgroup key={group.region} label={group.region}>
                  {group.cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="search-checkin"
            className="block text-xs font-medium text-[#5C625B] mb-1.5"
          >
            Check-in
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="search-checkin"
              type="date"
              min={getTodayISO()}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full h-11 pl-9 pr-2.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums focus:outline-none focus:border-[#183C32]"
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="search-checkout"
            className="block text-xs font-medium text-[#5C625B] mb-1.5"
          >
            Check-out
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="search-checkout"
              type="date"
              min={checkIn || getTodayISO()}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full h-11 pl-9 pr-2.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums focus:outline-none focus:border-[#183C32]"
            />
          </div>
        </div>

        <div className="lg:col-span-3 grid grid-cols-3 gap-2">
          <div>
            <label
              htmlFor="search-rooms"
              className="block text-xs font-medium text-[#5C625B] mb-1.5"
            >
              Rooms
            </label>
            <select
              id="search-rooms"
              value={rooms}
              onChange={(e) => setRooms(Number(e.target.value))}
              className="w-full h-11 px-2.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums focus:outline-none focus:border-[#183C32]"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Rm' : 'Rms'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="search-adults"
              className="block text-xs font-medium text-[#5C625B] mb-1.5"
            >
              Adults
            </label>
            <select
              id="search-adults"
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="w-full h-11 px-2.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums focus:outline-none focus:border-[#183C32]"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="search-children"
              className="block text-xs font-medium text-[#5C625B] mb-1.5"
            >
              Children
            </label>
            <select
              id="search-children"
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="w-full h-11 px-2.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums focus:outline-none focus:border-[#183C32]"
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="lg:col-span-2">
          <button
            type="submit"
            className="w-full h-11 px-4 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Search className="w-4 h-4" />
            Explore Stays
          </button>
        </div>
      </div>
    </form>
  );
}
