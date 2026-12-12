'use client';

import React, { useMemo, useState } from 'react';
import { Check, EyeOff, Star } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useToast } from '@/components/ui/ToastProvider';
import { useLumaStore } from '@/hooks/useStore';
import { lumaStore } from '@/lib/storage/store';
import { formatReadableDate } from '@/lib/utils/format';
import { ReviewStatus } from '@/types';

export default function AdminReviewsPage() {
  const { reviews } = useLumaStore();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<'All' | ReviewStatus>('All');

  const filtered = useMemo(
    () =>
      reviews.filter((r) => (filter === 'All' ? true : r.status === filter)),
    [reviews, filter]
  );

  const handleStatus = (id: string, status: ReviewStatus) => {
    lumaStore.updateReviewStatus(id, status);
    showToast(`Review status updated to ${status}.`, 'success');
  };

  return (
    <AdminShell title="Reviews Moderation" breadcrumb="Guests / Reviews">
      <div className="space-y-6">
        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[#5C625B]">
            Approved reviews are immediately published on the AAVASA Hotels homepage and hotel detail pages.
          </p>
          <div className="flex items-center gap-1.5 bg-[#F8F6F0] p-1 rounded-lg">
            {(['All', 'Approved', 'Pending', 'Hidden'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  filter === st
                    ? 'bg-[#FFFFFF] text-[#183C32] shadow-sm'
                    : 'text-[#5C625B]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-12 text-center text-sm text-[#5C625B]">
              No reviews in this queue.
            </div>
          ) : (
            filtered.map((review) => (
              <article
                key={review.id}
                className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C625B]">
                    <span className="font-semibold text-[#183C32]">
                      {review.hotelName}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#242724] tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#C5A46D] text-[#C5A46D]" />
                      {review.rating.toFixed(1)}
                    </span>
                    <span>·</span>
                    <span>{formatReadableDate(review.createdAt)}</span>
                    <span>·</span>
                    <span
                      className={`font-semibold ${
                        review.status === 'Approved'
                          ? 'text-[#183C32]'
                          : review.status === 'Pending'
                          ? 'text-amber-700'
                          : 'text-[#5C625B]'
                      }`}
                    >
                      {review.status}
                    </span>
                  </div>

                  <h2 className="font-serif text-xl font-semibold text-[#242724]">
                    {review.title}
                  </h2>
                  <p className="text-sm text-[#5C625B] leading-relaxed">
                    “{review.comment}”
                  </p>
                  <p className="text-xs text-[#5C625B]">
                    By {review.customerName} ({review.stayType})
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {review.status !== 'Approved' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(review.id, 'Approved')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-xs font-medium transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}
                  {review.status !== 'Hidden' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(review.id, 'Hidden')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E0D5] hover:border-[#242724] text-[#242724] text-xs font-medium transition-colors"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      Hide
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </AdminShell>
  );
}
