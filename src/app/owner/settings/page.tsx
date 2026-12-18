'use client';

import React, { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Settings } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import {
  getScopedOwnerItems,
  getScopedOwnerProperties,
} from '@/lib/intelligence';
import { Button } from '@/components/ui/Button';

export default function OwnerSettingsPage() {
  const { properties, enquiries, bookings } = useApp();
  const { user } = useAuth();
  const userUid = user?.uid;

  const ownerProperties = useMemo(
    () => getScopedOwnerProperties(properties, userUid),
    [properties, userUid]
  );
  const ownerPropIds = useMemo(
    () => new Set(ownerProperties.map((p) => p.id)),
    [ownerProperties]
  );
  const ownerEnquiries = useMemo(
    () => getScopedOwnerItems(enquiries, ownerPropIds, userUid),
    [enquiries, ownerPropIds, userUid]
  );
  const ownerBookings = useMemo(
    () => getScopedOwnerItems(bookings, ownerPropIds, userUid),
    [bookings, ownerPropIds, userUid]
  );

  const [enquiryPush, setEnquiryPush] = useState(true);
  const [autoReplyHint, setAutoReplyHint] = useState(
    'Thanks for contacting! Visiting hours are 10 AM – 7 PM.'
  );
  const [saved, setSaved] = useState(false);

  const totalViews = ownerProperties.reduce((s, p) => s + p.viewCount, 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
          <Settings className="h-6 w-6 text-[#174B3B]" />
          Owner Settings &amp; Reports
        </h1>
        <p className="mt-1 text-sm text-[#777F79]">
          Configure partner notification preferences and review listing
          performance.
        </p>
      </div>

      {/* Summary Analytics Report */}
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#242824]">
          <BarChart3 className="h-5 w-5 text-[#174B3B]" />
          Performance Summary
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3 text-center">
          <div className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4">
            <div className="font-heading text-2xl font-extrabold text-[#174B3B]">
              {totalViews}
            </div>
            <div className="text-xs text-[#777F79]">Total Property Views</div>
          </div>
          <div className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4">
            <div className="font-heading text-2xl font-extrabold text-[#E87932]">
              {ownerEnquiries.length}
            </div>
            <div className="text-xs text-[#777F79]">Enquiries Received</div>
          </div>
          <div className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4">
            <div className="font-heading text-2xl font-extrabold text-[#174B3B]">
              {ownerBookings.filter((b) => b.status === 'Confirmed').length}
            </div>
            <div className="text-xs text-[#777F79]">Confirmed Bookings</div>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="space-y-4 rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <label className="flex items-center justify-between text-sm">
          <span className="font-semibold text-[#242824]">
            Instant Alerts for New Student Enquiries
          </span>
          <input
            type="checkbox"
            checked={enquiryPush}
            onChange={(e) => setEnquiryPush(e.target.checked)}
            className="h-4 w-4 accent-[#174B3B]"
          />
        </label>

        <div>
          <label className="text-xs font-semibold text-[#242824]">
            Default Reply Template
          </label>
          <textarea
            rows={2}
            value={autoReplyHint}
            onChange={(e) => setAutoReplyHint(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824]"
          />
        </div>

        {saved && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#174B3B]">
            <CheckCircle2 className="h-4 w-4" /> Owner settings saved!
          </div>
        )}

        <Button
          type="button"
          variant="secondary"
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
