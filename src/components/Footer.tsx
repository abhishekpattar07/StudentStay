'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/BrandLogo';

const HIDDEN_PREFIXES = [
  '/owner',
  '/admin',
  '/splash',
  '/onboarding',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/enquiries',
  '/chats',
  '/bookings',
  '/saved',
  '/recently-viewed',
  '/notifications',
  '/profile',
  '/settings',
];

export function Footer() {
  const pathname = usePathname();
  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  return (
    <footer className="mt-12 hidden border-t border-[#F3F4F6] bg-white lg:block">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-6">
        <div className="flex items-center gap-4">
          <BrandLogo size={28} />
          <span className="text-xs text-[#6B7280]">
            © 2026 StudentStay India • Free for Students
          </span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#6B7280]"
        >
          <Link href="/search" className="hover:text-[#F58220]">
            Explore Stays
          </Link>
          <Link href="/colleges" className="hover:text-[#F58220]">
            Colleges
          </Link>
          <Link href="/compare" className="hover:text-[#F58220]">
            Compare
          </Link>
          <Link href="/about" className="hover:text-[#F58220]">
            About
          </Link>
          <Link href="/support" className="hover:text-[#F58220]">
            Support
          </Link>
          <Link href="/privacy" className="hover:text-[#F58220]">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-[#F58220]">
            Terms
          </Link>
          <Link
            href="/login?role=owner"
            className="font-semibold text-[#F58220] hover:underline"
          >
            List Your Property
          </Link>
        </nav>
      </div>
    </footer>
  );
}
