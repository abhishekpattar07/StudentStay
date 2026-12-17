'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BedDouble,
  Bell,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  Edit3,
  FileText,
  GraduationCap,
  Heart,
  HelpCircle,
  IndianRupee,
  Info,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Settings,
  Shield,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { useHydrated } from '@/lib/useHydrated';
import { StudentAuthGuard } from '@/components/StudentAuthGuard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface StoredProfilePrefs {
  city?: string;
  budget?: string;
  room?: string;
}

function readStoredPrefs(): StoredProfilePrefs {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem('studentstay_profile_prefs');
    return raw ? (JSON.parse(raw) as StoredProfilePrefs) : {};
  } catch {
    return {};
  }
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, guestRole, signOut } = useAuth();
  const { savedIds, enquiries, bookings, notifications } = useApp();
  const hydrated = useHydrated();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [prefDraft, setPrefDraft] = useState<StoredProfilePrefs | null>(null);

  const storedPrefs = hydrated ? readStoredPrefs() : {};
  const prefCity = prefDraft?.city ?? storedPrefs.city ?? profile?.city ?? '';
  const prefBudget = prefDraft?.budget ?? storedPrefs.budget ?? '10000';
  const prefRoom = prefDraft?.room ?? storedPrefs.room ?? 'Double';

  const updateQuickPref = (next: StoredProfilePrefs) => {
    const merged: StoredProfilePrefs = {
      city: next.city ?? prefCity,
      budget: next.budget ?? prefBudget,
      room: next.room ?? prefRoom,
    };
    setPrefDraft(merged);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        'studentstay_profile_prefs',
        JSON.stringify(merged)
      );
    }
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const handleLogout = async () => {
    await signOut();
    setConfirmLogout(false);
    router.push('/login');
  };

  const menuLinks = [
    {
      href: '/profile/setup',
      label: 'Edit Student Profile',
      icon: Edit3,
    },
    {
      href: '/bookings',
      label: `Stay Requests (${bookings.length})`,
      icon: CalendarCheck,
    },
    {
      href: '/saved',
      label: `Saved Properties (${savedIds.length})`,
      icon: Heart,
    },
    {
      href: '/notifications',
      label:
        unreadNotifications > 0
          ? `Notifications (${unreadNotifications} new)`
          : 'Notifications',
      icon: Bell,
    },
    {
      href: '/settings',
      label: 'Preferences & Account Security',
      icon: Settings,
    },
    {
      href: '/support',
      label: 'Help & Support',
      icon: HelpCircle,
    },
    {
      href: '/about',
      label: 'About StudentStay',
      icon: Info,
    },
    {
      href: '/privacy',
      label: 'Privacy Policy',
      icon: Shield,
    },
    {
      href: '/terms',
      label: 'Terms & Conditions',
      icon: FileText,
    },
  ];

  const initial = (profile?.name || user?.email || 'S').charAt(0).toUpperCase();

  return (
    <StudentAuthGuard>
      <div className="mx-auto max-w-2xl space-y-6 pb-24 lg:pb-12">
        {/* Profile Summary Card */}
        <div className="rounded-2xl border border-[#E9EAE6] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {user?.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.photoURL}
                  alt={profile?.name || 'Student avatar'}
                  className="h-16 w-16 shrink-0 rounded-full border-2 border-[#174B3B]/20 object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#174B3B] font-heading text-2xl font-extrabold text-white">
                  {initial}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-heading text-xl font-extrabold text-[#242824]">
                    {profile?.name ||
                      (guestRole ? 'Guest Explorer' : 'Student Account')}
                  </h1>
                  <Badge variant="sage">Student</Badge>
                </div>
                <p className="mt-0.5 text-xs text-[#777F79]">
                  {profile?.email ||
                    user?.email ||
                    'Guest browsing mode — sign in anytime to sync across devices'}
                </p>
              </div>
            </div>

            {user || guestRole === 'student' ? (
              <Link href="/profile/setup">
                <Button variant="outline" size="sm">
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Profile
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button size="sm">
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Button>
              </Link>
            )}
          </div>

          {/* Simplified 6-field summary */}
          {profile && (
            <div className="mt-5 grid gap-3 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-4 text-xs sm:grid-cols-2">
              <div className="flex items-center gap-2 text-[#242824]">
                <User className="h-4 w-4 text-[#174B3B]" />
                <span>
                  <strong className="text-[#777F79]">Name:</strong>{' '}
                  {profile.name}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#242824]">
                <Mail className="h-4 w-4 text-[#174B3B]" />
                <span className="truncate">
                  <strong className="text-[#777F79]">Email:</strong>{' '}
                  {profile.email || 'Not set'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#242824]">
                <Phone className="h-4 w-4 text-[#174B3B]" />
                <span>
                  <strong className="text-[#777F79]">Mobile:</strong>{' '}
                  {profile.phone || 'Not set'}
                </span>
              </div>
              {profile.college && (
                <div className="flex items-center gap-2 text-[#242824]">
                  <GraduationCap className="h-4 w-4 text-[#174B3B]" />
                  <span className="truncate">
                    <strong className="text-[#777F79]">College:</strong>{' '}
                    {profile.college}
                  </span>
                </div>
              )}
              {(profile.course || profile.currentYear) && (
                <div className="flex items-center gap-2 text-[#242824] sm:col-span-2">
                  <BookOpen className="h-4 w-4 text-[#174B3B]" />
                  <span>
                    <strong className="text-[#777F79]">Course / Year:</strong>{' '}
                    {[profile.course, profile.currentYear]
                      .filter(Boolean)
                      .join(' • ')}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Stay Discovery Preferences (Quick Personalization) */}
          <div className="mt-4 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="font-heading text-xs font-bold uppercase tracking-wide text-[#174B3B]">
                Stay Discovery Preferences
              </span>
              <Link
                href={`/search?${new URLSearchParams({
                  ...(prefCity ? { q: prefCity } : {}),
                  ...(prefBudget ? { budget: prefBudget } : {}),
                }).toString()}`}
                className="text-xs font-semibold text-[#E87932] hover:underline"
              >
                Find Matching Stays →
              </Link>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl border border-[#E9EAE6] bg-white px-2.5 py-2 text-xs">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E87932]" />
                <input
                  type="text"
                  aria-label="Preferred City"
                  placeholder="Preferred city"
                  value={prefCity}
                  onChange={(e) => updateQuickPref({ city: e.target.value })}
                  className="w-full bg-transparent text-[#242824] outline-none"
                />
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#E9EAE6] bg-white px-2.5 py-2 text-xs">
                <IndianRupee className="h-3.5 w-3.5 shrink-0 text-[#174B3B]" />
                <select
                  aria-label="Budget Preference"
                  value={prefBudget}
                  onChange={(e) => updateQuickPref({ budget: e.target.value })}
                  className="w-full bg-transparent font-medium text-[#242824] outline-none"
                >
                  <option value="7000">Budget ≤ ₹7,000</option>
                  <option value="10000">Budget ≤ ₹10,000</option>
                  <option value="15000">Budget ≤ ₹15,000</option>
                  <option value="25000">Budget ≤ ₹25,000</option>
                </select>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#E9EAE6] bg-white px-2.5 py-2 text-xs">
                <BedDouble className="h-3.5 w-3.5 shrink-0 text-[#174B3B]" />
                <select
                  aria-label="Room Preference"
                  value={prefRoom}
                  onChange={(e) => updateQuickPref({ room: e.target.value })}
                  className="w-full bg-transparent font-medium text-[#242824] outline-none"
                >
                  <option value="Single">Single Room</option>
                  <option value="Double">Double Sharing</option>
                  <option value="Triple">Triple Sharing</option>
                  <option value="Four-Sharing">Four-Sharing</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <Link
              href="/saved"
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 transition hover:border-[#174B3B]"
            >
              <div className="font-heading text-lg font-extrabold text-[#E87932]">
                {savedIds.length}
              </div>
              <div className="text-[11px] font-medium text-[#777F79]">
                Saved
              </div>
            </Link>
            <Link
              href="/enquiries"
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 transition hover:border-[#174B3B]"
            >
              <div className="font-heading text-lg font-extrabold text-[#174B3B]">
                {enquiries.length}
              </div>
              <div className="text-[11px] font-medium text-[#777F79]">
                Enquiries
              </div>
            </Link>
            <Link
              href="/bookings"
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 transition hover:border-[#174B3B]"
            >
              <div className="font-heading text-lg font-extrabold text-[#174B3B]">
                {bookings.length}
              </div>
              <div className="text-[11px] font-medium text-[#777F79]">
                Requests
              </div>
            </Link>
          </div>
        </div>

        {/* Menu Links */}
        <div className="divide-y divide-[#E9EAE6] overflow-hidden rounded-2xl border border-[#E9EAE6] bg-white shadow-xs">
          {menuLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between px-5 py-3.5 text-sm font-semibold text-[#242824] transition hover:bg-[#FAF7F0]"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF7F0] text-[#174B3B]">
                    <Icon className="h-4 w-4" />
                  </span>
                  {item.label}
                </span>
                <ChevronRight className="h-4 w-4 text-[#777F79]" />
              </Link>
            );
          })}
        </div>

        {/* Logout */}
        {(user || guestRole) && (
          <div className="rounded-2xl border border-[#E9EAE6] bg-white p-4 shadow-xs">
            {confirmLogout ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#242824]">
                  Are you sure you want to log out of StudentStay?
                </span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmLogout(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={handleLogout}
                  >
                    Confirm Logout
                  </Button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <LogOut className="h-4 w-4" />
                Log Out
              </button>
            )}
          </div>
        )}
      </div>
    </StudentAuthGuard>
  );
}
