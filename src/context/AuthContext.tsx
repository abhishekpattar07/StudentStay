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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentUserProfile | null>(null);
  const [guestRole, setGuestRole] = useState<'student' | 'owner' | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.sessionStorage.getItem('studentstay_guest_role');
      if (saved === 'student' || saved === 'owner') return saved;
    }
    return null;
  });
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);

  const loadUserProfile = async (fbUser: User) => {
    if (!db) return;
    try {
      const ref = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setProfile({ uid: fbUser.uid, ...(snap.data() as Omit<StudentUserProfile, 'uid'>) });
      } else {
        const fallback: StudentUserProfile = {
          uid: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Student',
          email: fbUser.email || '',
          role: 'student',
          profileCompleted: false,
        };
        setProfile(fallback);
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
    if (!isFirebaseConfigured || !auth) {
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        setGuestRole(null);
        if (typeof window !== 'undefined') {
          window.sessionStorage.removeItem('studentstay_guest_role');
        }
        await loadUserProfile(fbUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsub();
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
      const ref = doc(db, 'users', user.uid);
      await setDoc(
        ref,
        {
          ...merged,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    }
    setProfile(merged);
  };

  const continueAsGuest = (role: 'student' | 'owner') => {
    setGuestRole(role);
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem('studentstay_guest_role', role);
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
      window.sessionStorage.removeItem('studentstay_guest_role');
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
