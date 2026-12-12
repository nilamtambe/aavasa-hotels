'use client';

import React, { useState } from 'react';
import { IMAGE_PATHS, INDIAN_STATES } from '@/lib/data/seed';
import { slugify } from '@/lib/utils/format';
import { isValidEmail } from '@/lib/validations/forms';
import { Hotel, HotelStatus, PropertyType } from '@/types';
import { SafeImage } from '@/components/ui/SafeImage';
import { useToast } from '@/components/ui/ToastProvider';

const PROPERTY_TYPES: PropertyType[] = [
  'Heritage Palace',
  'Lakefront Retreat',
  'Beach Resort',
  'Hill Retreat',
  'Boutique Hotel',
  'Garden Resort',
  'Mountain Lodge',
  'Heritage Residency',
];

const AMENITY_PRESETS = [
  'Courtyard Reflection Pool',
  'Infinity Pool',
  'Ayurvedic Spa & Wellness',
  'Complimentary Breakfast',
  'High-Speed Wi-Fi',
  'Chauffeur Transfers',
  'Airport Transfers',
  'EV Charging',
  '24-Hour Concierge',
  'Heritage Walk Tours',
];

const IMAGE_PRESETS = [
  { label: 'Udaipur Palace', url: IMAGE_PATHS.heroPalace },
  { label: 'Jaipur Heritage', url: IMAGE_PATHS.jaipurHeritage },
  { label: 'Goa Coastal', url: IMAGE_PATHS.goaCoastal },
  { label: 'Kerala Tea Hills', url: IMAGE_PATHS.keralaHills },
  { label: 'Heritage Suite', url: IMAGE_PATHS.indianHeritageSuite },
  { label: 'Forest King Suite', url: IMAGE_PATHS.forestSuite },
];

interface HotelFormProps {
  initialHotel?: Hotel;
  onSave: (hotel: Hotel) => void;
  onCancel: () => void;
}

export function HotelForm({ initialHotel, onSave, onCancel }: HotelFormProps) {
  const { showToast } = useToast();

  const [name, setName] = useState(initialHotel?.name || '');
  const [destination, setDestination] = useState(initialHotel?.destination || 'Pune');
  const [stateName, setStateName] = useState(initialHotel?.state || 'Maharashtra');
  const [location, setLocation] = useState(initialHotel?.location || '');
  const [country, setCountry] = useState(initialHotel?.country || 'India');
  const [propertyType, setPropertyType] = useState<PropertyType>(
    initialHotel?.propertyType || 'Boutique Hotel'
  );
  const [rating, setRating] = useState(initialHotel?.rating ?? 4.8);
  const [startingPrice, setStartingPrice] = useState(initialHotel?.startingPrice ?? 5500);
  const [shortDescription, setShortDescription] = useState(
    initialHotel?.shortDescription || ''
  );
  const [description, setDescription] = useState(initialHotel?.description || '');
  const [amenities, setAmenities] = useState<string[]>(
    initialHotel?.amenities || [
      'Complimentary Breakfast',
      'High-Speed Wi-Fi',
      '24-Hour Concierge',
    ]
  );
  const [primaryImage, setPrimaryImage] = useState(
    initialHotel?.images[0] || IMAGE_PATHS.jaipurHeritage
  );
  const [phone, setPhone] = useState(initialHotel?.phone || '+91 00000 00000');
  const [email, setEmail] = useState(initialHotel?.email || 'hello@aavasa.example');
  const [address, setAddress] = useState(initialHotel?.address || '');
  const [status, setStatus] = useState<HotelStatus>(initialHotel?.status || 'Active');
  const [featured, setFeatured] = useState(initialHotel?.featured ?? false);

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      showToast('Please choose an image smaller than 1.5 MB for local demo storage.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPrimaryImage(reader.result);
        showToast('Image uploaded for preview.', 'info');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast('Please enter a hotel name.', 'error');
      return;
    }
    if (!location.trim() || !destination.trim()) {
      showToast('Please enter both destination city and full location.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showToast('Please enter a valid property email.', 'error');
      return;
    }
    if (startingPrice <= 0) {
      showToast('Starting nightly price must be greater than zero.', 'error');
      return;
    }

    const hotel: Hotel = {
      id: initialHotel?.id || `hotel-${Date.now()}`,
      slug: initialHotel?.slug || `${slugify(name)}-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      destination: destination.trim(),
      state: stateName.trim(),
      location: location.trim(),
      country: country.trim() || 'India',
      propertyType,
      rating: Number(rating),
      reviewCount: initialHotel?.reviewCount ?? 18,
      startingPrice: Number(startingPrice),
      shortDescription:
        shortDescription.trim() ||
        'Thoughtfully curated Indian stay by AAVASA Hotels.',
      description:
        description.trim() ||
        shortDescription.trim() ||
        'Curated Indian hospitality retreat offering serene suites and regional dining.',
      amenities: amenities.length > 0 ? amenities : ['High-Speed Wi-Fi'],
      images: [
        primaryImage.trim() || IMAGE_PATHS.jaipurHeritage,
        IMAGE_PATHS.indianHeritageSuite,
        IMAGE_PATHS.heroPalace,
      ],
      featured,
      status,
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim() || `${location.trim()}, ${stateName.trim()}, India`,
      checkInTime: initialHotel?.checkInTime || '14:00 IST',
      checkOutTime: initialHotel?.checkOutTime || '11:00 IST',
      createdAt: initialHotel?.createdAt || new Date().toISOString(),
    };

    onSave(hotel);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Hotel Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Deccan Heritage Haveli"
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Property Type
          </label>
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value as PropertyType)}
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          >
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Destination City *
          </label>
          <input
            type="text"
            required
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Jaipur, Udaipur, Pune, North Goa..."
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            State
          </label>
          <select
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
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
            City & State Display *
          </label>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Baner, Pune, Maharashtra"
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#5C625B] mb-1">
              Starting Price (₹ INR)
            </label>
            <input
              type="number"
              min={1000}
              required
              value={startingPrice}
              onChange={(e) => setStartingPrice(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C625B] mb-1">
              Star Rating (1–5)
            </label>
            <input
              type="number"
              min={1}
              max={5}
              step={0.1}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Image Selector + Upload */}
      <div className="p-4 rounded-xl bg-[#F8F6F0] border border-[#E5E0D5] space-y-3">
        <label className="block text-xs font-medium text-[#242724]">
          Primary Hotel Photography
        </label>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-4 relative aspect-[4/3] rounded-lg overflow-hidden border border-[#E5E0D5]">
            <SafeImage src={primaryImage} alt={name || 'Hotel Preview'} fill className="object-cover" />
          </div>
          <div className="md:col-span-8 space-y-3">
            <div className="flex flex-wrap gap-2">
              {IMAGE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setPrimaryImage(preset.url)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                    primaryImage === preset.url
                      ? 'bg-[#183C32] text-white border-[#183C32]'
                      : 'bg-[#FFFFFF] text-[#242724] border-[#E5E0D5]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={primaryImage}
                onChange={(e) => setPrimaryImage(e.target.value)}
                placeholder="/images/... or https://..."
                className="flex-1 h-9 px-3 rounded-lg border border-[#E5E0D5] bg-[#FFFFFF] text-xs text-[#242724]"
              />
              <label className="inline-flex items-center justify-center px-3 h-9 rounded-lg border border-[#E5E0D5] bg-[#FFFFFF] text-xs font-medium text-[#242724] cursor-pointer hover:border-[#183C32] whitespace-nowrap">
                Upload Image
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#5C625B] mb-1">
          Short Card Summary
        </label>
        <input
          type="text"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="One-line highlight for hotel cards..."
          className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#5C625B] mb-1">
          Full Editorial Description
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detailed overview shown on the property detail page..."
          className="w-full p-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
        />
      </div>

      <div>
        <p className="text-xs font-medium text-[#5C625B] mb-2">Amenities & Facilities</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {AMENITY_PRESETS.map((item) => (
            <label
              key={item}
              className="flex items-center gap-2 text-xs text-[#242724] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={amenities.includes(item)}
                onChange={() => toggleAmenity(item)}
                className="accent-[#183C32]"
              />
              <span>{item}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Contact Phone (+91)
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Contact Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Country
          </label>
          <input
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Street Address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Baner Road, Pune – 411045"
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E5E0D5]">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-[#5C625B]">Status:</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as HotelStatus)}
              className="h-9 px-3 rounded-lg border border-[#E5E0D5] bg-[#FFFFFF] text-xs font-medium text-[#242724]"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-[#242724] cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-[#183C32]"
            />
            Featured on Homepage
          </label>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-[#E5E0D5] text-[#242724]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-sm font-medium rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white transition-colors"
          >
            {initialHotel ? 'Save Changes' : 'Create Hotel'}
          </button>
        </div>
      </div>
    </form>
  );
}
