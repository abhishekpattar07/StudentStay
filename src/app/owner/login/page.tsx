'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Building2, Eye, EyeOff, LogIn } from 'lucide-react';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';

export default function OwnerLoginPage() {
  const router = useRouter();
  const { continueAsGuest } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const verifyOwnerRole = async (uid: string) => {
    if (!db) return false;
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return false;
    return snap.data()?.role === 'owner' || snap.data()?.role === 'admin';
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase is not configured in .env.local.');
      return;
    }
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const isOwner = await verifyOwnerRole(cred.user.uid);
      if (!isOwner) {
        await signOut(auth);
        setError(
          'This account is not registered as a Property Owner. Please register as an Owner.'
        );
        return;
      }
      router.push('/owner/dashboard');
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Invalid owner credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase is not configured in .env.local.');
      return;
    }
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      const isOwner = await verifyOwnerRole(cred.user.uid);
      if (!isOwner) {
        await signOut(auth);
        setError(
          'No Owner profile found for this Google account. Use Register as Owner first.'
        );
        return;
      }
      router.push('/owner/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="rounded-3xl border border-[#E5E7E1] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B5B46] text-white">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="mt-3 font-heading text-2xl font-extrabold text-[#1E2421]">
            Owner Partner Login
          </h1>
          <p className="mt-1 text-xs text-[#656E69]">
            Manage your PG &amp; hostel listings, bed inventory, and student
            enquiries.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-2xl border border-[#E5E7E1] bg-[#FAF8F2] p-1">
          <div className="rounded-xl bg-[#0B5B46] py-2 text-center text-xs font-semibold text-white">
            Owner Login
          </div>
          <Link
            href="/owner/register"
            className="rounded-xl py-2 text-center text-xs font-semibold text-[#656E69] hover:text-[#1E2421]"
          >
            Register
          </Link>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-[#1E2421]">
              Owner Email
            </label>
            <input
              type="email"
              required
              placeholder="owner@property.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E5E7E1] bg-[#FAF8F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5B46]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#1E2421]">
                Password
              </label>
              <Link
                href="/owner/forgot-password"
                className="text-xs font-semibold text-[#0B5B46] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7E1] bg-[#FAF8F2] px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[#0B5B46]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#656E69]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" fullWidth disabled={loading}>
            <LogIn className="h-4 w-4" />
            {loading ? 'Verifying Owner...' : 'Sign In to Owner Portal'}
          </Button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-[#656E69]">
          <div className="h-px flex-1 bg-[#E5E7E1]" />
          <span>or</span>
          <div className="h-px flex-1 bg-[#E5E7E1]" />
        </div>

        <Button
          type="button"
          variant="outline"
          fullWidth
          disabled={loading}
          onClick={handleGoogleLogin}
        >
          Continue with Google
        </Button>

        <Button
          type="button"
          variant="secondary"
          fullWidth
          className="mt-2.5"
          onClick={() => {
            continueAsGuest('owner');
            router.push('/owner/dashboard');
          }}
        >
          Continue as Guest Owner
        </Button>

        <p className="mt-5 text-center text-xs text-[#656E69]">
          New PG / Hostel Owner?{' '}
          <Link
            href="/owner/register"
            className="font-semibold text-[#0B5B46] hover:underline"
          >
            Create Free Owner Account
          </Link>
        </p>
      </div>
    </div>
  );
}
