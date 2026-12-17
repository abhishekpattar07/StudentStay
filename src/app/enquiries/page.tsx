'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  CalendarCheck,
  IndianRupee,
  MessageCircle,
  MessageSquare,
  Phone,
  Plus,
  Send,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { isPubliclyVisibleProperty } from '@/lib/intelligence';
import { Enquiry, SharingType } from '@/types/studentstay';
import { StudentAuthGuard } from '@/components/StudentAuthGuard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

type FilterTab =
  | 'All'
  | 'Pending'
  | 'Contacted'
  | 'Responded'
  | 'Visit Scheduled'
  | 'Closed'
  | 'Cancelled';

function formatPhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

function getEnquiryBadgeVariant(
  status: Enquiry['status']
): 'orange' | 'subtle' | 'neutral' | 'danger' {
  switch (status) {
    case 'Visit Scheduled':
    case 'Responded':
      return 'orange';
    case 'Contacted':
    case 'Pending':
      return 'subtle';
    case 'Cancelled':
      return 'danger';
    default:
      return 'neutral';
  }
}

export default function StudentEnquiriesPage() {
  const { enquiries, properties, chatThreads, addEnquiry, cancelEnquiry } =
    useApp();
  const { profile } = useAuth();
  const visibleProps = properties.filter(isPubliclyVisibleProperty);
  const unreadChats = chatThreads.reduce(
    (sum, t) => sum + t.unreadByStudent,
    0
  );

  const [filter, setFilter] = useState<FilterTab>('All');
  const [composeOpen, setComposeOpen] = useState(false);

  const [selectedPropId, setSelectedPropId] = useState(
    visibleProps[0]?.id ?? ''
  );
  const activeProp =
    visibleProps.find((p) => p.id === selectedPropId) ?? visibleProps[0];

  const [sharingInput, setSharingInput] = useState<SharingType | null>(null);
  const [budget, setBudget] = useState('');
  const [moveInDate, setMoveInDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const sharing = sharingInput ?? activeProp?.roomTypes[0]?.sharing ?? 'Double';

  const handleComposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProp || !message.trim()) return;
    setSubmitting(true);
    try {
      await addEnquiry({
        propertyId: activeProp.id,
        propertyName: activeProp.name,
        studentName: profile?.name || 'Student',
        studentPhone: profile?.phone || '+91 90000 00000',
        collegeName: profile?.college || 'Independent Student',
        sharingPreference: sharing,
        budget: budget ? Number(budget) : undefined,
        moveInDate: moveInDate || undefined,
        message: message.trim(),
      });
      setMessage('');
      setBudget('');
      setMoveInDate('');
      setComposeOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = enquiries.filter(
    (e) => filter === 'All' || e.status === filter
  );

  return (
    <StudentAuthGuard>
      <div className="space-y-6 pb-24 lg:pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
              <MessageSquare className="h-6 w-6 text-[#174B3B]" />
              My Enquiries ({enquiries.length})
            </h1>
            <p className="mt-1 text-sm text-[#777F79]">
              Track direct messages, visit requests, and owner replies.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => setComposeOpen((o) => !o)}
            >
              <Plus className="h-4 w-4" />
              {composeOpen ? 'Close Form' : 'New Enquiry'}
            </Button>
            <Link href="/chats">
              <Button variant="outline" size="sm">
                <MessageCircle className="h-4 w-4 text-[#174B3B]" />
                Live Chats{unreadChats > 0 ? ` (${unreadChats})` : ''}
              </Button>
            </Link>
            <Link href="/bookings">
              <Button variant="secondary" size="sm">
                <CalendarCheck className="h-4 w-4" />
                Stay Requests
              </Button>
            </Link>
          </div>
        </div>

        {/* Direct Enquiry Composer inside /enquiries */}
        {composeOpen && (
          <form
            onSubmit={handleComposeSubmit}
            className="space-y-4 rounded-2xl border border-[#E9EAE6] bg-white p-5 shadow-xs"
          >
            <h2 className="font-heading text-base font-bold text-[#242824]">
              Create New Enquiry
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#242824]">
                  Select Property
                </label>
                <select
                  value={activeProp?.id ?? ''}
                  onChange={(e) => {
                    setSelectedPropId(e.target.value);
                    setSharingInput(null);
                  }}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
                >
                  {visibleProps.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.city})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242824]">
                  Preferred Room Type
                </label>
                <select
                  value={sharing}
                  onChange={(e) =>
                    setSharingInput(e.target.value as SharingType)
                  }
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
                >
                  {(activeProp?.roomTypes ?? []).map((r) => (
                    <option key={r.id} value={r.sharing}>
                      {r.sharing}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#242824]">
                  Monthly Budget (₹)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 7500"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242824]">
                  Expected Move-in Date
                </label>
                <input
                  type="date"
                  value={moveInDate}
                  onChange={(e) => setMoveInDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#242824]">
                Message for Owner *
              </label>
              <textarea
                rows={2}
                required
                placeholder="Ask about bed availability, meals, or visit timings..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
              />
            </div>

            <Button type="submit" size="sm" disabled={submitting}>
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Submitting...' : 'Send Enquiry'}
            </Button>
          </form>
        )}

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              'All',
              'Pending',
              'Contacted',
              'Responded',
              'Visit Scheduled',
              'Closed',
              'Cancelled',
            ] as FilterTab[]
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                filter === tab
                  ? 'border-[#174B3B] bg-[#174B3B] text-white shadow-xs'
                  : 'border-[#E9EAE6] bg-white text-[#777F79] hover:border-[#174B3B] hover:text-[#242824]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No enquiries in this status"
            description="Submit a new enquiry above or open any PG/hostel detail page to contact an owner."
            action={
              <Link href="/search">
                <Button>Find Stays</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((enq) => {
              const prop = properties.find((p) => p.id === enq.propertyId);
              const phone = prop?.ownerPhone ?? '';
              const canCancel =
                enq.status !== 'Closed' && enq.status !== 'Cancelled';

              return (
                <div
                  key={enq.id}
                  className="rounded-2xl border border-[#E9EAE6] bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/property/${enq.propertyId}`}
                        className="font-heading text-base font-bold text-[#242824] hover:text-[#174B3B]"
                      >
                        {enq.propertyName}
                      </Link>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#777F79]">
                        <span>{enq.sharingPreference} Sharing</span>
                        <span>•</span>
                        <span>Sent on {enq.createdAt}</span>
                        {enq.budget && (
                          <>
                            <span>•</span>
                            <span className="inline-flex items-center gap-0.5 font-semibold text-[#242824]">
                              <IndianRupee className="h-3 w-3 text-[#E87932]" />
                              Budget ₹{enq.budget.toLocaleString('en-IN')}/mo
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <Badge variant={getEnquiryBadgeVariant(enq.status)}>
                      {enq.status}
                    </Badge>
                  </div>

                  <p className="mt-3 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 text-sm text-[#242824]">
                    &ldquo;{enq.message}&rdquo;
                  </p>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs">
                    {enq.moveInDate && (
                      <div className="inline-flex items-center gap-1.5 font-semibold text-[#242824]">
                        <Calendar className="h-3.5 w-3.5 text-[#174B3B]" />
                        Expected Move-in: {enq.moveInDate}
                      </div>
                    )}
                    {enq.visitDate && (
                      <div className="inline-flex items-center gap-1.5 font-semibold text-[#E87932]">
                        <Calendar className="h-3.5 w-3.5" />
                        Requested Visit Date: {enq.visitDate}
                      </div>
                    )}
                  </div>

                  {enq.ownerReply && (
                    <div className="mt-3 rounded-xl border border-[#174B3B]/25 bg-[#174B3B]/5 p-3 text-xs text-[#242824]">
                      <span className="font-bold text-[#174B3B]">
                        Owner Reply:{' '}
                      </span>
                      {enq.ownerReply}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E9EAE6] pt-3">
                    <div className="flex flex-wrap gap-2">
                      {phone && (
                        <>
                          <a
                            href={`tel:${phone}`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#242824] hover:border-[#174B3B] hover:text-[#174B3B]"
                          >
                            <Phone className="h-3.5 w-3.5 text-[#174B3B]" />
                            Call
                          </a>
                          <a
                            href={`https://wa.me/${formatPhoneDigits(
                              phone
                            )}?text=${encodeURIComponent(
                              `Hi, following up on my StudentStay enquiry for ${enq.propertyName}.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#242824] hover:border-[#174B3B] hover:text-[#174B3B]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-[#174B3B]" />
                            WhatsApp
                          </a>
                        </>
                      )}
                      <Link
                        href={`/property/${enq.propertyId}`}
                        className="inline-flex items-center rounded-xl border border-[#E9EAE6] px-3 py-1.5 text-xs font-semibold text-[#777F79] hover:border-[#174B3B] hover:text-[#242824]"
                      >
                        View Property
                      </Link>
                    </div>

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => cancelEnquiry(enq.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel Enquiry
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StudentAuthGuard>
  );
}
