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
import { Building2, Eye, EyeOff, UserPlus } from 'lucide-react';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import { getSafeAuthErrorMessage, MIN_PASSWORD_LENGTH } from '@/lib/authErrors';
import { useAuth } from '@/context/AuthContext';
import { GoogleIcon } from '@/components/GoogleIcon';
import { Button } from '@/components/ui/Button';

export default function OwnerRegisterPage() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Vijayapura');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const saveOwnerRecords = async (
    uid: string,
    ownerName: string,
    ownerEmail: string,
    ownerPhone: string
  ) => {
    if (!db) return;
    const now = new Date().toISOString();
    const isComplete = Boolean(ownerPhone.trim());
    await setDoc(
      doc(db, 'users', uid),
      {
        uid,
        name: ownerName,
        email: ownerEmail,
        phone: ownerPhone,
        city: city.trim(),
        role: 'owner',
        profileCompleted: isComplete,
        createdAt: now,
      },
      { merge: true }
    );
    await setDoc(
      doc(db, 'owner_profiles', uid),
      {
        uid,
        ownerName,
        businessName: businessName.trim() || `${ownerName} Properties`,
        email: ownerEmail,
        phone: ownerPhone,
        city: city.trim(),
        profileCompleted: isComplete,
        verificationStatus: 'Pending',
        createdAt: now,
      },
      { merge: true }
    );
  };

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
      setError('Please accept the Owner Partner Terms.');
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
      await saveOwnerRecords(
        cred.user.uid,
        name.trim(),
        email.trim(),
        phone.trim()
      );
      await refreshProfile();
      router.push('/owner/dashboard');
    } catch (err: unknown) {
      setError(
        getSafeAuthErrorMessage(
          err,
          'Owner registration failed. Please try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleOwnerRegister = async () => {
    setError('');
    if (!isFirebaseConfigured || !auth || !db) {
      setError('Firebase is not configured in .env.local.');
      return;
    }
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      const userSnap = await getDoc(doc(db, 'users', cred.user.uid));
      if (userSnap.exists()) {
        const existingRole = userSnap.data()?.role;
        if (existingRole !== 'owner' && existingRole !== 'admin') {
          await signOut(auth);
          setError(
            'This Google account is registered as a Student. Please use a separate email for an Owner account or sign in as a Student.'
          );
          return;
        }
        await refreshProfile();
        router.push('/owner/dashboard');
        return;
      }

      const trimmedPhone = phone.trim();
      await saveOwnerRecords(
        cred.user.uid,
        cred.user.displayName || name.trim() || 'Property Owner',
        cred.user.email || '',
        trimmedPhone
      );
      await refreshProfile();
      router.push(trimmedPhone ? '/owner/dashboard' : '/owner/profile');
    } catch (err: unknown) {
      setError(
        getSafeAuthErrorMessage(
          err,
          'Google Owner Sign-Up failed. Please try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#174B3B] text-white">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="mt-3 font-heading text-2xl font-extrabold text-[#242824]">
            Register as Property Owner
          </h1>
          <p className="mt-1 text-xs text-[#777F79]">
            List your PG or hostel for free—no brokerage or mandatory fees.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-1">
          <Link
            href="/login?role=owner"
            className="rounded-xl py-2 text-center text-xs font-semibold text-[#777F79] hover:text-[#242824]"
          >
            Owner Login
          </Link>
          <div className="rounded-xl bg-[#174B3B] py-2 text-center text-xs font-semibold text-white">
            Register
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-5 space-y-3">
          <input
            type="text"
            required
            placeholder="Owner Full Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
          />
          <input
            type="text"
            placeholder="PG / Hostel / Business Name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="tel"
              required
              placeholder="Mobile (+91...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
            />
            <input
              type="text"
              required
              placeholder="Primary City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
            />
          </div>
          <input
            type="email"
            required
            placeholder="Owner Email *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
          />
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              placeholder={`Password (min ${MIN_PASSWORD_LENGTH} chars)`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 pr-10 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label="Toggle password"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777F79] hover:text-[#242824]"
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
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
          />

          <label className="flex items-start gap-2 text-xs text-[#777F79]">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 accent-[#174B3B]"
            />
            <span>
              I confirm I am authorized to list these properties and agree to
              StudentStay&apos;s Partner Terms.
            </span>
          </label>

          <Button type="submit" variant="secondary" fullWidth disabled={loading}>
            <UserPlus className="h-4 w-4" />
            {loading ? 'Creating Owner Account...' : 'Register Free Owner Account'}
          </Button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-[#777F79]">
          <div className="h-px flex-1 bg-[#E9EAE6]" />
          <span>or</span>
          <div className="h-px flex-1 bg-[#E9EAE6]" />
        </div>

        <Button
          type="button"
          variant="outline"
          fullWidth
          disabled={loading}
          onClick={handleGoogleOwnerRegister}
        >
          <GoogleIcon className="h-4 w-4" />
          Register with Google
        </Button>
      </div>
    </div>
  );
}
