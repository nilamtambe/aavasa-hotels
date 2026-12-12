'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Info } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { aavasaStore } from '@/lib/storage/store';
import { isValidEmail, isValidPhone } from '@/lib/validations/forms';
import { useToast } from '@/components/ui/ToastProvider';

export default function CustomerRegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast('Please enter your full name.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    const normalizedPhone = phone.trim().startsWith('+')
      ? phone.trim()
      : `+91 ${phone.trim()}`;
    if (!isValidPhone(normalizedPhone)) {
      showToast('Please enter a valid 10-digit Indian phone number.', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    const result = aavasaStore.registerCustomer({
      name,
      email,
      phone: normalizedPhone,
      city,
      country,
      password,
    });

    if (result.error) {
      showToast(result.error, 'error');
      return;
    }

    showToast('Guest account created! Welcome to AAVASA Hotels.', 'success');
    router.push('/my-bookings');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-8 shadow-sm">
          <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
            AAVASA Hotels Membership
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#242724]">
            Create Guest Account
          </h1>
          <p className="mt-1.5 text-sm text-[#5C625B]">
            Join to manage reservations and save guest preferences across India.
          </p>

          <div className="mt-4 p-3.5 rounded-lg bg-[#F8F6F0] border border-[#E5E0D5] flex items-start gap-2 text-xs text-[#5C625B]">
            <Info className="w-4 h-4 text-[#183C32] shrink-0 mt-0.5" />
            <span>
              Demo registration stores your profile locally in your browser so it is immediately visible in Admin Customers.
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#5C625B] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Kavita Deshpande"
                className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="kavita@aavasa.example"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Phone Number (+91) *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98200 12345"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Pune"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C625B] mb-1">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium transition-colors"
            >
              Create Account (Demo)
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#F0ECE1] flex items-center justify-between text-xs text-[#5C625B]">
            <span>Already have an account?</span>
            <Link href="/login" className="font-semibold text-[#183C32] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
