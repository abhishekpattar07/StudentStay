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
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Enquiry } from '@/types/studentstay';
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
): 'orange' | 'peach' | 'sage' | 'neutral' | 'danger' {
  switch (status) {
    case 'Visit Scheduled':
      return 'orange';
    case 'Responded':
    case 'Contacted':
      return 'sage';
    case 'Cancelled':
      return 'danger';
    case 'Closed':
      return 'neutral';
    default:
      return 'peach';
  }
}

export default function StudentEnquiriesPage() {
  const { enquiries, properties, cancelEnquiry } = useApp();
  const [filter, setFilter] = useState<FilterTab>('All');

  const filtered = enquiries.filter(
    (e) => filter === 'All' || e.status === filter
  );

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#202124]">
            <MessageSquare className="h-6 w-6 text-[#F58220]" />
            My Enquiries ({enquiries.length})
          </h1>
          <p className="mt-1 text-sm text-[#727272]">
            Track your direct messages, visit requests, and owner replies.
          </p>
        </div>

        <Link href="/bookings">
          <Button variant="secondary" size="sm">
            <CalendarCheck className="h-4 w-4" />
            Stay Requests
          </Button>
        </Link>
      </div>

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
                ? 'border-[#F58220] bg-[#F58220] text-white shadow-xs'
                : 'border-[#EDE4DA] bg-white text-[#727272] hover:border-[#F58220] hover:text-[#202124]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No enquiries in this status"
          description="Open any PG or hostel and click Contact Owner to send an enquiry or schedule a visit."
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
                className="rounded-3xl border border-[#EDE4DA] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/property/${enq.propertyId}`}
                      className="font-heading text-base font-bold text-[#202124] hover:text-[#F58220]"
                    >
                      {enq.propertyName}
                    </Link>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#727272]">
                      <span>{enq.sharingPreference} Sharing</span>
                      <span>•</span>
                      <span>Sent on {enq.createdAt}</span>
                      {enq.budget && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5 font-semibold text-[#202124]">
                            <IndianRupee className="h-3 w-3 text-[#F58220]" />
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

                <p className="mt-3 rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-3 text-sm text-[#202124]">
                  &ldquo;{enq.message}&rdquo;
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs">
                  {enq.moveInDate && (
                    <div className="inline-flex items-center gap-1.5 font-semibold text-[#202124]">
                      <Calendar className="h-3.5 w-3.5 text-[#F58220]" />
                      Expected Move-in: {enq.moveInDate}
                    </div>
                  )}
                  {enq.visitDate && (
                    <div className="inline-flex items-center gap-1.5 font-semibold text-[#F58220]">
                      <Calendar className="h-3.5 w-3.5" />
                      Requested Visit Date: {enq.visitDate}
                    </div>
                  )}
                </div>

                {enq.ownerReply && (
                  <div className="mt-3 rounded-2xl border border-[#DCEFE6] bg-[#E5EFE7]/75 p-3 text-xs text-[#073D32]">
                    <span className="font-bold">Owner Reply: </span>
                    {enq.ownerReply}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDE4DA] pt-3">
                  <div className="flex flex-wrap gap-2">
                    {phone && (
                      <>
                        <a
                          href={`tel:${phone}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-3 py-1.5 text-xs font-semibold text-[#202124] hover:border-[#F58220] hover:text-[#F58220]"
                        >
                          <Phone className="h-3.5 w-3.5 text-[#F58220]" />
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
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#E5EFE7] px-3 py-1.5 text-xs font-semibold text-[#073D32] hover:brightness-95"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                      </>
                    )}
                    <Link
                      href={`/property/${enq.propertyId}`}
                      className="inline-flex items-center rounded-xl border border-[#EDE4DA] px-3 py-1.5 text-xs font-semibold text-[#727272] hover:text-[#202124]"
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
  );
}
