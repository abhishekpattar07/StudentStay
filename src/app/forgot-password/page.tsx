'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { sendPasswordResetEmail } from 'firebase/auth';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { getSafeAuthErrorMessage } from '@/lib/authErrors';
import { Button } from '@/components/ui/Button';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase is not configured in .env.local.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (err: unknown) {
      setError(
        getSafeAuthErrorMessage(
          err,
          'Unable to send reset email. Please check the email and try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm sm:p-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777F79] hover:text-[#174B3B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Login
        </Link>

        <h1 className="mt-4 font-heading text-2xl font-extrabold text-[#242824]">
          Forgot Password
        </h1>
        <p className="mt-1 text-xs text-[#777F79]">
          Enter your registered email address and we will send a password reset
          link.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        {sent ? (
          <div className="mt-5 rounded-2xl border border-[#174B3B]/25 bg-[#174B3B]/5 p-4 text-xs text-[#242824]">
            <MailCheck className="mb-1.5 h-5 w-5 text-[#174B3B]" />
            Reset link sent to <b>{email}</b>. Please check your inbox and spam
            folder.
          </div>
        ) : (
          <form onSubmit={handleReset} className="mt-5 space-y-4">
            <input
              type="email"
              required
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
            />
            <Button type="submit" fullWidth disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
