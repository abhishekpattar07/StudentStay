'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  MessageSquare,
  Phone,
  Send,
  StickyNote,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import {
  getScopedOwnerItems,
  getScopedOwnerProperties,
} from '@/lib/intelligence';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';
import { Enquiry } from '@/types/studentstay';

type Tab = 'All' | Enquiry['status'];

export default function OwnerEnquiriesPage() {
  const {
    properties,
    enquiries,
    replyEnquiry,
    updateEnquiryOwnerState,
    convertEnquiryToBooking,
  } = useApp();
  const { user, guestRole } = useAuth();
  const userUid = user?.uid;

  const [tab, setTab] = useState<Tab>('All');
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [moveInInputs, setMoveInInputs] = useState<Record<string, string>>({});
  const [convertedToast, setConvertedToast] = useState<string | null>(null);

  const ownerPropIds = useMemo(
    () =>
      new Set(
        getScopedOwnerProperties(properties, userUid, guestRole).map((p) => p.id)
      ),
    [properties, userUid, guestRole]
  );

  const scopedEnquiries = useMemo(
    () => getScopedOwnerItems(enquiries, ownerPropIds, userUid, guestRole),
    [enquiries, ownerPropIds, userUid, guestRole]
  );

  const filtered = scopedEnquiries.filter(
    (e) => tab === 'All' || e.status === tab
  );

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
            <MessageSquare className="h-6 w-6 text-[#174B3B]" />
            Student Enquiry Inbox ({scopedEnquiries.length})
          </h1>
          <p className="mt-1 text-sm text-[#777F79]">
            Respond to students, save private notes, update statuses, or convert
            an enquiry into a booking request.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/owner/chats">
            <Button size="sm">
              <MessageSquare className="h-4 w-4" />
              Live Student Chats
            </Button>
          </Link>
          <Link href="/owner/bookings">
            <Button variant="secondary" size="sm">
              Go to Bookings →
            </Button>
          </Link>
        </div>
      </div>

      {convertedToast && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#174B3B]/20 bg-[#174B3B]/8 p-3.5 text-xs font-semibold text-[#10372C]">
          <CheckCircle2 className="h-4 w-4 text-[#174B3B]" />
          <span>{convertedToast}</span>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          ['All', 'Pending', 'Contacted', 'Responded', 'Visit Scheduled', 'Closed'] as Tab[]
        ).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              tab === t
                ? 'border-[#174B3B] bg-[#174B3B] text-white'
                : 'border-[#E9EAE6] bg-white text-[#777F79] hover:text-[#242824]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No student enquiries in this filter"
          description="Student enquiries and visit requests will appear here automatically."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((enq) => (
            <div
              key={enq.id}
              className="rounded-3xl border border-[#E9EAE6] bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-base font-bold text-[#242824]">
                      {enq.studentName}
                    </h2>
                    <Badge variant="sage">{enq.collegeName}</Badge>
                    <Badge
                      variant={
                        enq.status === 'Visit Scheduled'
                          ? 'forest'
                          : enq.status === 'Closed'
                          ? 'neutral'
                          : 'amber'
                      }
                    >
                      {enq.status}
                    </Badge>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#777F79]">
                    <span>
                      Property: <b className="text-[#242824]">{enq.propertyName}</b>
                    </span>
                    <span>• Room: {enq.sharingPreference}</span>
                    {enq.budget && (
                      <span>• Budget: ₹{enq.budget.toLocaleString('en-IN')}</span>
                    )}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#174B3B]">
                      <Phone className="h-3 w-3" /> {enq.studentPhone}
                    </span>
                  </div>
                </div>

                <select
                  aria-label="Update enquiry status"
                  value={enq.status}
                  onChange={(e) =>
                    updateEnquiryOwnerState(enq.id, {
                      status: e.target.value as Enquiry['status'],
                    })
                  }
                  className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#242824] outline-none focus:border-[#174B3B]"
                >
                  <option value="Pending">Pending</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Responded">Responded</option>
                  <option value="Visit Scheduled">Visit Scheduled</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <p className="mt-3 rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 text-sm text-[#242824]">
                &ldquo;{enq.message}&rdquo;
              </p>

              {enq.visitDate && (
                <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#174B3B]">
                  <Calendar className="h-3.5 w-3.5" />
                  Visit Date: {enq.visitDate}
                </div>
              )}

              {enq.ownerReply && (
                <div className="mt-2 rounded-2xl border border-[#174B3B]/20 bg-[#174B3B]/5 p-3 text-xs text-[#10372C]">
                  <b>Your Reply:</b> {enq.ownerReply}
                </div>
              )}

              {/* Reply & Private Notes */}
              <div className="mt-4 grid gap-3 border-t border-[#E9EAE6] pt-4 md:grid-cols-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Send reply to student..."
                    value={replyInputs[enq.id] ?? ''}
                    onChange={(e) =>
                      setReplyInputs((prev) => ({
                        ...prev,
                        [enq.id]: e.target.value,
                      }))
                    }
                    className="flex-1 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      const val = replyInputs[enq.id]?.trim();
                      if (val) {
                        replyEnquiry(enq.id, val, Boolean(enq.visitDate));
                        setReplyInputs((prev) => ({ ...prev, [enq.id]: '' }));
                      }
                    }}
                  >
                    <Send className="h-3.5 w-3.5" /> Reply
                  </Button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Private owner note (only visible to you)..."
                    value={noteInputs[enq.id] ?? enq.ownerNotes ?? ''}
                    onChange={(e) =>
                      setNoteInputs((prev) => ({
                        ...prev,
                        [enq.id]: e.target.value,
                      }))
                    }
                    className="flex-1 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateEnquiryOwnerState(enq.id, {
                        ownerNotes: noteInputs[enq.id] ?? enq.ownerNotes ?? '',
                      })
                    }
                  >
                    <StickyNote className="h-3.5 w-3.5" /> Save Note
                  </Button>
                </div>
              </div>

              {/* Convert Enquiry to Booking */}
              {enq.status !== 'Closed' && (
                <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-[#E9EAE6] pt-3">
                  <input
                    type="date"
                    aria-label="Move-in date"
                    value={moveInInputs[enq.id] ?? enq.visitDate ?? ''}
                    onChange={(e) =>
                      setMoveInInputs((prev) => ({
                        ...prev,
                        [enq.id]: e.target.value,
                      }))
                    }
                    className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-1.5 text-xs text-[#242824]"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      convertEnquiryToBooking(
                        enq.id,
                        moveInInputs[enq.id] || enq.visitDate || ''
                      );
                      setConvertedToast(
                        `Converted ${enq.studentName}'s enquiry into a Booking Request!`
                      );
                    }}
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    Convert to Booking
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
