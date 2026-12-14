'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/ui/Button';

export default function SplashPage() {
  return (
    <div className="relative mx-auto flex min-h-[78vh] max-w-md flex-col justify-between overflow-hidden rounded-3xl border border-[#EDE4DA] bg-[#FFF8F0] p-8 shadow-sm">
      {/* Subtle Orange Curved Accents */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#F58220]/20" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-[#FCEBDD]" />

      <div className="relative flex flex-col items-center pt-8 text-center">
        <BrandLogo size={54} showText={false} />
        <h1 className="mt-4 font-heading text-3xl font-extrabold text-[#202124]">
          Student<span className="text-[#F58220]">Stay</span>
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#727272]">
          Find your stay. Focus on your future.
        </p>

        <div className="mt-6 w-full overflow-hidden rounded-3xl border border-[#EDE4DA] bg-white shadow-sm">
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
          <span className="h-2 w-2 rounded-full bg-[#EDE4DA]" />
          <span className="h-2 w-2 rounded-full bg-[#EDE4DA]" />
        </div>

        <Link href="/onboarding" className="block">
          <Button fullWidth size="lg">
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>

        <div className="text-center text-xs text-[#727272]">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[#F58220] hover:underline">
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
