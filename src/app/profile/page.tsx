'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  Edit3,
  FileText,
  GraduationCap,
  Heart,
  HelpCircle,
  Info,
  LogIn,
  LogOut,
  Mail,
  Phone,
  Settings,
  Shield,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, guestRole, signOut } = useAuth();
  const { savedIds, enquiries, bookings, notifications } = useApp();
  const [confirmLogout, setConfirmLogout] = useState(false);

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
    <div className="mx-auto max-w-2xl space-y-6 pb-24 lg:pb-12">
      {/* Profile Summary Card */}
      <div className="rounded-3xl border border-[#EDE4DA] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#FCEBDD] font-heading text-2xl font-extrabold text-[#F58220]">
              {initial}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-xl font-extrabold text-[#202124]">
                  {profile?.name ||
                    (guestRole ? 'Guest Explorer' : 'Student Account')}
                </h1>
                <Badge variant="peach">Student</Badge>
              </div>
              <p className="mt-0.5 text-xs text-[#727272]">
                {profile?.email ||
                  user?.email ||
                  'Sign in to sync your saved stays and enquiries'}
              </p>
            </div>
          </div>

          {user || profile ? (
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
          <div className="mt-5 grid gap-3 rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-4 text-xs sm:grid-cols-2">
            <div className="flex items-center gap-2 text-[#202124]">
              <User className="h-4 w-4 text-[#F58220]" />
              <span>
                <strong className="text-[#727272]">Name:</strong> {profile.name}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#202124]">
              <Mail className="h-4 w-4 text-[#F58220]" />
              <span className="truncate">
                <strong className="text-[#727272]">Email:</strong>{' '}
                {profile.email || 'Not set'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#202124]">
              <Phone className="h-4 w-4 text-[#F58220]" />
              <span>
                <strong className="text-[#727272]">Mobile:</strong>{' '}
                {profile.phone || 'Not set'}
              </span>
            </div>
            {profile.college && (
              <div className="flex items-center gap-2 text-[#202124]">
                <GraduationCap className="h-4 w-4 text-[#F58220]" />
                <span className="truncate">
                  <strong className="text-[#727272]">College:</strong>{' '}
                  {profile.college}
                </span>
              </div>
            )}
            {(profile.course || profile.currentYear) && (
              <div className="flex items-center gap-2 text-[#202124] sm:col-span-2">
                <BookOpen className="h-4 w-4 text-[#F58220]" />
                <span>
                  <strong className="text-[#727272]">Course / Year:</strong>{' '}
                  {[profile.course, profile.currentYear]
                    .filter(Boolean)
                    .join(' • ')}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Compact Quick Stats */}
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <Link
            href="/saved"
            className="rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-3 transition hover:border-[#F58220]"
          >
            <div className="font-heading text-lg font-extrabold text-[#F58220]">
              {savedIds.length}
            </div>
            <div className="text-[11px] font-medium text-[#727272]">Saved</div>
          </Link>
          <Link
            href="/enquiries"
            className="rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-3 transition hover:border-[#F58220]"
          >
            <div className="font-heading text-lg font-extrabold text-[#F58220]">
              {enquiries.length}
            </div>
            <div className="text-[11px] font-medium text-[#727272]">
              Enquiries
            </div>
          </Link>
          <Link
            href="/bookings"
            className="rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-3 transition hover:border-[#F58220]"
          >
            <div className="font-heading text-lg font-extrabold text-[#F58220]">
              {bookings.length}
            </div>
            <div className="text-[11px] font-medium text-[#727272]">
              Requests
            </div>
          </Link>
        </div>
      </div>

      {/* Menu Links */}
      <div className="divide-y divide-[#EDE4DA] overflow-hidden rounded-3xl border border-[#EDE4DA] bg-white shadow-sm">
        {menuLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between px-5 py-3.5 text-sm font-semibold text-[#202124] transition hover:bg-[#FFF8F0]"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCEBDD] text-[#F58220]">
                  <Icon className="h-4 w-4" />
                </span>
                {item.label}
              </span>
              <ChevronRight className="h-4 w-4 text-[#727272]" />
            </Link>
          );
        })}
      </div>

      {/* Logout / Sign In */}
      {user || guestRole ? (
        <div className="rounded-3xl border border-[#EDE4DA] bg-white p-4 shadow-sm">
          {confirmLogout ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#202124]">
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
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              Log Out
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
