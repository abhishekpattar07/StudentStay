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
  MessageSquare,
  Search,
  User,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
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
    markAllNotificationsRead,
  } = useApp();
  const { user, profile } = useAuth();
  const t = translations[language];
  const [notifOpen, setNotifOpen] = useState(false);

  if (pathname.startsWith('/owner')) {
    return null;
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/search', label: 'Explore Stays', icon: Search },
    { href: '/colleges', label: 'Colleges', icon: GraduationCap },
    { href: '/saved', label: `Saved (${savedIds.length})`, icon: Heart },
    {
      href: '/compare',
      label: `${t.navCompare} (${compareIds.length})`,
      icon: GitCompare,
    },
    { href: '/enquiries', label: 'Enquiries', icon: MessageSquare },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#EDE4DA] bg-white/95 backdrop-blur">
      <div className="bg-[#FCEBDD] px-4 py-1 text-center text-xs font-semibold text-[#E66E0B]">
        {t.freeBadge}
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/">
          <BrandLogo tagline={t.brandTagline} />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-[#FCEBDD] text-[#E66E0B]'
                    : 'text-[#202124] hover:bg-[#FFF8F0]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div className="hidden items-center gap-1 rounded-full border border-[#EDE4DA] bg-[#FFF8F0] px-2.5 py-1.5 sm:flex">
            <Globe className="h-3.5 w-3.5 text-[#727272]" />
            <select
              aria-label="Select Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-xs font-semibold text-[#202124] outline-none"
            >
              {(Object.keys(LANGUAGE_LABELS) as Language[]).map((lang) => (
                <option key={lang} value={lang}>
                  {LANGUAGE_LABELS[lang]}
                </option>
              ))}
            </select>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative rounded-full border border-[#EDE4DA] bg-white p-2 text-[#202124] hover:bg-[#FFF8F0]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F58220] text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#EDE4DA] bg-white p-3.5 shadow-xl">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#202124]">
                    Notifications
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-[#F58220] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-xl p-2.5 text-xs ${
                        n.read
                          ? 'bg-[#FFF8F0] text-[#727272]'
                          : 'bg-[#FCEBDD]/70 text-[#202124]'
                      }`}
                    >
                      <div className="font-semibold">{n.title}</div>
                      <div className="mt-0.5">{n.message}</div>
                      <div className="mt-1 text-[10px] opacity-75">
                        {n.createdAt}
                      </div>
                    </div>
                  ))}
                </div>
                <Link
                  href="/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="mt-2 block text-center text-xs font-semibold text-[#F58220] hover:underline"
                >
                  View all notifications →
                </Link>
              </div>
            )}
          </div>

          {/* Auth / Profile */}
          {user ? (
            <Link
              href="/profile"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FCEBDD] px-3.5 py-1.5 text-xs font-semibold text-[#E66E0B] hover:bg-[#f9dec5]"
            >
              <User className="h-3.5 w-3.5 shrink-0" />
              <span className="max-w-[90px] truncate">
                {profile?.name?.split(' ')[0] || 'Profile'}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#F58220] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E66E0B]"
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
