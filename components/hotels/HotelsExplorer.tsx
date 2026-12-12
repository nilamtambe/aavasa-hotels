'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SlidersHorizontal, Search, RotateCcw, Building2 } from 'lucide-react';
import { useLumaStore } from '@/hooks/useStore';
import { HotelCard } from '@/components/hotels/HotelCard';
import { formatCurrency, getDefaultDates, getTodayISO } from '@/lib/utils/format';
import { validateDateRange } from '@/lib/validations/forms';
import { INDIAN_DESTINATIONS_BY_REGION } from '@/lib/data/seed';
import { useToast } from '@/components/ui/ToastProvider';
import { PropertyType } from '@/types';

type SortOption = 'recommended' | 'price-asc' | 'price-desc' | 'rating-desc';

const FACILITY_OPTIONS = [
  'Complimentary Breakfast',
  'High-Speed Wi-Fi',
  'Ayurvedic Spa & Wellness',
  'Infinity Pool',
  'Courtyard Reflection Pool',
  'Airport Transfers',
  'EV Charging',
];

export function HotelsExplorer() {
  const searchParams = useSearchParams();
  const { activeHotels, settings, hydrated } = useLumaStore();
  const { showToast } = useToast();
  const defaults = useMemo(() => getDefaultDates(), []);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [destination, setDestination] = useState(
    searchParams.get('destination') || ''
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
  const [adultsCount, setAdultsCount] = useState(
    Number(searchParams.get('adults')) || Number(searchParams.get('guests')) || 2
  );
  const [childrenCount, setChildrenCount] = useState(
    Number(searchParams.get('children')) || 0
  );

  const [maxPrice, setMaxPrice] = useState(20000);
  const [minRating, setMinRating] = useState(0);
  const [selectedTypes, setSelectedTypes] = useState<PropertyType[]>([]);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const propertyTypes = useMemo(
    () => Array.from(new Set(activeHotels.map((h) => h.propertyType))),
    [activeHotels]
  );

  const toggleType = (type: PropertyType) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const toggleFacility = (facility: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(facility)
        ? prev.filter((f) => f !== facility)
        : [...prev, facility]
    );
  };

  const resetAllFilters = () => {
    setQuery('');
    setDestination('');
    setMaxPrice(20000);
    setMinRating(0);
    setSelectedTypes([]);
    setSelectedFacilities([]);
    setSortBy('recommended');
  };

  const handleDateChange = (nextIn: string, nextOut: string) => {
    setCheckIn(nextIn);
    setCheckOut(nextOut);
    const err = validateDateRange(nextIn, nextOut);
    if (err) {
      showToast(err, 'error');
    }
  };

  const filteredHotels = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = activeHotels.filter((hotel) => {
      if (destination) {
        const destMatch =
          hotel.destination.toLowerCase() === destination.toLowerCase() ||
          hotel.state.toLowerCase() === destination.toLowerCase() ||
          hotel.location.toLowerCase().includes(destination.toLowerCase());
        if (!destMatch) return false;
      }
      if (q) {
        const haystack = `${hotel.name} ${hotel.location} ${hotel.destination} ${hotel.state} ${hotel.propertyType}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (hotel.startingPrice > maxPrice) return false;
      if (hotel.rating < minRating) return false;
      if (
        selectedTypes.length > 0 &&
        !selectedTypes.includes(hotel.propertyType)
      ) {
        return false;
      }
      if (
        selectedFacilities.length > 0 &&
        !selectedFacilities.every((f) => hotel.amenities.includes(f))
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.startingPrice - b.startingPrice);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.startingPrice - a.startingPrice);
    } else if (sortBy === 'rating-desc') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);
    }
    return sorted;
  }, [
    activeHotels,
    destination,
    query,
    maxPrice,
    minRating,
    selectedTypes,
    selectedFacilities,
    sortBy,
  ]);

  const carryParams = useMemo(() => {
    const p = new URLSearchParams();
    p.set('checkIn', checkIn);
    p.set('checkOut', checkOut);
    p.set('rooms', String(roomsCount));
    p.set('adults', String(adultsCount));
    p.set('children', String(childrenCount));
    p.set('guests', String(adultsCount + childrenCount));
    return p.toString();
  }, [checkIn, checkOut, roomsCount, adultsCount, childrenCount]);

  const filterSidebar = (
    <div className="space-y-6 bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-5">
      <div className="flex items-center justify-between border-b border-[#F0ECE1] pb-3">
        <h2 className="font-serif text-xl font-semibold text-[#242724]">Filters</h2>
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#183C32] hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* Max Nightly Rate */}
      <div>
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-medium text-[#242724]">Max Nightly Rate</span>
          <span className="font-mono-tabular text-xs font-medium text-[#183C32]">
            Up to {formatCurrency(maxPrice, settings.currency)}
          </span>
        </div>
        <input
          type="range"
          min={2000}
          max={20000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#183C32]"
          aria-label="Maximum nightly price"
        />
        <div className="flex justify-between text-[11px] text-[#5C625B] tabular-nums mt-1">
          <span>₹2,000</span>
          <span>₹20,000+</span>
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="pt-4 border-t border-[#F0ECE1]">
        <p className="text-sm font-medium text-[#242724] mb-2.5">Minimum Rating</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'All Ratings', value: 0 },
            { label: '4.5+ Stars', value: 4.5 },
            { label: '4.8+ Stars', value: 4.8 },
            { label: '4.9+ Stars', value: 4.9 },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setMinRating(opt.value)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                minRating === opt.value
                  ? 'bg-[#183C32] text-white border-[#183C32]'
                  : 'bg-[#F8F6F0] text-[#242724] border-[#E5E0D5] hover:border-[#183C32]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Property Types */}
      <div className="pt-4 border-t border-[#F0ECE1]">
        <p className="text-sm font-medium text-[#242724] mb-2.5">Property Type</p>
        <div className="space-y-2">
          {propertyTypes.map((type) => (
            <label
              key={type}
              className="flex items-center gap-2.5 text-sm text-[#5C625B] cursor-pointer hover:text-[#242724]"
            >
              <input
                type="checkbox"
                checked={selectedTypes.includes(type)}
                onChange={() => toggleType(type)}
                className="rounded border-[#E5E0D5] accent-[#183C32] w-4 h-4"
              />
              <span>{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Facilities */}
      <div className="pt-4 border-t border-[#F0ECE1]">
        <p className="text-sm font-medium text-[#242724] mb-2.5">Facilities</p>
        <div className="space-y-2">
          {FACILITY_OPTIONS.map((facility) => (
            <label
              key={facility}
              className="flex items-center gap-2.5 text-sm text-[#5C625B] cursor-pointer hover:text-[#242724]"
            >
              <input
                type="checkbox"
                checked={selectedFacilities.includes(facility)}
                onChange={() => toggleFacility(facility)}
                className="rounded border-[#E5E0D5] accent-[#183C32] w-4 h-4"
              />
              <span>{facility}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header & Inline Search Bar */}
      <div className="mb-8">
        <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
          AAVASA Hotels Collection
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#242724]">
          {destination ? `Properties in ${destination}` : 'Handpicked Stays Across India'}
        </h1>

        <div className="mt-6 bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-3">
            <label htmlFor="list-query" className="block text-xs font-medium text-[#5C625B] mb-1">
              Search Name or City
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="list-query"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Where would you like to go?"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] focus:outline-none focus:border-[#183C32]"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="list-dest" className="block text-xs font-medium text-[#5C625B] mb-1">
              Destination
            </label>
            <select
              id="list-dest"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] focus:outline-none focus:border-[#183C32]"
            >
              <option value="">All Destinations</option>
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

          <div className="lg:col-span-2">
            <label htmlFor="list-in" className="block text-xs font-medium text-[#5C625B] mb-1">
              Check-in
            </label>
            <input
              id="list-in"
              type="date"
              min={getTodayISO()}
              value={checkIn}
              onChange={(e) => handleDateChange(e.target.value, checkOut)}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums focus:outline-none focus:border-[#183C32]"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="list-out" className="block text-xs font-medium text-[#5C625B] mb-1">
              Check-out
            </label>
            <input
              id="list-out"
              type="date"
              min={checkIn || getTodayISO()}
              value={checkOut}
              onChange={(e) => handleDateChange(checkIn, e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums focus:outline-none focus:border-[#183C32]"
            />
          </div>

          <div className="lg:col-span-3 grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="list-rooms" className="block text-xs font-medium text-[#5C625B] mb-1">
                Rooms
              </label>
              <select
                id="list-rooms"
                value={roomsCount}
                onChange={(e) => setRoomsCount(Number(e.target.value))}
                className="w-full h-10 px-2 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="list-adults" className="block text-xs font-medium text-[#5C625B] mb-1">
                Adults
              </label>
              <select
                id="list-adults"
                value={adultsCount}
                onChange={(e) => setAdultsCount(Number(e.target.value))}
                className="w-full h-10 px-2 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="list-children" className="block text-xs font-medium text-[#5C625B] mb-1">
                Children
              </label>
              <select
                id="list-children"
                value={childrenCount}
                onChange={(e) => setChildrenCount(Number(e.target.value))}
                className="w-full h-10 px-2 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
              >
                {[0, 1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <p className="text-sm text-[#5C625B] tabular-nums">
          {hydrated ? (
            <>
              Showing <span className="font-semibold text-[#242724]">{filteredHotels.length}</span>{' '}
              {filteredHotels.length === 1 ? 'property' : 'properties'}
            </>
          ) : (
            'Loading properties...'
          )}
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowMobileFilters((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#FFFFFF] border border-[#E5E0D5] rounded-lg text-[#242724]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {showMobileFilters ? 'Hide Filters' : 'Filters'}
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs text-[#5C625B] whitespace-nowrap">
              Sort by
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-9 px-3 rounded-lg border border-[#E5E0D5] bg-[#FFFFFF] text-xs font-medium text-[#242724] focus:outline-none focus:border-[#183C32]"
            >
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Rating: Highest</option>
            </select>
          </div>
        </div>
      </div>

      {showMobileFilters && <div className="lg:hidden mb-6">{filterSidebar}</div>}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          {filterSidebar}
        </aside>

        <div className="lg:col-span-9">
          {filteredHotels.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-12 text-center">
              <Building2 className="w-10 h-10 text-[#C5A46D] mx-auto mb-3" />
              <h3 className="font-serif text-2xl font-semibold text-[#242724]">
                No matching properties found
              </h3>
              <p className="mt-2 text-sm text-[#5C625B] max-w-md mx-auto">
                Try adjusting your price range, clearing a facility filter, or exploring all curated Indian destinations.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-6 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#183C32] text-white hover:bg-[#112B24] transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredHotels.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                  currency={settings.currency}
                  queryString={carryParams}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
