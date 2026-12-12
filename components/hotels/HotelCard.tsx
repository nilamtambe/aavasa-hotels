'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, Star } from 'lucide-react';
import { Hotel } from '@/types';
import { SafeImage } from '@/components/ui/SafeImage';
import { formatCurrency } from '@/lib/utils/format';

interface HotelCardProps {
  hotel: Hotel;
  currency?: 'INR' | 'USD' | 'EUR';
  queryString?: string;
}

export function HotelCard({
  hotel,
  currency = 'INR',
  queryString = '',
}: HotelCardProps) {
  const href = queryString ? `/hotels/${hotel.slug}?${queryString}` : `/hotels/${hotel.slug}`;

  return (
    <article className="group bg-[#FFFFFF] rounded-xl border border-[#E5E0D5] overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col h-full">
      <Link href={href} className="relative aspect-[4/3] w-full overflow-hidden block">
        <SafeImage
          src={hotel.images[0] || ''}
          alt={hotel.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-6 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between gap-3 text-xs text-[#5C625B]">
            <span className="truncate">
              {hotel.destination} · {hotel.propertyType}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[#242724] tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-[#C5A46D] text-[#C5A46D]" />
              {hotel.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="mt-2 font-serif text-2xl font-semibold text-[#242724] leading-snug group-hover:text-[#183C32] transition-colors">
            <Link href={href}>{hotel.name}</Link>
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5C625B]">
            <MapPin className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
            <span className="truncate">{hotel.location}</span>
          </p>

          <p className="mt-3 text-sm text-[#5C625B] leading-relaxed line-clamp-2">
            {hotel.shortDescription}
          </p>

          <p className="mt-3 text-xs text-[#5C625B] truncate">
            {hotel.amenities.slice(0, 3).join(' · ')}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-[#F0ECE1] flex items-center justify-between gap-4">
          <div>
            <span className="text-xs text-[#5C625B] block">From</span>
            <span className="text-lg font-semibold text-[#183C32] tabular-nums">
              {formatCurrency(hotel.startingPrice, currency)}
              <span className="text-xs font-normal text-[#5C625B]"> / night</span>
            </span>
          </div>

          <Link
            href={href}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#183C32] hover:bg-[#112B24] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            View Details
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
