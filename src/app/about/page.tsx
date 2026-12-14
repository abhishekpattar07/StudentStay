import React from 'react';
import Link from 'next/link';
import { Building2, CheckCircle2, GraduationCap, MapPin, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-24 lg:pb-12">
      <div className="rounded-3xl border border-[#EDE4DA] bg-white p-8 shadow-sm">
        <span className="inline-flex rounded-full bg-[#FCEBDD] px-3 py-1 text-xs font-semibold text-[#9A4400]">
          About StudentStay
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[#202124]">
          Find your stay. Focus on your future.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#727272]">
          StudentStay is an India-wide PG and hostel discovery platform built for
          college students, competitive exam aspirants, and independent learners.
          Launching from Vijayapura and open to every city across India, our
          goal is simple: transparent monthly costs, direct owner contact, and
          zero brokerage.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-4">
            <GraduationCap className="h-5 w-5 text-[#F58220]" />
            <h2 className="mt-2 font-heading text-sm font-bold text-[#202124]">
              100% Free for Students
            </h2>
            <p className="mt-1 text-xs text-[#727272]">
              No subscriptions, no brokerage, and full visibility into rent, food
              charges, and refundable security deposits.
            </p>
          </div>
          <div className="rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-4">
            <Building2 className="h-5 w-5 text-[#F58220]" />
            <h2 className="mt-2 font-heading text-sm font-bold text-[#202124]">
              Free Owner Listings
            </h2>
            <p className="mt-1 text-xs text-[#727272]">
              Property owners manage PG rooms, bed availability, and student
              enquiries directly from a separate Owner Portal.
            </p>
          </div>
          <div className="rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-4">
            <MapPin className="h-5 w-5 text-[#F58220]" />
            <h2 className="mt-2 font-heading text-sm font-bold text-[#202124]">
              All-India Coverage
            </h2>
            <p className="mt-1 text-xs text-[#727272]">
              Search by city, locality, PIN code, college, or landmark with real
              coordinate map discovery.
            </p>
          </div>
          <div className="rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-4">
            <ShieldCheck className="h-5 w-5 text-[#0B5B46]" />
            <h2 className="mt-2 font-heading text-sm font-bold text-[#202124]">
              Honest Verification
            </h2>
            <p className="mt-1 text-xs text-[#727272]">
              Sample demo listings are clearly labelled and never displayed as
              genuinely verified properties.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/search">
            <Button>
              <CheckCircle2 className="h-4 w-4" />
              Explore Stays
            </Button>
          </Link>
          <Link href="/owner/login">
            <Button variant="outline">List Your Property</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
