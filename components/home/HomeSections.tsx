'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, Award, Compass, ShieldCheck, Star } from 'lucide-react';
import { DESTINATIONS, IMAGE_PATHS } from '@/lib/data/seed';
import { aavasaStore } from '@/lib/storage/store';
import { useLumaStore } from '@/hooks/useStore';
import { isValidEmail } from '@/lib/validations/forms';
import { useToast } from '@/components/ui/ToastProvider';
import { SafeImage } from '@/components/ui/SafeImage';
import { SearchWidget } from '@/components/home/SearchWidget';
import { HotelCard } from '@/components/hotels/HotelCard';

const OFFERS = [
  {
    id: 'offer-1',
    kicker: 'Royal Rajasthan Escape · Valid through March 2027',
    title: 'Complimentary Heritage Dinner in Jaipur & Udaipur',
    description:
      'Reserve three consecutive nights at The Royal Heritage Palace or Lakeview Grand Retreat and enjoy a private courtyard dinner plus palace spa privileges.',
    ctaLabel: 'Explore Rajasthan Stays',
    href: '/hotels?destination=Jaipur',
    image: IMAGE_PATHS.jaipurHeritage,
  },
  {
    id: 'offer-2',
    kicker: 'Coastal & Hill Retreats · Flexible Dates',
    title: 'Breakfast & Private Cabana in Goa and Munnar',
    description:
      'Book an oceanfront villa at Coastal Pearl Resort or tea-slope suite at The Malabar Garden Resort with complimentary daily breakfast.',
    ctaLabel: 'Explore Goa & Kerala',
    href: '/hotels?destination=North+Goa',
    image: IMAGE_PATHS.goaCoastal,
  },
];

const PILLARS = [
  {
    index: '01.',
    icon: Compass,
    title: 'Indian Hospitality',
    description:
      'Every property in the AAVASA Hotels collection celebrates warm Indian welcome, regional architecture, and heartfelt care.',
  },
  {
    index: '02.',
    icon: ShieldCheck,
    title: 'Trust and Transparency',
    description:
      'Clear INR pricing with upfront tax breakdowns, instant reservation confirmation, and zero hidden booking fees.',
  },
  {
    index: '03.',
    icon: Award,
    title: 'Exceptional Guest Service',
    description:
      'From Rajasthan heritage walks and Munnar estate tours to seamless airport transfers, every stay is thoughtfully arranged.',
  },
];

export function HomeSections() {
  const { activeHotels, reviews, settings } = useLumaStore();
  const { showToast } = useToast();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const featuredHotels = activeHotels.filter((h) => h.featured).slice(0, 3);
  const displayedFeatured =
    featuredHotels.length > 0 ? featuredHotels : activeHotels.slice(0, 3);

  const approvedReviews = reviews
    .filter((r) => r.status === 'Approved')
    .slice(0, 3);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(newsletterEmail)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    aavasaStore.subscribeNewsletter(newsletterEmail);
    setSubscribed(true);
    setNewsletterEmail('');
    showToast('Welcome to the AAVASA Hotels Dispatch.', 'success');
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="relative min-h-[620px] lg:min-h-[700px] flex items-end pb-14 pt-28">
        <div className="absolute inset-0 z-0">
          <SafeImage
            src={IMAGE_PATHS.heroPalace}
            alt="AAVASA Hotels heritage palace resort overlooking lake waters at golden hour in India"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#112B24]/85 via-[#112B24]/45 to-[#112B24]/30" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mb-8"
          >
            <p className="text-sm text-[#C5A46D] font-medium tracking-wide mb-3">
              {settings.tagline}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08] tracking-tight text-balance">
              Discover India&apos;s Most Beautiful Stays.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#F8F6F0]/90 max-w-2xl leading-relaxed">
              From royal palaces and peaceful hill retreats to beautiful beach resorts, discover exceptional stays across India.
            </p>
          </motion.div>

          <SearchWidget />
        </div>
      </section>

      {/* Featured Hotels */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
              Curated Collection
            </p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#242724]">
              Handpicked Stays Across India
            </h2>
            <p className="mt-2 text-sm text-[#5C625B] max-w-2xl">
              Discover exceptional hotels and memorable destinations, thoughtfully selected for every kind of traveller.
            </p>
          </div>
          <Link
            href="/hotels"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#183C32] hover:text-[#112B24] border-b border-[#183C32] pb-0.5 self-start sm:self-auto whitespace-nowrap"
          >
            View All Properties
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {displayedFeatured.map((hotel) => (
            <HotelCard
              key={hotel.id}
              hotel={hotel}
              currency={settings.currency}
            />
          ))}
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-20 bg-[#FFFFFF] border-y border-[#E5E0D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
              Destinations
            </p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#242724]">
              Explore India&apos;s Favourite Destinations
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#5C625B] leading-relaxed">
              From royal cities in Rajasthan and misty Maharashtra hill stations to the beaches of Goa and tea valleys of Kerala.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {DESTINATIONS.map((dest) => {
              const liveCount = activeHotels.filter((h) => {
                if (dest.id === 'dest-rajasthan') return h.state === 'Rajasthan';
                if (dest.id === 'dest-maharashtra') return h.state === 'Maharashtra';
                if (dest.id === 'dest-goa') return h.state === 'Goa';
                if (dest.id === 'dest-kerala') return h.state === 'Kerala';
                return h.destination === dest.name;
              }).length;

              return (
                <Link
                  key={dest.id}
                  href={`/hotels?destination=${encodeURIComponent(dest.name)}`}
                  className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-[#E5E0D5] block"
                >
                  <SafeImage
                    src={dest.image}
                    alt={dest.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#112B24]/85 via-[#112B24]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="text-xs text-[#C5A46D] tabular-nums">
                      {liveCount || dest.propertyCount} Properties · {dest.region}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-semibold">
                      {dest.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-white/85 line-clamp-2 leading-relaxed">
                      {dest.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose AAVASA Hotels */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
              The AAVASA Standard
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#242724] text-balance">
              Exceptional Stays, Unforgettable Memories
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#5C625B] leading-relaxed">
              AAVASA Hotels brings together a collection of distinctive Indian stays for every journey—combining comfort, regional character, and transparent direct booking.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-6 pt-6 border-t border-[#E5E0D5]">
              <div>
                <p className="font-serif text-3xl font-semibold text-[#183C32] tabular-nums">
                  {activeHotels.length}
                </p>
                <p className="mt-1 text-xs text-[#5C625B]">Curated Stays</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#183C32] tabular-nums">
                  4.85
                </p>
                <p className="mt-1 text-xs text-[#5C625B]">Average Rating</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#183C32] tabular-nums">
                  27+
                </p>
                <p className="mt-1 text-xs text-[#5C625B]">Indian Cities</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#E5E0D5] bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl px-6 sm:px-8">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.index} className="py-7 flex items-start gap-5">
                  <div className="p-2.5 rounded-lg bg-[#F8F6F0] text-[#183C32] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#242724]">
                      {pillar.index} {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5C625B] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section className="py-20 bg-[#183C32] text-[#F8F6F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
                Seasonal Privileges
              </p>
              <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-white">
                Discover Something Special
              </h2>
            </div>
            <Link
              href="/hotels"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#C5A46D] hover:text-white transition-colors whitespace-nowrap"
            >
              Browse Eligible Hotels
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {OFFERS.map((offer) => (
              <div
                key={offer.id}
                className="bg-[#112B24] border border-white/10 rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
              >
                <div className="sm:col-span-5 relative min-h-[220px]">
                  <SafeImage
                    src={offer.image}
                    alt={offer.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#C5A46D]">{offer.kicker}</p>
                    <h3 className="mt-2 font-serif text-2xl font-semibold text-white leading-snug">
                      {offer.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#D6D2C4] leading-relaxed">
                      {offer.description}
                    </p>
                  </div>
                  <div className="mt-6">
                    <Link
                      href={offer.href}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#C5A46D] text-[#112B24] hover:bg-[#d3b684] transition-colors whitespace-nowrap"
                    >
                      {offer.ctaLabel}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Guest Testimonials */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
            Verified Guest Reflections
          </p>
          <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#242724]">
            Experiences Our Guests Love
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {approvedReviews.map((review) => (
            <blockquote
              key={review.id}
              className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#5C625B]">
                  <span className="truncate">{review.hotelName}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#242724] tabular-nums shrink-0">
                    <Star className="w-3.5 h-3.5 fill-[#C5A46D] text-[#C5A46D]" />
                    {review.rating.toFixed(1)}
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-xl font-semibold text-[#242724]">
                  {review.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#5C625B] leading-relaxed">
                  “{review.comment}”
                </p>
              </div>
              <footer className="mt-6 pt-4 border-t border-[#F0ECE1] text-xs text-[#5C625B]">
                <span className="font-semibold text-[#242724]">{review.customerName}</span>
                <span> · {review.stayType}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-[#FFFFFF] border-t border-[#E5E0D5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
            The AAVASA Hotels Dispatch
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#242724]">
            Your Journey Begins Here
          </h2>
          <p className="mt-3 text-sm text-[#5C625B] max-w-xl mx-auto leading-relaxed">
            Receive seasonal offers, newly curated Indian retreats, and member-first availability straight to your inbox.
          </p>

          {subscribed ? (
            <p className="mt-6 text-sm font-medium text-[#183C32]">
              Thank you — your address has been added to our dispatch list.
            </p>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="w-full h-11 px-4 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] focus:outline-none focus:border-[#183C32]"
              />
              <button
                type="submit"
                className="w-full sm:w-auto h-11 px-6 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
