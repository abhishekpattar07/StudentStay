'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Eye, EyeOff } from 'lucide-react';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/ui/Button';

function getSafeRedirect(nextParam: string | null): string {
  if (
    nextParam &&
    nextParam.startsWith('/') &&
    !nextParam.startsWith('//') &&
    !nextParam.startsWith('/owner') &&
    !nextParam.startsWith('/admin')
  ) {
    return nextParam;
  }
  return '/';
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { continueAsGuest } = useAuth();
  const nextPath = getSafeRedirect(searchParams.get('next'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isFirebaseConfigured || !auth) {
      setError('Firebase is not configured in .env.local.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push(nextPath);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    if (!isFirebaseConfigured || !auth || !db) {
      setError('Firebase is not configured in .env.local.');
      return;
    }
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      const userRef = doc(db, 'users', cred.user.uid);
      const snap = await getDoc(userRef);

      if (!snap.exists()) {
        await setDoc(userRef, {
          uid: cred.user.uid,
          name: cred.user.displayName || 'Student',
          email: cred.user.email || '',
          role: 'student',
          profileCompleted: false,
          createdAt: new Date().toISOString(),
        });
        router.push('/profile/setup');
        return;
      }

      const data = snap.data();
      if (!data?.profileCompleted) {
        router.push('/profile/setup');
      } else {
        router.push(nextPath);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6 sm:py-10">
      <div className="rounded-3xl border border-[#F3F4F6] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandLogo size={46} showText={false} />
          <div className="mt-1 font-heading text-lg font-extrabold text-[#202124]">
            Student<span className="text-[#F58220]">Stay</span>
          </div>
          <h1 className="mt-3 font-heading text-2xl font-extrabold text-[#202124]">
            Welcome Back
          </h1>
          <p className="mt-1 text-xs text-[#6B7280]">
            Sign in to manage saved stays, enquiries, and profile
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          fullWidth
          disabled={loading}
          onClick={handleGoogleSignIn}
          className="mt-6"
        >
          Continue with Google
        </Button>

        <div className="my-4 flex items-center gap-3 text-xs text-[#6B7280]">
          <div className="h-px flex-1 bg-[#F3F4F6]" />
          <span>or</span>
          <div className="h-px flex-1 bg-[#F3F4F6]" />
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-3.5">
          <div>
            <input
              type="email"
              required
              aria-label="Email Address"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-sm text-[#202124] outline-none focus:border-[#F58220] focus:bg-white"
            />
          </div>

          <div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                aria-label="Password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 pr-10 text-sm text-[#202124] outline-none focus:border-[#F58220] focus:bg-white"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#202124]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <div className="mt-1.5 text-right">
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#F58220] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
          </div>

          <Button type="submit" fullWidth size="lg" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </Button>
        </form>

        <Button
          type="button"
          variant="secondary"
          fullWidth
          className="mt-2.5"
          onClick={() => {
            continueAsGuest('student');
            router.push(nextPath);
          }}
        >
          Continue as Guest
        </Button>

        <p className="mt-5 text-center text-xs text-[#6B7280]">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="font-semibold text-[#F58220] hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
