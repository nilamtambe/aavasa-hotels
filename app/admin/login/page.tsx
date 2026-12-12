'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Info, Lock, Mail } from 'lucide-react';
import { aavasaStore } from '@/lib/storage/store';
import { useToast } from '@/components/ui/ToastProvider';

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const fillDemoAdmin = () => {
    setEmail('admin@aavasa.example');
    setPassword('Admin@123');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (
      (normalizedEmail === 'admin@aavasa.example' ||
        normalizedEmail === 'admin@lumastay.com') &&
      password === 'Admin@123'
    ) {
      aavasaStore.setAdminSession({
        role: 'admin',
        id: 'admin-1',
        name: 'AAVASA Admin Director',
        email: normalizedEmail,
      });
      showToast('Signed in to AAVASA Hotels Admin Portal.', 'success');
      router.push('/admin');
      return;
    }
    showToast(
      'Invalid demonstration credentials. Use admin@aavasa.example and Admin@123.',
      'error'
    );
  };

  return (
    <div className="min-h-screen bg-[#183C32] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-8 shadow-xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[#5C625B] hover:text-[#183C32] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Customer Website
        </Link>

        <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
          AAVASA Hotels Management Portal
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#242724]">
          Admin Sign In
        </h1>
        <p className="mt-1.5 text-sm text-[#5C625B]">
          Manage Indian properties, room inventory, bookings, and reviews.
        </p>

        {/* Demo Credentials Callout */}
        <div className="mt-5 p-4 rounded-lg bg-[#F8F6F0] border border-[#E5E0D5] text-xs text-[#5C625B] space-y-2">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-[#183C32] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#242724]">Demonstration Only:</strong>{' '}
              Credentials below authenticate via localStorage for evaluation and do not represent production authentication.
            </p>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-[#E5E0D5]">
            <div className="font-mono-tabular text-[11px] text-[#242724]">
              <div>admin@aavasa.example</div>
              <div>Admin@123</div>
            </div>
            <button
              type="button"
              onClick={fillDemoAdmin}
              className="px-3 py-1.5 rounded-md bg-[#183C32] text-white text-xs font-medium hover:bg-[#112B24]"
            >
              Fill Demo
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-medium text-[#5C625B] mb-1"
            >
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aavasa.example"
                className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[#5C625B] mb-1"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium transition-colors"
          >
            Enter Admin Portal
          </button>
        </form>
      </div>
    </div>
  );
}
