'use client';

import React, { useState } from 'react';
import { BarChart3, CheckCircle2, Settings } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/Button';

export default function OwnerSettingsPage() {
  const { properties, enquiries, bookings } = useApp();
  const [enquiryPush, setEnquiryPush] = useState(true);
  const [autoReplyHint, setAutoReplyHint] = useState(
    'Thanks for contacting! Visiting hours are 10 AM – 7 PM.'
  );
  const [saved, setSaved] = useState(false);

  const totalViews = properties.reduce((s, p) => s + p.viewCount, 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <div className="rounded-3xl border border-[#E5E7E1] bg-white p-6 shadow-sm">
        <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#1E2421]">
          <Settings className="h-6 w-6 text-[#0B5B46]" />
          Owner Settings &amp; Reports
        </h1>
        <p className="mt-1 text-sm text-[#656E69]">
          Configure partner notification preferences and review listing
          performance.
        </p>
      </div>

      {/* Summary Analytics Report */}
      <div className="rounded-3xl border border-[#E5E7E1] bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#1E2421]">
          <BarChart3 className="h-5 w-5 text-[#0B5B46]" />
          Performance Summary
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3 text-center">
          <div className="rounded-2xl bg-[#FAF8F2] p-4">
            <div className="font-heading text-2xl font-extrabold text-[#0B5B46]">
              {totalViews}
            </div>
            <div className="text-xs text-[#656E69]">Total Property Views</div>
          </div>
          <div className="rounded-2xl bg-[#FAF8F2] p-4">
            <div className="font-heading text-2xl font-extrabold text-[#0B5B46]">
              {enquiries.length}
            </div>
            <div className="text-xs text-[#656E69]">Enquiries Received</div>
          </div>
          <div className="rounded-2xl bg-[#FAF8F2] p-4">
            <div className="font-heading text-2xl font-extrabold text-[#0B5B46]">
              {bookings.filter((b) => b.status === 'Confirmed').length}
            </div>
            <div className="text-xs text-[#656E69]">Confirmed Bookings</div>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="space-y-4 rounded-3xl border border-[#E5E7E1] bg-white p-6 shadow-sm">
        <label className="flex items-center justify-between text-sm">
          <span className="font-semibold text-[#1E2421]">
            Instant Alerts for New Student Enquiries
          </span>
          <input
            type="checkbox"
            checked={enquiryPush}
            onChange={(e) => setEnquiryPush(e.target.checked)}
            className="h-4 w-4 accent-[#0B5B46]"
          />
        </label>

        <div>
          <label className="text-xs font-semibold text-[#1E2421]">
            Default Reply Template
          </label>
          <textarea
            rows={2}
            value={autoReplyHint}
            onChange={(e) => setAutoReplyHint(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#E5E7E1] bg-[#FAF8F2] px-3 py-2 text-sm"
          />
        </div>

        {saved && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B5B46]">
            <CheckCircle2 className="h-4 w-4" /> Owner settings saved!
          </div>
        )}

        <Button
          type="button"
          onClick={() => {
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
          }}
        >
          Save Settings
        </Button>
      </div>
    </div>
  );
}
