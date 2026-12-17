'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { confirmPasswordReset } from 'firebase/auth';
import { ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import {
  getSafeAuthErrorMessage,
  MIN_PASSWORD_LENGTH,
} from '@/lib/authErrors';
import { Button } from '@/components/ui/Button';

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const oobCode = searchParams.get('oobCode') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!oobCode) {
      setError('Invalid or missing password reset code. Request a new link.');
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase is not configured in .env.local.');
      return;
    }

    setLoading(true);
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      setDone(true);
    } catch (err: unknown) {
      setError(
        getSafeAuthErrorMessage(
          err,
          'Reset code expired or invalid. Request a new reset link.'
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

        <div className="mt-4 flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[#174B3B]" />
          <h1 className="font-heading text-2xl font-extrabold text-[#242824]">
            Set New Password
          </h1>
        </div>

        {done ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-2 rounded-2xl border border-[#174B3B]/25 bg-[#174B3B]/5 p-4 text-xs text-[#242824]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#174B3B]" />
              <span>Your password has been updated. You can now sign in.</span>
            </div>
            <Link href="/login" className="block">
              <Button fullWidth>Go to Login</Button>
            </Link>
          </div>
        ) : !oobCode ? (
          <div className="mt-5 space-y-4">
            <p className="text-xs leading-relaxed text-[#777F79]">
              To reset your password, enter your registered email on the Forgot
              Password page and open the reset link sent to your inbox.
            </p>
            <Link href="/forgot-password" className="block">
              <Button fullWidth>Request Reset Link</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="mt-5 space-y-3.5">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}
            <input
              type="password"
              required
              placeholder={`New Password (min ${MIN_PASSWORD_LENGTH} characters)`}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
            />
            <input
              type="password"
              required
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
            />
            <Button type="submit" fullWidth disabled={loading}>
              {loading ? 'Updating Password...' : 'Save New Password'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
