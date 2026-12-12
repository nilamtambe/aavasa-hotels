'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Info, Lock, Mail } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { aavasaStore } from '@/lib/storage/store';
import { isValidEmail } from '@/lib/validations/forms';
import { useToast } from '@/components/ui/ToastProvider';

export default function CustomerLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const fillDemoGuest = () => {
    setEmail('aarav.deshmukh@aavasa.example');
    setPassword('Guest@123');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    const customers = aavasaStore.getCustomers();
    const matched = customers.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!matched) {
      showToast(
        'No guest account found for that email. Use the Demo Guest fill or create an account.',
        'error'
      );
      return;
    }

    if (matched.password && matched.password !== password) {
      showToast('Incorrect password for this demo account.', 'error');
      return;
    }

    aavasaStore.setCustomerSession({
      role: 'customer',
      id: matched.id,
      name: matched.name,
      email: matched.email,
    });
    showToast(`Welcome back, ${matched.name}.`, 'success');
    router.push('/my-bookings');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-8 shadow-sm">
          <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
            AAVASA Hotels Member Access
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#242724]">
            Guest Sign In
          </h1>
          <p className="mt-1.5 text-sm text-[#5C625B]">
            Access your Indian stay reservations and streamline future bookings.
          </p>

          {/* Clear Demo Disclaimer */}
          <div className="mt-5 p-4 rounded-lg bg-[#F8F6F0] border border-[#E5E0D5] text-xs text-[#5C625B] space-y-2">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-[#183C32] shrink-0 mt-0.5" />
              <p>
                <strong className="text-[#242724]">Demo Authentication Notice:</strong>{' '}
                This uses browser localStorage for demonstration purposes and is distinct from production encrypted identity providers.
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="font-mono-tabular text-[11px] text-[#242724]">
                aarav.deshmukh@aavasa.example / Guest@123
              </span>
              <button
                type="button"
                onClick={fillDemoGuest}
                className="text-xs font-semibold text-[#183C32] hover:underline shrink-0"
              >
                Use Demo Guest
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-[#5C625B] mb-1"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav.deshmukh@aavasa.example"
                  className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] focus:outline-none focus:border-[#183C32]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-[#5C625B] mb-1"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#C5A46D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724] focus:outline-none focus:border-[#183C32]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium transition-colors"
            >
              Sign In (Demo)
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#F0ECE1] flex items-center justify-between text-xs text-[#5C625B]">
            <span>New to AAVASA Hotels?</span>
            <Link href="/register" className="font-semibold text-[#183C32] hover:underline">
              Create Guest Account
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
