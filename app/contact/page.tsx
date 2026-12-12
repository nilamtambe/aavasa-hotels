'use client';

import React, { useState } from 'react';
import { Clock, Mail, MapPin, Phone, CheckCircle2, Info } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useLumaStore } from '@/hooks/useStore';
import { isValidEmail } from '@/lib/validations/forms';
import { useToast } from '@/components/ui/ToastProvider';

export default function ContactPage() {
  const { settings } = useLumaStore();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Hotel Reservation Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter your name.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    if (message.trim().length < 10) {
      showToast('Please share a brief message (at least 10 characters).', 'error');
      return;
    }
    setSubmitted(true);
    showToast('Your concierge inquiry has been received (demo).', 'success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0]">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#C5A46D] tracking-wide">
            Concierge & Corporate Desk
          </p>
          <h1 className="mt-1.5 font-serif text-4xl sm:text-5xl font-semibold text-[#242724]">
            Speak With AAVASA Hotels
          </h1>
          <p className="mt-3 text-base text-[#5C625B] leading-relaxed">
            Planning a family palace stay in Rajasthan, a Sahyadri getaway from Pune, or a coastal retreat in Goa? Reach out to our hospitality desk.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-7 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#242724]">
                AAVASA Hotels – Corporate Office
              </h2>

              <div className="p-3.5 rounded-lg bg-[#F8F6F0] border border-[#E5E0D5] flex items-start gap-2 text-xs text-[#5C625B]">
                <Info className="w-4 h-4 text-[#183C32] shrink-0 mt-0.5" />
                <span>
                  Demo Notice: The address, email, and telephone number below are fictional placeholder contact details created for this assignment.
                </span>
              </div>

              <div className="space-y-4 text-sm text-[#5C625B]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#242724]">Pune, Maharashtra, India</p>
                    <p className="mt-0.5 leading-relaxed">
                      Office 402, Demo Business Plaza,
                      <br />
                      Baner Road, Baner,
                      <br />
                      Pune, Maharashtra – 411045,
                      <br />
                      India.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#242724]">Phone (Demo)</p>
                    <p className="tabular-nums">{settings.supportPhone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#242724]">Email (Demo)</p>
                    <p>{settings.supportEmail}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-2 border-t border-[#F0ECE1]">
                  <Clock className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#242724]">Operating Hours (IST)</p>
                    <p>{settings.conciergeHours}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-7 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#183C32] mx-auto" />
                  <h2 className="font-serif text-3xl font-semibold text-[#242724]">
                    Inquiry Received
                  </h2>
                  <p className="text-sm text-[#5C625B] max-w-md mx-auto">
                    Thank you, {name}. Your demonstration inquiry regarding “{subject}” has been logged.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="mt-4 px-5 py-2.5 rounded-lg bg-[#183C32] text-white text-sm font-medium"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="font-serif text-2xl font-semibold text-[#242724] mb-2">
                    Send a Direct Message
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#5C625B] mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Deshmukh"
                        className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C625B] mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aarav@aavasa.example"
                        className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C625B] mb-1">
                      Inquiry Topic
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                    >
                      <option value="Hotel Reservation Inquiry">
                        Hotel Reservation Inquiry
                      </option>
                      <option value="Group & Family Retreats">
                        Group & Family Retreats
                      </option>
                      <option value="Existing Booking Modification">
                        Existing Booking Modification
                      </option>
                      <option value="Property Partnership in India">
                        Property Partnership in India
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C625B] mb-1">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share preferred travel dates, Indian destination, or special arrangements..."
                      className="w-full p-3.5 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium transition-colors"
                  >
                    Submit Concierge Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
