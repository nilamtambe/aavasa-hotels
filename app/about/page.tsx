import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SafeImage } from '@/components/ui/SafeImage';
import { IMAGE_PATHS } from '@/lib/data/seed';

const VALUES = [
  {
    index: '01.',
    title: 'Indian Hospitality',
    description:
      'Rooted in the warmth of Atithi Devo Bhava—personal care, regional culinary craft, and genuine human connection.',
  },
  {
    index: '02.',
    title: 'Comfort and Quality',
    description:
      'Every room and suite is curated for peaceful sleep, thoughtful amenities, and enduring regional architecture.',
  },
  {
    index: '03.',
    title: 'Memorable Experiences',
    description:
      'From Rajasthan palace evenings to Kerala tea hill mornings, each destination leaves an unforgettable impression.',
  },
  {
    index: '04.',
    title: 'Trust and Transparency',
    description:
      'Clear INR pricing, upfront tax breakdowns, and instant reservation clarity with zero surprises.',
  },
  {
    index: '05.',
    title: 'Exceptional Guest Service',
    description:
      'Attentive local concierges ready to assist with arrivals, transfers, and tailored family itineraries across India.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0]">
      <Navbar />
      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
                About AAVASA Hotels · India, Beautifully Stayed.
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#242724] leading-[1.1] text-balance">
                Discover India&apos;s Finest Stays.
              </h1>
              <p className="text-base text-[#5C625B] leading-relaxed">
                AAVASA Hotels is an Indian hospitality brand created to help travellers discover memorable stays across India&apos;s most beautiful destinations.
              </p>
              <p className="text-base text-[#5C625B] leading-relaxed">
                From the royal charm of Rajasthan and the peaceful backwaters of Kerala to the scenic hills of Maharashtra and the beautiful beaches of Goa, we bring together a collection of distinctive stays for every journey.
              </p>
              <p className="text-base text-[#5C625B] leading-relaxed">
                Our goal is to make discovering, comparing and booking hotels simple, comfortable and enjoyable.
              </p>
              <div className="pt-2">
                <Link
                  href="/hotels"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium transition-colors"
                >
                  Explore Stays
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E5E0D5]">
              <SafeImage
                src={IMAGE_PATHS.jaipurHeritage}
                alt="The Royal Heritage Palace courtyard in Jaipur, Rajasthan"
                fill
                className="object-cover"
              />
            </div>
          </div>

          <div className="mt-20 pt-14 border-t border-[#E5E0D5]">
            <div className="mb-8">
              <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
                Our Values
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#242724]">
                What Guides Every Stay
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {VALUES.map((val) => (
                <div
                  key={val.index}
                  className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-7"
                >
                  <p className="font-serif text-2xl font-semibold text-[#183C32]">
                    {val.index} {val.title}
                  </p>
                  <p className="mt-2.5 text-sm text-[#5C625B] leading-relaxed">
                    {val.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
