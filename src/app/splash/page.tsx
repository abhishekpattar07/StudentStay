'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/ui/Button';

export default function SplashPage() {
  return (
    <div className="relative mx-auto flex min-h-[78vh] max-w-md flex-col justify-between overflow-hidden rounded-3xl border border-[#1F2024] bg-[#111214] p-8 text-white shadow-lg">
      <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#F58220]/15" />

      <div className="relative flex flex-col items-center pt-8 text-center">
        <BrandLogo size={54} showText={false} variant="dark" />
        <h1 className="mt-4 font-heading text-3xl font-extrabold text-white">
          Student<span className="text-[#F58220]">Stay</span>
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#A1A1AA]">
          Find your stay. Focus on your future.
        </p>

        <div className="mt-6 w-full overflow-hidden rounded-2xl border border-[#27272A] bg-[#18181B] shadow-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80"
            alt="Student accommodation building"
            className="h-52 w-full object-cover"
          />
        </div>
      </div>

      <div className="relative mt-6 space-y-3">
        <div className="flex justify-center gap-1.5 pb-1">
          <span className="h-2 w-5 rounded-full bg-[#F58220]" />
          <span className="h-2 w-2 rounded-full bg-[#27272A]" />
          <span className="h-2 w-2 rounded-full bg-[#27272A]" />
        </div>

        <Link href="/onboarding" className="block">
          <Button fullWidth size="lg">
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>

        <div className="text-center text-xs text-[#A1A1AA]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-[#F58220] hover:underline"
          >
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
