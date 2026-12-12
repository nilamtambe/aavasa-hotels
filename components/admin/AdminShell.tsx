'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  ChevronDown,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  RotateCcw,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useLumaStore } from '@/hooks/useStore';
import { aavasaStore } from '@/lib/storage/store';
import { useToast } from '@/components/ui/ToastProvider';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

const ADMIN_NAV = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Hotels', href: '/admin/hotels', icon: Building2 },
  { label: 'Rooms', href: '/admin/rooms', icon: BedDouble },
  { label: 'Bookings', href: '/admin/bookings', icon: CalendarCheck },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Reviews', href: '/admin/reviews', icon: MessageSquareQuote },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminShell({
  title,
  breadcrumb,
  action,
  children,
}: {
  title: string;
  breadcrumb?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { adminSession, hydrated } = useLumaStore();
  const { showToast } = useToast();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !adminSession) {
      router.replace('/admin/login');
    }
  }, [hydrated, adminSession, router]);

  const handleSignOut = () => {
    aavasaStore.setAdminSession(null);
    showToast('Signed out of AAVASA Hotels Admin.', 'info');
    router.push('/admin/login');
  };

  const handleResetDemo = () => {
    aavasaStore.resetDemoData();
    setResetConfirmOpen(false);
    setProfileOpen(false);
    showToast('All demonstration hotels, rooms, and bookings restored.', 'success');
  };

  if (!hydrated || !adminSession) {
    return (
      <div className="min-h-screen bg-[#F8F6F0] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-serif text-2xl font-semibold text-[#183C32]">
            AAVASA Hotels Admin
          </p>
          <p className="text-xs text-[#5C625B]">Verifying demonstration session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F6F0] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Dark Forest Green Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#183C32] text-[#F8F6F0] flex flex-col justify-between transition-transform duration-200 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-white/10">
            <Link href="/admin" className="font-serif text-xl font-semibold text-white">
              AAVASA Hotels
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-white/80 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav aria-label="Admin Navigation" className="p-4 space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#C5A46D] text-[#112B24]'
                      : 'text-[#D6D2C4] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium text-[#D6D2C4] hover:bg-white/10 hover:text-white transition-colors"
          >
            <span>View Customer Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <p className="px-3.5 text-[11px] text-white/60">
            Demo Storage Mode (localStorage)
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 h-16 bg-[#FFFFFF] border-b border-[#E5E0D5] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#242724] hover:bg-[#F8F6F0]"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] text-[#5C625B] truncate">
                {breadcrumb || 'AAVASA Hotels Management'}
              </p>
              <h1 className="font-serif text-xl sm:text-2xl font-semibold text-[#242724] truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {action}

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 hover:border-[#183C32] text-sm transition-colors"
              >
                <span className="w-7 h-7 rounded-md bg-[#183C32] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                  AH
                </span>
                <span className="hidden sm:inline text-xs font-medium text-[#242724] whitespace-nowrap">
                  {adminSession.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5C625B]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl shadow-lg py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#F0ECE1]">
                    <p className="text-xs font-semibold text-[#242724]">
                      {adminSession.name}
                    </p>
                    <p className="text-[11px] text-[#5C625B] truncate">
                      {adminSession.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setResetConfirmOpen(true)}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-[#242724] hover:bg-[#F8F6F0] text-left"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#C5A46D]" />
                    Reset Demo Data
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-700 hover:bg-red-50 text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Restore Seeded Demo Data?"
        description="This will reset all hotels, rooms, bookings, reviews, and settings back to their initial seeded values."
        confirmLabel="Restore Demo Data"
        onConfirm={handleResetDemo}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}
