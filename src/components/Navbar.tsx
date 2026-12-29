'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  GitCompare,
  Globe,
  GraduationCap,
  Heart,
  Home,
  LogIn,
  MessageCircle,
  MessageSquare,
  Search,
  User,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useHydrated } from '@/lib/useHydrated';
import { LANGUAGE_LABELS, translations } from '@/lib/i18n';
import { BrandLogo } from '@/components/BrandLogo';
import { Language } from '@/types/studentstay';

export function Navbar() {
  const pathname = usePathname();
  const {
    language,
    setLanguage,
    compareIds,
    savedIds,
    notifications,
    chatThreads,
    markAllNotificationsRead,
  } = useApp();
  const { user, profile, guestRole } = useAuth();
  const hydrated = useHydrated();
  const t = translations[hydrated ? language : 'en'];
  const [notifOpen, setNotifOpen] = useState(false);

  const hideNavbarRoutes = [
    '/owner',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/splash',
    '/onboarding',
  ];
  if (hideNavbarRoutes.some((route) => pathname.startsWith(route))) {
    return null;
  }

  const displayNotifications = hydrated ? notifications : [];
  const unreadCount = displayNotifications.filter((n) => !n.read).length;
  const savedCount = hydrated ? savedIds.length : 0;
  const compareCount = hydrated ? compareIds.length : 0;
  const unreadChatCount = hydrated
    ? chatThreads.reduce((s, c) => s + c.unreadByStudent, 0)
    : 0;

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/search', label: 'Explore Stays', icon: Search },
    { href: '/colleges', label: 'Colleges', icon: GraduationCap },
    { href: '/saved', label: `Saved (${savedCount})`, icon: Heart },
    {
      href: '/compare',
      label: `${t.navCompare} (${compareCount})`,
      icon: GitCompare,
    },
    { href: '/enquiries', label: 'Enquiries', icon: MessageSquare },
    {
      href: '/chats',
      label: unreadChatCount > 0 ? `Chats (${unreadChatCount})` : 'Chats',
      icon: MessageCircle,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E9EAE6] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
        <Link href="/" className="shrink-0">
          <BrandLogo tagline={t.brandTagline} />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition xl:px-3.5 xl:text-sm ${
                  active
                    ? 'bg-[#174B3B] text-white shadow-xs'
                    : 'text-[#242824] hover:bg-[#FAF7F0] hover:text-[#174B3B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0 xl:h-4 xl:w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Language Switcher */}
          <div className="hidden items-center gap-1 rounded-full border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-1 xl:flex">
            <Globe className="h-3.5 w-3.5 text-[#777F79]" />
            <select
              aria-label="Select Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-xs font-semibold text-[#242824] outline-none"
            >
              {(Object.keys(LANGUAGE_LABELS) as Language[]).map((lang) => (
                <option key={lang} value={lang}>
                  {LANGUAGE_LABELS[lang]}
                </option>
              ))}
            </select>
          </div>

          {/* Notifications Bell (always in top-right header) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative rounded-full border border-[#E9EAE6] bg-white p-2 text-[#242824] transition hover:border-[#174B3B]/30 hover:bg-[#FAF7F0]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E87932] text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E9EAE6] bg-white p-3.5 shadow-xl">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#242824]">
                    Notifications
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-[#E87932] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[#777F79]">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl border p-2.5 text-xs ${
                          n.read
                            ? 'border-[#E9EAE6] bg-white text-[#777F79]'
                            : 'border-[#E87932]/25 bg-[#FAF7F0] text-[#242824]'
                        }`}
                      >
                        <div className="font-semibold">{n.title}</div>
                        <div className="mt-0.5">{n.message}</div>
                        <div className="mt-1 text-[10px] opacity-75">
                          {n.createdAt}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <Link
                  href="/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="mt-2 block text-center text-xs font-semibold text-[#C65D24] hover:underline"
                >
                  View all notifications →
                </Link>
              </div>
            )}
          </div>

          {/* Auth / Profile */}
          {hydrated && (user || guestRole === 'student') ? (
            <Link
              href="/profile"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-1.5 text-xs font-semibold text-[#242824] transition hover:border-[#174B3B] hover:text-[#174B3B]"
            >
              <User className="h-3.5 w-3.5 shrink-0 text-[#174B3B]" />
              <span className="max-w-[90px] truncate">
                {profile?.name?.split(' ')[0] ||
                  (guestRole === 'student' ? 'Guest' : 'Profile')}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#C65D24] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#AE4F1B] active:scale-[0.98]"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
