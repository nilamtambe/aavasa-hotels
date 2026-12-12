'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, User, LogOut } from 'lucide-react';
import { useLumaStore } from '@/hooks/useStore';
import { lumaStore } from '@/lib/storage/store';
import { useToast } from '@/components/ui/ToastProvider';

const NAV_LINKS = [
  { label: 'Hotels', href: '/hotels' },
  { label: 'My Bookings', href: '/my-bookings' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Admin', href: '/admin' },
];

export function Navbar({ transparent = false }: { transparent?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { customerSession, hydrated } = useLumaStore();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = () => {
    lumaStore.setCustomerSession(null);
    showToast('Signed out of your demo guest account.', 'info');
    setMobileOpen(false);
    router.refresh();
  };

  return (
    <header
      className={`w-full z-40 transition-colors ${
        transparent
          ? 'absolute top-0 left-0 right-0 bg-gradient-to-b from-[#112B24]/75 to-transparent text-white'
          : 'sticky top-0 bg-[#F8F6F0]/95 backdrop-blur-sm border-b border-[#E5E0D5] text-[#242724]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Wordmark */}
        <Link
          href="/"
          className={`font-serif text-2xl sm:text-[26px] font-semibold tracking-tight whitespace-nowrap shrink-0 ${
            transparent ? 'text-white' : 'text-[#183C32]'
          }`}
        >
          AAVASA Hotels
        </Link>

        {/* Zone 2: Concise single-line links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  transparent
                    ? active
                      ? 'border-[#C5A46D] text-white'
                      : 'border-transparent text-white/90 hover:text-white hover:border-white/50'
                    : active
                    ? 'border-[#183C32] text-[#183C32]'
                    : 'border-transparent text-[#5C625B] hover:text-[#242724] hover:border-[#C5A46D]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {hydrated && customerSession ? (
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/my-bookings"
                className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  transparent
                    ? 'bg-white text-[#183C32] hover:bg-[#F8F6F0]'
                    : 'bg-[#183C32] text-white hover:bg-[#112B24]'
                }`}
              >
                <User className="w-4 h-4" />
                <span className="max-w-[140px] truncate">{customerSession.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign Out"
                aria-label="Sign Out"
                className={`p-2 rounded-lg transition-colors ${
                  transparent
                    ? 'text-white/85 hover:text-white hover:bg-white/10'
                    : 'text-[#5C625B] hover:text-[#242724] hover:bg-[#EDE9DE]'
                }`}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className={`hidden md:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                transparent
                  ? 'bg-[#C5A46D] text-[#112B24] hover:bg-[#d3b684]'
                  : 'bg-[#183C32] text-white hover:bg-[#112B24]'
              }`}
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`md:hidden p-2 rounded-lg transition-colors ${
              transparent
                ? 'text-white hover:bg-white/10'
                : 'text-[#242724] hover:bg-[#EDE9DE]'
            }`}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FFFFFF] text-[#242724] border-b border-[#E5E0D5] px-4 py-5 space-y-4 shadow-lg">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-base font-medium text-[#242724] border-b border-[#F2EFE8]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 flex flex-col gap-2.5">
            {hydrated && customerSession ? (
              <>
                <Link
                  href="/my-bookings"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg bg-[#183C32] text-white text-sm font-medium"
                >
                  Signed in as {customerSession.name}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full text-center px-4 py-2.5 rounded-lg border border-[#E5E0D5] text-sm font-medium text-[#242724]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-lg bg-[#183C32] text-white text-sm font-medium"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
