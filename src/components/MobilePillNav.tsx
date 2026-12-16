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
  '/reset-password',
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

  const leftItems = isOwner
    ? [
        { href: '/owner/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/owner/properties', label: 'Properties', icon: Building2 },
      ]
    : [
        { href: '/', label: 'Home', icon: Home },
        { href: '/saved', label: 'Saved', icon: Heart },
      ];

  const rightItems = isOwner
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

  const renderTab = (tab: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }) => {
    const Icon = tab.icon;
    const active =
      pathname === tab.href ||
      (tab.href === '/enquiries' && pathname.startsWith('/chats')) ||
      (tab.href === '/owner/enquiries' && pathname.startsWith('/owner/chats'));
    return (
      <Link
        key={tab.href}
        href={tab.href}
        className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-semibold transition-all ${
          active
            ? 'bg-[#F58220]/10 text-[#F58220]'
            : 'text-[#6B7280] hover:text-[#202124]'
        }`}
      >
        <Icon className="h-4 w-4" />
        <span className="truncate">{tab.label}</span>
      </Link>
    );
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-4 pb-safe lg:hidden">
      <nav
        aria-label={
          isOwner ? 'Owner Mobile Navigation' : 'Student Mobile Navigation'
        }
        className="glass-dock pointer-events-auto relative grid w-full max-w-sm grid-cols-5 items-center rounded-full px-2.5 py-1.5"
      >
        {leftItems.map(renderTab)}

        {/* Elevated Orange Circular Search / Add Button */}
        <div className="flex justify-center">
          <Link
            href={centerHref}
            aria-label={isOwner ? 'Add Property' : 'Search PGs and Hostels'}
            className={`-mt-6 flex h-12 w-12 items-center justify-center rounded-full border-4 border-white shadow-lg transition-transform active:scale-95 ${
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
        </div>

        {rightItems.map(renderTab)}
      </nav>
    </div>
  );
}
