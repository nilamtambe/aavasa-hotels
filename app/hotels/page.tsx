import React, { Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HotelsExplorer } from '@/components/hotels/HotelsExplorer';

export default function HotelsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
              <div className="h-10 w-64 bg-[#EDE9DE] rounded-lg animate-pulse mb-6" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-96 bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl animate-pulse" />
                ))}
              </div>
            </div>
          }
        >
          <HotelsExplorer />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
