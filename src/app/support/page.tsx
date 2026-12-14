'use client';

import React, { useState } from 'react';
import { CheckCircle2, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function SupportPage() {
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !details.trim()) return;
    setSubmitted(true);
    setSubject('');
    setDetails('');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-24 lg:pb-12">
      <div>
        <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#202124]">
          <HelpCircle className="h-6 w-6 text-[#F58220]" />
          Help &amp; Support
        </h1>
        <p className="mt-1 text-sm text-[#727272]">
          Need help finding a PG, reporting a listing, or verifying an owner?
        </p>
      </div>

      <div className="rounded-3xl border border-[#EDE4DA] bg-white p-6 shadow-sm">
        {submitted ? (
          <div className="flex items-center gap-2 rounded-2xl bg-[#E5EFE7] p-4 text-xs text-[#073D32]">
            <CheckCircle2 className="h-5 w-5 text-[#0B5B46]" />
            <span>
              Support request recorded! Our student support team will review your
              request shortly.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              required
              placeholder="Subject (e.g. Question about Vijayapura PG listing)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-3.5 py-2.5 text-sm focus:border-[#F58220] focus:outline-none"
            />
            <textarea
              rows={4}
              required
              placeholder="Describe how we can help..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-3.5 py-2.5 text-sm focus:border-[#F58220] focus:outline-none"
            />
            <Button type="submit">Send Support Request</Button>
          </form>
        )}
      </div>
    </div>
  );
}
