import React, { Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HotelDetailClient } from '@/components/hotels/HotelDetailClient';

export default async function HotelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="h-[440px] bg-[#EDE9DE] rounded-xl animate-pulse" />
            </div>
          }
        >
          <HotelDetailClient slug={slug} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
