'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import {
  getSafeAuthErrorMessage,
  MIN_PASSWORD_LENGTH,
} from '@/lib/authErrors';
import { BrandLogo } from '@/components/BrandLogo';
import { GoogleIcon } from '@/components/GoogleIcon';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
      );
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms & Privacy Policy.');
      return;
    }
    if (!isFirebaseConfigured || !auth || !db) {
      setError('Firebase is not configured in .env.local.');
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      await updateProfile(cred.user, { displayName: name.trim() });
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role: 'student',
        profileCompleted: false,
        createdAt: new Date().toISOString(),
      });
      await refreshProfile();
      router.push('/profile/setup');
    } catch (err: unknown) {
      setError(
        getSafeAuthErrorMessage(
          err,
          'Could not create account. Please try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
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

      if (snap.exists()) {
        const existingRole = snap.data()?.role;
        if (existingRole === 'owner' || existingRole === 'admin') {
          await signOut(auth);
          setError(
            'This Google account is registered in the Owner/Admin Portal. Please use a separate student account or sign in there.'
          );
          return;
        }
        await refreshProfile();
        router.push(snap.data()?.profileCompleted ? '/' : '/profile/setup');
        return;
      }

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
    } catch (err: unknown) {
      setError(
        getSafeAuthErrorMessage(
          err,
          'Google Sign-Up failed. Please try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6 sm:py-10">
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandLogo size={46} showText={false} />
          <h1 className="mt-3 font-heading text-2xl font-extrabold text-[#242824]">
            Create Student Account
          </h1>
          <p className="mt-1 text-xs text-[#777F79]">
            100% free access to PGs &amp; hostels across India.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          fullWidth
          disabled={loading}
          onClick={handleGoogleSignUp}
          className="mt-6"
        >
          <GoogleIcon className="h-4 w-4" />
          Sign Up with Google
        </Button>

        <div className="my-4 flex items-center gap-3 text-xs text-[#777F79]">
          <div className="h-px flex-1 bg-[#E9EAE6]" />
          <span>or</span>
          <div className="h-px flex-1 bg-[#E9EAE6]" />
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-3">
          <input
            type="text"
            required
            placeholder="Full Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
          />
          <input
            type="email"
            required
            placeholder="Email Address *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
          />
          <input
            type="tel"
            required
            placeholder="Mobile Number (+91...) *"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
          />
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              placeholder={`Password (min ${MIN_PASSWORD_LENGTH} characters) *`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 pr-10 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#777F79] hover:text-[#242824]"
              aria-label="Toggle password visibility"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="Confirm Password *"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
          />

          <label className="flex items-start gap-2 text-xs text-[#777F79]">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 accent-[#174B3B]"
            />
            <span>
              I agree to StudentStay&apos;s{' '}
              <Link
                href="/terms"
                className="font-semibold text-[#174B3B] underline"
              >
                Terms
              </Link>{' '}
              &amp;{' '}
              <Link
                href="/privacy"
                className="font-semibold text-[#174B3B] underline"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          <Button type="submit" fullWidth size="lg" disabled={loading}>
            <UserPlus className="h-4 w-4" />
            {loading ? 'Creating Account...' : 'Create Student Account'}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-[#777F79]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-[#E87932] hover:underline"
          >
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
