'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Building2, Eye, EyeOff, GraduationCap } from 'lucide-react';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import { getSafeAuthErrorMessage } from '@/lib/authErrors';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/BrandLogo';
import { GoogleIcon } from '@/components/GoogleIcon';
import { Button } from '@/components/ui/Button';

type LoginRoleTab = 'student' | 'owner';

function getSafeStudentRedirect(nextParam: string | null): string {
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

export function UnifiedLoginView({
  initialRole = 'student',
}: {
  initialRole?: LoginRoleTab;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { continueAsGuest, refreshProfile } = useAuth();

  const roleParam = searchParams.get('role');
  const nextPath = getSafeStudentRedirect(searchParams.get('next'));

  const [role, setRole] = useState<LoginRoleTab>(() =>
    roleParam === 'owner' ? 'owner' : initialRole
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [needsOwnerSignup, setNeedsOwnerSignup] = useState(false);
  const [loading, setLoading] = useState(false);

  const switchRole = (nextRole: LoginRoleTab) => {
    setRole(nextRole);
    setError('');
    setNeedsOwnerSignup(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNeedsOwnerSignup(false);
    if (!isFirebaseConfigured || !auth || !db) {
      setError('Firebase is not configured in .env.local.');
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      const userRole = snap.exists() ? snap.data()?.role : undefined;

      if (role === 'owner') {
        if (!snap.exists()) {
          await signOut(auth);
          setNeedsOwnerSignup(true);
          setError(
            'No Owner account found for this email. Please sign up first as a Property Owner.'
          );
          return;
        }
        if (userRole !== 'owner' && userRole !== 'admin') {
          await signOut(auth);
          setError(
            'This email is registered as a Student account. Switch to Student above or register an Owner account.'
          );
          return;
        }
        await refreshProfile();
        router.push(userRole === 'admin' ? '/admin' : '/owner/dashboard');
        return;
      }

      if (userRole === 'admin') {
        await refreshProfile();
        router.push('/admin');
        return;
      }

      if (userRole === 'owner') {
        await signOut(auth);
        setError(
          'This email belongs to a Property Owner account. Switch to the Owner tab on the right to sign in.'
        );
        return;
      }

      await refreshProfile();
      router.push(nextPath);
    } catch (err: unknown) {
      setError(
        getSafeAuthErrorMessage(err, 'Unable to sign in. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNeedsOwnerSignup(false);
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

      if (role === 'owner') {
        if (!snap.exists()) {
          await signOut(auth);
          setNeedsOwnerSignup(true);
          setError(
            'No Owner account found for this Google account. You must sign up first before signing in as an Owner.'
          );
          return;
        }

        const existingRole = snap.data()?.role;
        if (existingRole !== 'owner' && existingRole !== 'admin') {
          await signOut(auth);
          setError(
            'This Google account is registered as a Student. Please switch to the Student tab or use another account to register for Owner Portal.'
          );
          return;
        }

        await refreshProfile();
        router.push(existingRole === 'admin' ? '/admin' : '/owner/dashboard');
        return;
      }

      // Student Google Sign-In
      if (!snap.exists()) {
        await setDoc(userRef, {
          uid: cred.user.uid,
          name: cred.user.displayName || 'Student',
          email: cred.user.email || '',
          role: 'student',
          profileCompleted: false,
          createdAt: new Date().toISOString(),
        });
        await refreshProfile();
        router.push('/profile/setup');
        return;
      }

      const data = snap.data();
      if (data?.role === 'admin') {
        await refreshProfile();
        router.push('/admin');
        return;
      }
      if (data?.role === 'owner') {
        await signOut(auth);
        setError(
          'This Google account is a Property Owner account. Switch to the Owner tab on the right to sign in.'
        );
        return;
      }

      await refreshProfile();
      router.push(data?.profileCompleted ? nextPath : '/profile/setup');
    } catch (err: unknown) {
      setError(
        getSafeAuthErrorMessage(
          err,
          'Google sign-in failed. Please try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl py-6 sm:py-10">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#5B635D] transition hover:bg-white hover:text-[#174B3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3B]"
        >
          ← Back to Home
        </Link>
      </div>

      <div className="grid overflow-hidden rounded-3xl border border-[#E9EAE6] bg-white lg:grid-cols-2">
        {/* Branded Desktop Split Panel */}
        <aside className="hidden flex-col justify-between bg-[#10372C] p-10 text-white lg:flex">
          <div>
            <BrandLogo size={40} variant="dark" />
            <h2 className="mt-8 font-heading text-3xl font-extrabold leading-tight tracking-tight text-white">
              Find your stay. Focus on your future.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#D4DDD8]">
              Discover PGs, hostels, and co-living spaces near colleges and
              coaching hubs across India — with zero student brokerage.
            </p>
          </div>

          <ul className="mt-10 space-y-3 border-t border-white/15 pt-6 text-sm text-[#E9EAE6]">
            <li className="flex items-center gap-2.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#E87932]" />
              <span>Free discovery, comparison, and saved stays for students</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#E87932]" />
              <span>Direct owner contact, enquiries, and live chat</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#E87932]" />
              <span>Separate Owner Portal for free property listings</span>
            </li>
          </ul>
        </aside>

        {/* Auth Form Panel */}
        <div className="p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="lg:hidden">
              <BrandLogo size={42} showText={false} />
            </div>
            <div className="mt-1 font-heading text-lg font-extrabold text-[#10372C] lg:hidden">
              Student<span className="text-[#C65D24]">Stay</span>
            </div>
            <h1 className="mt-3 font-heading text-2xl font-extrabold text-[#242824] lg:mt-0">
              {role === 'student' ? 'Welcome Back' : 'Owner Partner Sign In'}
            </h1>
            <p className="mt-1 text-sm text-[#5B635D]">
              {role === 'student'
                ? 'Sign in to manage saved stays, enquiries, live chats, and profile.'
                : 'Manage your PG & hostel listings, rooms, enquiries, and student chats.'}
            </p>
          </div>

          {/* Default Student (left) | Owner Switch (right) */}
          <div
            role="tablist"
            aria-label="Select account role"
            className="mt-6 grid grid-cols-2 gap-1 rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'student'}
              onClick={() => switchRole('student')}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition duration-150 ${
                role === 'student'
                  ? 'bg-[#C65D24] text-white'
                  : 'text-[#5B635D] hover:text-[#242824]'
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              Student
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'owner'}
              onClick={() => switchRole('owner')}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition duration-150 ${
                role === 'owner'
                  ? 'bg-[#174B3B] text-white'
                  : 'text-[#5B635D] hover:text-[#242824]'
              }`}
            >
              <Building2 className="h-4 w-4" />
              Owner
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            fullWidth
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="mt-5 min-h-[44px]"
          >
            <GoogleIcon className="h-4 w-4" />
            {role === 'student'
              ? 'Continue with Google'
              : 'Sign in with Google (Owner)'}
          </Button>

          <div className="my-4 flex items-center gap-3 text-xs text-[#5B635D]">
            <div className="h-px flex-1 bg-[#E9EAE6]" />
            <span>or</span>
            <div className="h-px flex-1 bg-[#E9EAE6]" />
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-relaxed text-rose-800"
            >
              <p>{error}</p>
              {needsOwnerSignup && (
                <Link
                  href="/owner/register"
                  className="mt-2 inline-block font-bold text-[#174B3B] underline hover:text-[#10372C]"
                >
                  Register Property Account →
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-[#242824]"
              >
                {role === 'student' ? 'Email address' : 'Owner email address'}
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#242824] outline-none transition focus:border-[#174B3B] focus:bg-white focus:ring-2 focus:ring-[#174B3B]/15"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-xs font-semibold text-[#242824]"
                >
                  Password
                </label>
                <Link
                  href={
                    role === 'student'
                      ? '/forgot-password'
                      : '/owner/forgot-password'
                  }
                  className="text-xs font-semibold text-[#174B3B] hover:text-[#C65D24] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 pr-11 text-sm text-[#242824] outline-none transition focus:border-[#174B3B] focus:bg-white focus:ring-2 focus:ring-[#174B3B]/15"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#5B635D] transition hover:bg-[#E9EAE6]/60 hover:text-[#242824]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant={role === 'owner' ? 'secondary' : 'primary'}
              fullWidth
              size="lg"
              disabled={loading}
              className="min-h-[46px]"
            >
              {loading
                ? 'Signing in...'
                : role === 'student'
                ? 'Login as Student'
                : 'Login as Property Owner'}
            </Button>
          </form>

          {role === 'student' && (
            <Button
              type="button"
              variant="outline"
              fullWidth
              className="mt-2.5 min-h-[44px] bg-[#FAF7F0]"
              onClick={() => {
                continueAsGuest('student');
                router.push(nextPath);
              }}
            >
              Continue as Guest (Student)
            </Button>
          )}

          <p className="mt-5 text-center text-xs text-[#5B635D]">
            {role === 'student' ? (
              <>
                Don&apos;t have an account?{' '}
                <Link
                  href="/register"
                  className="font-semibold text-[#C65D24] hover:underline"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                New property partner?{' '}
                <Link
                  href="/owner/register"
                  className="font-semibold text-[#174B3B] hover:underline"
                >
                  Register Property Account
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
