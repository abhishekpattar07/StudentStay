import React from 'react';
import { Shield } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-24 lg:pb-12">
      <div>
        <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
          <Shield className="h-6 w-6 text-[#174B3B]" />
          Privacy &amp; Security
        </h1>
        <p className="mt-1 text-sm text-[#777F79]">
          How StudentStay protects student data and platform trust.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-[#E9EAE6] bg-white p-6 text-sm leading-relaxed text-[#242824] shadow-xs">
        <section>
          <h2 className="font-heading font-bold text-[#174B3B]">
            1. Student Data Privacy
          </h2>
          <p className="mt-1 text-xs text-[#777F79]">
            Your email, phone number, saved properties, and enquiries are
            protected under your Firebase account and are only shared with a
            property owner when you explicitly submit an enquiry or stay
            request.
          </p>
        </section>
        <section>
          <h2 className="font-heading font-bold text-[#174B3B]">
            2. Zero Commission &amp; Honest Listings
          </h2>
          <p className="mt-1 text-xs text-[#777F79]">
            StudentStay never charges students brokerage or hidden fees. Sample
            demonstration listings are clearly badged, and any misleading
            listing can be reported directly from its detail page.
          </p>
        </section>
        <section>
          <h2 className="font-heading font-bold text-[#174B3B]">
            3. Location Permission
          </h2>
          <p className="mt-1 text-xs text-[#777F79]">
            Current location access is strictly optional and used only when you
            click &ldquo;Use Current Location&rdquo; to find nearby stays.
          </p>
        </section>
      </div>
    </div>
  );
}
