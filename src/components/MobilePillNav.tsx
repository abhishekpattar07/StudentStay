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
        className={`flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10px] font-semibold transition-all ${
          active
            ? 'bg-[#E87932] text-white shadow-xs'
            : 'text-[#D4DDD8] hover:text-white'
        }`}
      >
        <Icon className="h-4 w-4" />
        <span className="truncate">{tab.label}</span>
      </Link>
    );
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-3.5 pb-safe lg:hidden">
      <nav
        aria-label={
          isOwner ? 'Owner Mobile Navigation' : 'Student Mobile Navigation'
        }
        className="forest-dock pointer-events-auto relative grid w-full max-w-sm grid-cols-5 items-center gap-1 rounded-full px-2 py-1.5"
      >
        {leftItems.map(renderTab)}

        {/* Elevated Warm Orange Circular Explore / Add Button */}
        <div className="flex flex-col items-center justify-center">
          <Link
            href={centerHref}
            aria-label={isOwner ? 'Add Property' : 'Explore Stays'}
            className={`-mt-6 flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-[#FAF7F0] shadow-lg transition-transform active:scale-95 ${
              isCenterActive
                ? 'bg-[#C65D24] text-white ring-2 ring-[#E87932]/50'
                : 'bg-[#E87932] text-white hover:bg-[#C65D24]'
            }`}
          >
            {isOwner ? (
              <Plus className="h-5 w-5" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </Link>
          <span
            className={`mt-0.5 text-[10px] font-semibold leading-none ${
              isCenterActive ? 'text-[#E87932]' : 'text-[#D4DDD8]'
            }`}
          >
            {isOwner ? 'Add' : 'Explore'}
          </span>
        </div>

        {rightItems.map(renderTab)}
      </nav>
    </div>
  );
}
