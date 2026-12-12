'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useLumaStore } from '@/hooks/useStore';

export function Footer() {
  const { settings } = useLumaStore();

  return (
    <footer className="bg-[#183C32] text-[#F8F6F0] border-t border-[#112B24]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          <div className="md:col-span-4 space-y-4">
            <Link href="/" className="font-serif text-3xl font-semibold tracking-tight text-white">
              {settings.brandName}
            </Link>
            <p className="text-sm text-[#D6D2C4] leading-relaxed max-w-sm">
              {settings.tagline} Handpicked heritage palaces, hill retreats, and coastal resorts across India.
            </p>
            <p className="text-xs text-[#C5A46D]">
              Concierge Hours: {settings.conciergeHours}
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-white">Explore</h3>
            <ul className="space-y-2.5 text-sm text-[#D6D2C4]">
              <li>
                <Link href="/hotels" className="hover:text-white transition-colors">
                  All Properties
                </Link>
              </li>
              <li>
                <Link href="/hotels?destination=Jaipur" className="hover:text-white transition-colors">
                  Jaipur, Rajasthan
                </Link>
              </li>
              <li>
                <Link href="/hotels?destination=North+Goa" className="hover:text-white transition-colors">
                  North Goa
                </Link>
              </li>
              <li>
                <Link href="/hotels?destination=Munnar" className="hover:text-white transition-colors">
                  Munnar, Kerala
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-white">Guest Services</h3>
            <ul className="space-y-2.5 text-sm text-[#D6D2C4]">
              <li>
                <Link href="/my-bookings" className="hover:text-white transition-colors">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Member Sign In
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Concierge
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-[#C5A46D] hover:text-white transition-colors">
                  Admin Management Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-white">Corporate Office (Demo)</h3>
            <ul className="space-y-3 text-sm text-[#D6D2C4]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                <span>
                  AAVASA Hotels – Corporate Office, Office 402, Demo Business Plaza, Baner Road, Baner, Pune, Maharashtra – 411045, India.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C5A46D] shrink-0" />
                <span className="tabular-nums">{settings.supportPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C5A46D] shrink-0" />
                <span>{settings.supportEmail}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D6D2C4]">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p>Demo platform & fictional contact details for assignment presentation · IST (Asia/Kolkata).</p>
        </div>
      </div>
    </footer>
  );
}
