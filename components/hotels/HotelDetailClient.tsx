'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  Clock,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useLumaStore } from '@/hooks/useStore';
import { lumaStore } from '@/lib/storage/store';
import { SafeImage } from '@/components/ui/SafeImage';
import { formatCurrency, formatReadableDate, getDefaultDates } from '@/lib/utils/format';
import { useToast } from '@/components/ui/ToastProvider';

export function HotelDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hotels, rooms, reviews, settings, customerSession, hydrated } = useLumaStore();
  const { showToast } = useToast();

  const defaults = useMemo(() => getDefaultDates(), []);
  const checkIn = searchParams.get('checkIn') || defaults.checkIn;
  const checkOut = searchParams.get('checkOut') || defaults.checkOut;
  const roomsCount = Number(searchParams.get('rooms')) || 1;
  const adultsCount =
    Number(searchParams.get('adults')) || Number(searchParams.get('guests')) || 2;
  const childrenCount = Number(searchParams.get('children')) || 0;

  const hotel = useMemo(
    () => hotels.find((h) => h.slug === slug),
    [hotels, slug]
  );

  const hotelRooms = useMemo(
    () => (hotel ? rooms.filter((r) => r.hotelId === hotel.id) : []),
    [hotel, rooms]
  );

  const approvedReviews = useMemo(
    () =>
      hotel
        ? reviews.filter((r) => r.hotelId === hotel.id && r.status === 'Approved')
        : [],
    [hotel, reviews]
  );

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');

  // Review submission state
  const [reviewName, setReviewName] = useState(customerSession?.name || '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  if (hydrated && !hotel) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#242724]">
          Property Not Found
        </h1>
        <p className="mt-3 text-sm text-[#5C625B]">
          This stay may have been archived or removed from the active collection.
        </p>
        <Link
          href="/hotels"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#183C32] text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Hotels
        </Link>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-[440px] bg-[#EDE9DE] rounded-xl animate-pulse" />
      </div>
    );
  }

  const gallery = hotel.images.length > 0 ? hotel.images : [''];
  const activeRoom =
    hotelRooms.find((r) => r.id === selectedRoomId) ||
    hotelRooms.find((r) => r.status === 'Available' && r.availableCount > 0) ||
    hotelRooms[0];

  const handleBookRoom = (roomId: string) => {
    const params = new URLSearchParams({
      hotelId: hotel.id,
      roomId,
      checkIn,
      checkOut,
      rooms: String(roomsCount),
      adults: String(Math.max(1, adultsCount)),
      children: String(childrenCount),
    });
    router.push(`/booking?${params.toString()}`);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewTitle.trim() || !reviewComment.trim()) {
      showToast('Please complete your name, review title, and reflection.', 'error');
      return;
    }
    lumaStore.addReview({
      id: `rev-${Date.now()}`,
      hotelId: hotel.id,
      hotelName: hotel.name,
      customerName: reviewName.trim(),
      stayType: 'Verified Demo Guest',
      rating: reviewRating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
      createdAt: new Date().toISOString().split('T')[0],
      status: 'Pending',
    });
    setReviewTitle('');
    setReviewComment('');
    showToast(
      'Thank you! Your review has been submitted and is awaiting moderation in Admin Reviews.',
      'success'
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          href="/hotels"
          className="inline-flex items-center gap-2 text-sm text-[#5C625B] hover:text-[#183C32] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Properties
        </Link>
        <span className="text-xs text-[#5C625B]">
          {hotel.destination} · {hotel.propertyType}
        </span>
      </div>

      {/* Header Info */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#242724] tracking-tight">
            {hotel.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-[#5C625B]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#C5A46D]" />
              {hotel.location}, {hotel.country}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#242724] tabular-nums">
              <Star className="w-4 h-4 fill-[#C5A46D] text-[#C5A46D]" />
              {hotel.rating.toFixed(1)} ({hotel.reviewCount} reviews)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-5 bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl px-5 py-3.5 shrink-0">
          <div>
            <span className="text-xs text-[#5C625B] block">Nightly rates from</span>
            <span className="font-serif text-2xl font-semibold text-[#183C32] tabular-nums">
              {formatCurrency(hotel.startingPrice, settings.currency)}
            </span>
          </div>
          {activeRoom && activeRoom.availableCount > 0 && (
            <button
              type="button"
              onClick={() => handleBookRoom(activeRoom.id)}
              className="px-5 py-2.5 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              Book Now
            </button>
          )}
        </div>
      </div>

      {/* Image Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-12">
        <div className="lg:col-span-8 relative aspect-[16/10] rounded-xl overflow-hidden border border-[#E5E0D5] group">
          <SafeImage
            src={gallery[activePhotoIndex] || gallery[0]}
            alt={`${hotel.name} gallery view ${activePhotoIndex + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover"
          />
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#112B24]/85 text-white text-xs font-medium hover:bg-[#112B24] transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Expand Photo
          </button>
        </div>

        <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
          {gallery.slice(0, 3).map((imgUrl, idx) => (
            <button
              key={`${imgUrl}-${idx}`}
              type="button"
              onClick={() => setActivePhotoIndex(idx)}
              className={`relative aspect-[4/3] lg:aspect-[16/9] rounded-xl overflow-hidden border-2 transition-all ${
                activePhotoIndex === idx
                  ? 'border-[#183C32]'
                  : 'border-transparent opacity-80 hover:opacity-100'
              }`}
            >
              <SafeImage
                src={imgUrl}
                alt={`${hotel.name} thumbnail ${idx + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Overview & Contact Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-14">
        <div className="lg:col-span-8 space-y-8">
          <section>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#242724] mb-3">
              About This Sanctuary
            </h2>
            <p className="text-base text-[#5C625B] leading-relaxed">
              {hotel.description}
            </p>
          </section>

          <section className="pt-8 border-t border-[#E5E0D5]">
            <h2 className="font-serif text-2xl font-semibold text-[#242724] mb-4">
              Facilities & Signature Amenities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {hotel.amenities.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 bg-[#FFFFFF] border border-[#E5E0D5] rounded-lg px-4 py-3 text-sm text-[#242724]"
                >
                  <Check className="w-4 h-4 text-[#183C32] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Location & Contact Card */}
        <aside className="lg:col-span-4">
          <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 space-y-5 sticky top-24">
            <h3 className="font-serif text-xl font-semibold text-[#242724] border-b border-[#F0ECE1] pb-3">
              Property Details & Contact
            </h3>
            <div className="space-y-3.5 text-sm text-[#5C625B]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                <span>{hotel.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C5A46D] shrink-0" />
                <span className="tabular-nums">{hotel.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#C5A46D] shrink-0" />
                <span className="truncate">{hotel.email}</span>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-[#F0ECE1]">
                <Clock className="w-4 h-4 text-[#C5A46D] shrink-0" />
                <span className="tabular-nums">
                  Check-in {hotel.checkInTime} · Check-out {hotel.checkOutTime}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Available Rooms */}
      <section id="rooms" className="pt-10 border-t border-[#E5E0D5] mb-16">
        <div className="mb-8">
          <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
            Accommodations
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#242724]">
            Available Rooms & Suites
          </h2>
        </div>

        {hotelRooms.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-10 text-center text-sm text-[#5C625B]">
            No rooms are currently configured for this property. Add rooms via the Admin Panel to make them bookable.
          </div>
        ) : (
          <div className="space-y-6">
            {hotelRooms.map((room) => {
              const isSelected = activeRoom?.id === room.id;
              const isBookable = room.status === 'Available' && room.availableCount > 0;

              return (
                <div
                  key={room.id}
                  className={`bg-[#FFFFFF] rounded-xl border transition-all overflow-hidden grid grid-cols-1 md:grid-cols-12 ${
                    isSelected
                      ? 'border-[#183C32] shadow-md'
                      : 'border-[#E5E0D5] shadow-sm'
                  }`}
                >
                  <div className="md:col-span-4 relative min-h-[220px]">
                    <SafeImage
                      src={room.image}
                      alt={room.name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="md:col-span-8 p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C625B]">
                        <span>
                          {room.type} · {room.sizeSqm} m² · {room.bedConfig}
                        </span>
                        <span className="tabular-nums font-medium text-[#183C32]">
                          {isBookable
                            ? `${room.availableCount} ${
                                room.availableCount === 1 ? 'room' : 'rooms'
                              } remaining`
                            : room.status}
                        </span>
                      </div>

                      <h3 className="mt-2 font-serif text-2xl font-semibold text-[#242724]">
                        {room.name}
                      </h3>

                      <p className="mt-2 text-sm text-[#5C625B] leading-relaxed">
                        {room.description}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#5C625B]">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#C5A46D]" />
                          Up to {room.capacityAdults} Adults
                          {room.capacityChildren > 0
                            ? `, ${room.capacityChildren} Children`
                            : ''}
                        </span>
                        <span>·</span>
                        <span>{room.amenities.join(' · ')}</span>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#F0ECE1] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-xs text-[#5C625B] block">Nightly Rate</span>
                        <span className="font-serif text-2xl font-semibold text-[#183C32] tabular-nums">
                          {formatCurrency(room.pricePerNight, settings.currency)}
                        </span>
                        <span className="text-xs text-[#5C625B]"> / night + taxes</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedRoomId(room.id)}
                          className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'border-[#183C32] bg-[#F8F6F0] text-[#183C32]'
                              : 'border-[#E5E0D5] text-[#242724] hover:border-[#183C32]'
                          }`}
                        >
                          {isSelected ? 'Selected' : 'Select Room'}
                        </button>
                        <button
                          type="button"
                          disabled={!isBookable}
                          onClick={() => handleBookRoom(room.id)}
                          className="px-5 py-2 text-sm font-medium rounded-lg bg-[#183C32] hover:bg-[#112B24] disabled:bg-[#D6D2C4] disabled:cursor-not-allowed text-white transition-colors whitespace-nowrap"
                        >
                          {isBookable ? 'Book Now' : 'Unavailable'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Guest Reviews */}
      <section className="pt-10 border-t border-[#E5E0D5]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-serif text-3xl font-semibold text-[#242724]">
              Guest Reviews
            </h2>

            {approvedReviews.length === 0 ? (
              <p className="text-sm text-[#5C625B]">
                No approved reviews yet for this property. Be the first to share your experience.
              </p>
            ) : (
              <div className="space-y-4">
                {approvedReviews.map((review) => (
                  <article
                    key={review.id}
                    className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6"
                  >
                    <div className="flex items-center justify-between text-xs text-[#5C625B]">
                      <span>
                        {review.customerName} · {review.stayType}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#242724] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#C5A46D] text-[#C5A46D]" />
                        {review.rating.toFixed(1)}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl font-semibold text-[#242724]">
                      {review.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#5C625B] leading-relaxed">
                      {review.comment}
                    </p>
                    <p className="mt-3 text-xs text-[#5C625B] tabular-nums">
                      Reviewed on {formatReadableDate(review.createdAt)}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleReviewSubmit}
              className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 space-y-4"
            >
              <h3 className="font-serif text-2xl font-semibold text-[#242724]">
                Share a Guest Reflection
              </h3>
              <p className="text-xs text-[#5C625B]">
                Submitted reviews appear in the Admin Reviews queue for approval.
              </p>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="Full name"
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Rating
                </label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                >
                  {[5, 4.5, 4, 3.5, 3].map((val) => (
                    <option key={val} value={val}>
                      {val} Stars
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summarize your stay"
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Review
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share details on the architecture, room comfort, and hospitality..."
                  className="w-full p-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium transition-colors"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close photo lightbox"
            className="absolute top-5 right-5 p-2 rounded-lg bg-white/10 text-white hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="relative w-full max-w-5xl aspect-[16/10] rounded-xl overflow-hidden">
            <SafeImage
              src={gallery[activePhotoIndex] || gallery[0]}
              alt={hotel.name}
              fill
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
