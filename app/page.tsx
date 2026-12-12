import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HomeSections } from '@/components/home/HomeSections';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0]">
      <Navbar transparent />
      <div className="flex-1">
        <HomeSections />
      </div>
      <Footer />
    </div>
  );
}
