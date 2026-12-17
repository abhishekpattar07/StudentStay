'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut as fbSignOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import { UserRole } from '@/types/studentstay';

export type CurrentYearOption =
  | '1st'
  | '2nd'
  | '3rd'
  | '4th'
  | '5th'
  | 'Other'
  | '';

export interface StudentUserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  city?: string; // used by Owner Profile
  college?: string;
  course?: string;
  currentYear?: CurrentYearOption;
  role: UserRole;
  profileCompleted?: boolean;
}

interface AuthContextValue {
  user: User | null;
  profile: StudentUserProfile | null;
  guestRole: 'student' | 'owner' | null;
  loading: boolean;
  continueAsGuest: (role: 'student' | 'owner') => void;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: Partial<StudentUserProfile>) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const GUEST_ROLE_KEY = 'studentstay_guest_role';
const GUEST_PROFILE_KEY = 'studentstay_guest_profile';

function omitUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const clean: Partial<T> = {};
  (Object.keys(obj) as Array<keyof T>).forEach((key) => {
    if (obj[key] !== undefined) {
      clean[key] = obj[key];
    }
  });
  return clean;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [guestRole, setGuestRole] = useState<'student' | 'owner' | null>(null);
  const [profile, setProfile] = useState<StudentUserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadUserProfile = async (fbUser: User) => {
    if (!db) return;
    try {
      const ref = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setProfile({
          uid: fbUser.uid,
          ...(snap.data() as Omit<StudentUserProfile, 'uid'>),
        });
      } else {
        setProfile({
          uid: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Student',
          email: fbUser.email || '',
          role: 'student',
          profileCompleted: false,
        });
      }
    } catch {
      setProfile({
        uid: fbUser.uid,
        name: fbUser.displayName || 'Student',
        email: fbUser.email || '',
        role: 'student',
      });
    }
  };

  useEffect(() => {
    let active = true;

    const hydrateGuestState = async () => {
      await Promise.resolve();
      if (!active || typeof window === 'undefined') return;
      const savedRole =
        window.localStorage.getItem(GUEST_ROLE_KEY) ||
        window.sessionStorage.getItem(GUEST_ROLE_KEY);
      if (savedRole === 'student' || savedRole === 'owner') {
        setGuestRole(savedRole);
      }
      try {
        const raw = window.localStorage.getItem(GUEST_PROFILE_KEY);
        if (raw) setProfile(JSON.parse(raw) as StudentUserProfile);
      } catch {
        // ignore storage parse failure
      }
      if (!isFirebaseConfigured || !auth) {
        setLoading(false);
      }
    };

    void hydrateGuestState();

    if (!isFirebaseConfigured || !auth) {
      return () => {
        active = false;
      };
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      setUser(fbUser);
      if (fbUser) {
        setGuestRole(null);
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(GUEST_ROLE_KEY);
          window.sessionStorage.removeItem(GUEST_ROLE_KEY);
        }
        await loadUserProfile(fbUser);
      } else {
        try {
          const raw = window.localStorage.getItem(GUEST_PROFILE_KEY);
          setProfile(raw ? (JSON.parse(raw) as StudentUserProfile) : null);
        } catch {
          setProfile(null);
        }
      }
      setLoading(false);
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const refreshProfile = async () => {
    if (user) await loadUserProfile(user);
  };

  const updateProfile = async (data: Partial<StudentUserProfile>) => {
    const merged: StudentUserProfile = {
      uid: user?.uid || profile?.uid || 'guest-student',
      name: profile?.name || user?.displayName || 'Student',
      email: profile?.email || user?.email || '',
      role: profile?.role || 'student',
      ...profile,
      ...data,
    };

    if (user && db) {
      const firestorePayload = omitUndefined({
        uid: user.uid,
        name: merged.name,
        email: merged.email,
        phone: merged.phone ?? '',
        college: merged.college ?? '',
        course: merged.course ?? '',
        currentYear: merged.currentYear ?? '',
        ...(merged.city ? { city: merged.city } : {}),
        role: merged.role,
        profileCompleted: merged.profileCompleted ?? true,
        updatedAt: new Date().toISOString(),
      });
      const ref = doc(db, 'users', user.uid);
      await setDoc(ref, firestorePayload, { merge: true });
    } else if (typeof window !== 'undefined') {
      window.localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify(merged));
    }

    setProfile(merged);
  };

  const continueAsGuest = (role: 'student' | 'owner') => {
    setGuestRole(role);
    if (profile && profile.role !== role) {
      setProfile(null);
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(GUEST_PROFILE_KEY);
      }
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(GUEST_ROLE_KEY, role);
      window.sessionStorage.setItem(GUEST_ROLE_KEY, role);
    }
  };

  const signOut = async () => {
    if (auth) {
      await fbSignOut(auth);
    }
    setUser(null);
    setProfile(null);
    setGuestRole(null);
    if (typeof window !== 'undefined') {
      const accountKeys = [
        GUEST_ROLE_KEY,
        GUEST_PROFILE_KEY,
        'studentstay_profile_prefs',
        'studentstay_custom_properties',
        'studentstay_chat_threads',
        'studentstay_chat_messages',
        'studentstay_saved_ids',
        'studentstay_recent_ids',
        'studentstay_compare_ids',
        'studentstay_enquiries',
        'studentstay_bookings',
        'studentstay_notifications',
        'studentstay_recent_searches',
        'studentstay_saved_searches',
        'studentstay_notification_prefs',
        'studentstay_support_tickets',
      ];
      accountKeys.forEach((key) => {
        window.localStorage.removeItem(key);
      });
      window.sessionStorage.removeItem(GUEST_ROLE_KEY);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        guestRole,
        loading,
        continueAsGuest,
        refreshProfile,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
