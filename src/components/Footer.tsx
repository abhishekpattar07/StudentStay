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
    <footer className="mt-12 hidden border-t border-[#174B3B] bg-[#10372C] lg:block">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-6">
        <div className="flex items-center gap-4">
          <BrandLogo size={28} variant="dark" />
          <span className="text-xs text-[#D4DDD8]">
            © 2026 StudentStay India • Free for Students
          </span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#D4DDD8]"
        >
          <Link href="/search" className="hover:text-white">
            Explore Stays
          </Link>
          <Link href="/colleges" className="hover:text-white">
            Colleges
          </Link>
          <Link href="/compare" className="hover:text-white">
            Compare
          </Link>
          <Link href="/about" className="hover:text-white">
            About
          </Link>
          <Link href="/support" className="hover:text-white">
            Support
          </Link>
          <Link href="/privacy" className="hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-white">
            Terms
          </Link>
          <Link
            href="/login?role=owner"
            className="font-semibold text-[#E87932] hover:text-white hover:underline"
          >
            List Your Property
          </Link>
        </nav>
      </div>
    </footer>
  );
}
