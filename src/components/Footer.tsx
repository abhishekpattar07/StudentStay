'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/BrandLogo';

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith('/owner')) {
    return null;
  }

  return (
    <footer className="mt-12 border-t border-[#F3F4F6] bg-white pb-24 lg:pb-10">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <BrandLogo size={32} />
          <p className="mt-2.5 text-xs leading-relaxed text-[#6B7280]">
            Find your stay. Focus on your future. India&apos;s free student
            accommodation discovery platform for PGs and hostels.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#202124]">
            Discover
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-[#6B7280]">
            <li>
              <Link href="/search" className="hover:text-[#F58220]">
                Explore All Stays
              </Link>
            </li>
            <li>
              <Link href="/colleges" className="hover:text-[#F58220]">
                Near Your College
              </Link>
            </li>
            <li>
              <Link href="/compare" className="hover:text-[#F58220]">
                Compare Properties
              </Link>
            </li>
            <li>
              <Link href="/saved" className="hover:text-[#F58220]">
                Saved Properties
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#202124]">
            Student Account
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-[#6B7280]">
            <li>
              <Link href="/enquiries" className="hover:text-[#F58220]">
                My Enquiries
              </Link>
            </li>
            <li>
              <Link href="/bookings" className="hover:text-[#F58220]">
                Booking Requests
              </Link>
            </li>
            <li>
              <Link href="/profile" className="hover:text-[#F58220]">
                Student Profile
              </Link>
            </li>
            <li>
              <Link href="/notifications" className="hover:text-[#F58220]">
                Notifications
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#202124]">
            Platform &amp; Legal
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-[#6B7280]">
            <li>
              <Link href="/about" className="hover:text-[#F58220]">
                About StudentStay
              </Link>
            </li>
            <li>
              <Link href="/support" className="hover:text-[#F58220]">
                Help &amp; Support
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-[#F58220]">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[#F58220]">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link
                href="/owner/login"
                className="font-semibold text-[#F58220] hover:underline"
              >
                List Your Property (Owner Portal)
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#F3F4F6] px-4 py-4 text-center text-xs text-[#6B7280]">
        © 2026 StudentStay India • 100% Free for Students
      </div>
    </footer>
  );
}
