import React from 'react';
import { FileText } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-24 lg:pb-12">
      <div>
        <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
          <FileText className="h-6 w-6 text-[#174B3B]" />
          Terms &amp; Conditions
        </h1>
        <p className="mt-1 text-sm text-[#777F79]">
          Guidelines for students and PG/hostel owners using StudentStay.
        </p>
      </div>

      <div className="space-y-5 rounded-2xl border border-[#E9EAE6] bg-white p-6 text-sm leading-relaxed text-[#242824] shadow-xs">
        <section>
          <h2 className="font-heading font-bold text-[#174B3B]">
            1. Discovery &amp; Enquiry Platform
          </h2>
          <p className="mt-1 text-xs text-[#777F79]">
            StudentStay connects students with PG and hostel owners for
            discovery, comparison, enquiries, and stay requests. Submitting a
            stay request does not guarantee a bed until directly confirmed by
            the property owner.
          </p>
        </section>

        <section>
          <h2 className="font-heading font-bold text-[#174B3B]">
            2. No Brokerage &amp; Direct Dealings
          </h2>
          <p className="mt-1 text-xs text-[#777F79]">
            StudentStay is free for students and does not collect advance
            booking payments online. Always inspect the room, verify amenities,
            and review written house rules directly with the owner before paying
            a deposit or rent.
          </p>
        </section>

        <section>
          <h2 className="font-heading font-bold text-[#174B3B]">
            3. Accurate Listings &amp; Account Separation
          </h2>
          <p className="mt-1 text-xs text-[#777F79]">
            Owners are responsible for maintaining accurate rent, deposit, and
            bed availability information. Student and Owner portals are kept
            strictly separated. Sample demonstration listings are clearly badged
            for preview purposes.
          </p>
        </section>

        <section>
          <h2 className="font-heading font-bold text-[#174B3B]">
            4. Reporting Misleading Content
          </h2>
          <p className="mt-1 text-xs text-[#777F79]">
            Students may report suspicious or inaccurate listings from any
            property details page. StudentStay reserves the right to pause or
            remove misleading content.
          </p>
        </section>
      </div>
    </div>
  );
}
