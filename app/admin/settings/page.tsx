'use client';

import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/ToastProvider';
import { useLumaStore } from '@/hooks/useStore';
import { lumaStore } from '@/lib/storage/store';
import { isValidEmail } from '@/lib/validations/forms';
import { PlatformSettings } from '@/types';

function SettingsForm({
  initialSettings,
  onRequestReset,
}: {
  initialSettings: PlatformSettings;
  onRequestReset: () => void;
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState<PlatformSettings>(initialSettings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brandName.trim()) {
      showToast('Platform / Brand name is required.', 'error');
      return;
    }
    if (!isValidEmail(form.supportEmail)) {
      showToast('Please enter a valid support email.', 'error');
      return;
    }
    if (form.taxRatePercent < 0 || form.taxRatePercent > 40) {
      showToast('Tax rate must be between 0% and 40%.', 'error');
      return;
    }

    lumaStore.saveSettings(form);
    showToast('Platform settings saved and applied across AAVASA Hotels.', 'success');
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-xl p-6 sm:p-8 space-y-5"
    >
      <h2 className="font-serif text-2xl font-semibold text-[#242724] border-b border-[#F0ECE1] pb-3">
        Brand & Contact Configuration
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Brand / Hotel Group Name
          </label>
          <input
            type="text"
            required
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Tagline
          </label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Support Email
          </label>
          <input
            type="email"
            required
            value={form.supportEmail}
            onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Support Phone
          </label>
          <input
            type="text"
            value={form.supportPhone}
            onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#5C625B] mb-1">
          Headquarters Address
        </label>
        <input
          type="text"
          value={form.headquartersAddress}
          onChange={(e) =>
            setForm({ ...form, headquartersAddress: e.target.value })
          }
          className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#F0ECE1]">
        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Display Currency
          </label>
          <select
            value={form.currency}
            onChange={(e) =>
              setForm({
                ...form,
                currency: e.target.value as PlatformSettings['currency'],
              })
            }
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Hospitality Tax Rate (%)
          </label>
          <input
            type="number"
            min={0}
            max={40}
            value={form.taxRatePercent}
            onChange={(e) =>
              setForm({ ...form, taxRatePercent: Number(e.target.value) })
            }
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm tabular-nums text-[#242724]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C625B] mb-1">
            Concierge Hours
          </label>
          <input
            type="text"
            value={form.conciergeHours}
            onChange={(e) =>
              setForm({ ...form, conciergeHours: e.target.value })
            }
            className="w-full h-10 px-3 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0]/60 text-sm text-[#242724]"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#F0ECE1] flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onRequestReset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5E0D5] hover:border-red-300 text-xs font-medium text-[#242724]"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#C5A46D]" />
          Reset Demo Dataset
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#183C32] hover:bg-[#112B24] text-white text-sm font-medium transition-colors"
        >
          <Save className="w-4 h-4" />
          Save Settings
        </button>
      </div>
    </form>
  );
}

export default function AdminSettingsPage() {
  const { settings } = useLumaStore();
  const { showToast } = useToast();
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleResetDemo = () => {
    lumaStore.resetDemoData();
    setResetConfirmOpen(false);
    showToast('All demonstration records restored to defaults.', 'info');
  };

  return (
    <AdminShell title="Platform Settings" breadcrumb="Configuration / Settings">
      <div className="max-w-3xl space-y-6">
        <SettingsForm
          key={JSON.stringify(settings)}
          initialSettings={settings}
          onRequestReset={() => setResetConfirmOpen(true)}
        />
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Restore Seeded Demo Data?"
        description="All custom hotels, rooms, bookings, and settings changes in your browser will be reset to the original seeded state."
        confirmLabel="Restore Demo Data"
        onConfirm={handleResetDemo}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </AdminShell>
  );
}
