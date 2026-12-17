'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  MessageSquare,
  PlusCircle,
  Settings,
  ShieldAlert,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { LoadingSkeleton } from '@/components/ui/States';

const PUBLIC_OWNER_ROUTES = [
  '/owner/login',
  '/owner/register',
  '/owner/forgot-password',
];

const SIDEBAR_LINKS = [
  { href: '/owner/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/owner/properties', label: 'My Properties', icon: Building2 },
  { href: '/owner/add', label: 'Add Property', icon: PlusCircle },
  { href: '/owner/rooms', label: 'Rooms & Beds', icon: BedDouble },
  { href: '/owner/chats', label: 'Student Chats', icon: MessageCircle },
  { href: '/owner/enquiries', label: 'Enquiries', icon: MessageSquare },
  { href: '/owner/bookings', label: 'Bookings', icon: CalendarCheck },
  { href: '/owner/tenants', label: 'Tenants & Rent', icon: Users },
  { href: '/owner/profile', label: 'Owner Profile', icon: User },
  { href: '/owner/settings', label: 'Settings', icon: Settings },
];

export function OwnerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { chatThreads } = useApp();
  const { user, profile, guestRole, loading, continueAsGuest, signOut } =
    useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const unreadOwnerChats = chatThreads.reduce((s, t) => s + t.unreadByOwner, 0);

  const isPublicAuth = PUBLIC_OWNER_ROUTES.some((r) => pathname.startsWith(r));

  if (isPublicAuth) {
    return (
      <div className="min-h-[85vh]">
        <div className="mb-6 flex items-center justify-between border-b border-[#E9EAE6] pb-4">
          <Link href="/owner/login" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174B3B] text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="font-heading text-lg font-extrabold text-[#242824]">
                StudentStay <span className="text-[#174B3B]">Owners</span>
              </div>
              <div className="text-[11px] text-[#777F79]">
                Property Partner Portal • 100% Free Listings
              </div>
            </div>
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold text-[#777F79] hover:text-[#174B3B]"
          >
            Student Site →
          </Link>
        </div>
        {children}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="py-10">
        <LoadingSkeleton rows={3} />
      </div>
    );
  }

  const isGuestOwner = !user && guestRole === 'owner';

  if (!user && !isGuestOwner) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="rounded-3xl border border-[#E9EAE6] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF7F0] text-[#174B3B]">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-extrabold text-[#242824]">
            Owner Sign-In Required
          </h1>
          <p className="mt-2 text-sm text-[#777F79]">
            Sign in with your Property Owner account or continue as a Guest
            Owner to explore the dashboard.
          </p>
          <div className="mt-6 space-y-2.5">
            <Link href="/login?role=owner" className="block">
              <Button variant="secondary" fullWidth>
                Sign In as Property Owner
              </Button>
            </Link>
            <Link href="/owner/register" className="block">
              <Button fullWidth variant="primary">
                Register Free Owner Account
              </Button>
            </Link>
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => continueAsGuest('owner')}
            >
              Continue as Guest Owner
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (profile && profile.role === 'student') {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-heading text-xl font-extrabold text-[#242824]">
            Owner Account Required
          </h1>
          <p className="mt-2 text-sm text-[#777F79]">
            You are currently signed in with a Student account ({profile.email}).
            Student accounts cannot access Property Owner management tools.
          </p>
          <div className="mt-6 space-y-2.5">
            <Link href="/" className="block">
              <Button fullWidth>Return to Student Portal</Button>
            </Link>
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={signOut}
            >
              Sign Out &amp; Switch to Owner Account
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Owner Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9EAE6] bg-white px-4 py-3 shadow-sm">
        <Link href="/owner/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174B3B] text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="font-heading text-base font-extrabold text-[#242824]">
              StudentStay <span className="text-[#174B3B]">Owner Portal</span>
            </div>
            <div className="text-[11px] text-[#777F79]">
              {profile?.name || user?.email || 'Guest Owner (Preview Mode)'} •
              Free Partner Account
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <Link href="/owner/add">
            <Button size="sm">
              <PlusCircle className="h-3.5 w-3.5" />
              Add Property
            </Button>
          </Link>
          <Button type="button" variant="outline" size="sm" onClick={signOut}>
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      <div className="flex gap-6">
        {/* Collapsible Desktop Sidebar */}
        <aside
          className={`hidden shrink-0 flex-col rounded-3xl border border-[#E9EAE6] bg-white p-3 shadow-sm transition-all lg:flex ${
            collapsed ? 'w-20' : 'w-64'
          } h-fit`}
        >
          <div className="mb-2 flex justify-end">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
              className="rounded-lg p-1.5 text-[#777F79] hover:bg-[#FAF7F0]"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav className="space-y-1">
            {SIDEBAR_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href === '/owner/dashboard' && pathname === '/owner');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-[#174B3B] text-white'
                      : 'text-[#242824] hover:bg-[#FAF7F0] hover:text-[#174B3B]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && (
                    <span className="flex flex-1 items-center justify-between">
                      <span>{item.label}</span>
                      {item.href === '/owner/chats' && unreadOwnerChats > 0 && (
                        <span className="rounded-full bg-[#E87932] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {unreadOwnerChats}
                        </span>
                      )}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Owner Main Content */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
