'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  Heart,
  Home,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Search,
  User,
} from 'lucide-react';

const HIDDEN_PREFIXES = [
  '/splash',
  '/onboarding',
  '/login',
  '/register',
  '/forgot-password',
  '/owner/login',
  '/owner/register',
  '/owner/forgot-password',
  '/admin',
];

export function MobilePillNav() {
  const pathname = usePathname();

  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  const isOwner = pathname.startsWith('/owner');

  const sideLeft = isOwner
    ? [
        { href: '/owner/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/owner/properties', label: 'Properties', icon: Building2 },
      ]
    : [
        { href: '/', label: 'Home', icon: Home },
        { href: '/saved', label: 'Saved', icon: Heart },
      ];

  const sideRight = isOwner
    ? [
        { href: '/owner/enquiries', label: 'Enquiries', icon: MessageSquare },
        { href: '/owner/profile', label: 'Profile', icon: User },
      ]
    : [
        { href: '/enquiries', label: 'Enquiries', icon: MessageSquare },
        { href: '/profile', label: 'Profile', icon: User },
      ];

  const centerHref = isOwner ? '/owner/add' : '/search';
  const isCenterActive = pathname === centerHref;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-4 pb-safe lg:hidden">
      <nav
        aria-label={
          isOwner ? 'Owner Mobile Navigation' : 'Student Mobile Navigation'
        }
        className="pointer-events-auto relative flex w-full max-w-sm items-center justify-between rounded-full border border-[#EDE4DA] bg-white/95 px-4 py-1.5 shadow-[0_10px_30px_rgba(32,33,36,0.12)] backdrop-blur"
      >
        <div className="flex items-center gap-2">
          {sideLeft.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1 text-[10px] font-semibold transition-all ${
                  active
                    ? 'bg-[#FCEBDD] text-[#F58220]'
                    : 'text-[#727272] hover:text-[#F58220]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Elevated Orange Circular Search / Add Button */}
        <Link
          href={centerHref}
          aria-label={isOwner ? 'Add Property' : 'Search PGs and Hostels'}
          className={`-mt-6 flex h-13 w-13 flex-col items-center justify-center rounded-full border-4 border-[#FFF8F0] shadow-lg transition-transform active:scale-95 ${
            isCenterActive
              ? 'bg-[#E66E0B] text-white'
              : 'bg-[#F58220] text-white hover:bg-[#E66E0B]'
          }`}
        >
          {isOwner ? (
            <Plus className="h-5 w-5" />
          ) : (
            <Search className="h-5 w-5" />
          )}
        </Link>

        <div className="flex items-center gap-2">
          {sideRight.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1 text-[10px] font-semibold transition-all ${
                  active
                    ? 'bg-[#FCEBDD] text-[#F58220]'
                    : 'text-[#727272] hover:text-[#F58220]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
