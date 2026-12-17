'use client';

import React, { useState } from 'react';
import { CheckCircle2, HelpCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/Button';

export default function SupportPage() {
  const { supportTickets, submitSupportTicket } = useApp();
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !details.trim()) return;
    setSubmitting(true);
    try {
      const ticket = await submitSupportTicket(subject, details);
      setStatusMessage(
        ticket.persistedToFirestore
          ? 'Support ticket saved to your account! Our team will review it shortly.'
          : 'Support ticket recorded locally. Sign in with Firebase to sync directly to support.'
      );
      setSubject('');
      setDetails('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-24 lg:pb-12">
      <div>
        <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
          <HelpCircle className="h-6 w-6 text-[#174B3B]" />
          Help &amp; Support
        </h1>
        <p className="mt-1 text-sm text-[#777F79]">
          Need help finding a PG, reporting a listing, or verifying an owner?
        </p>
      </div>

      <div className="rounded-2xl border border-[#E9EAE6] bg-white p-6 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Subject (e.g. Question about Vijayapura PG listing)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
          />
          <textarea
            rows={4}
            required
            placeholder="Describe how we can help..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
          />
          {statusMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-[#174B3B]/25 bg-[#174B3B]/5 p-3 text-xs text-[#242824]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#174B3B]" />
              <span>{statusMessage}</span>
            </div>
          )}
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Send Support Request'}
          </Button>
        </form>
      </div>

      {supportTickets.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-[#E9EAE6] bg-white p-5 shadow-xs">
          <h2 className="font-heading text-sm font-bold text-[#242824]">
            Recent Support Requests ({supportTickets.length})
          </h2>
          {supportTickets.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 text-xs"
            >
              <div className="flex items-center justify-between font-semibold text-[#242824]">
                <span>{t.subject}</span>
                <span className="text-[#174B3B]">{t.status}</span>
              </div>
              <p className="mt-1 text-[#777F79]">{t.details}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
