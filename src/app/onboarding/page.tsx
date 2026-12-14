'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Building2, MapPin, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const SLIDES = [
  {
    title: 'Find a place near your college.',
    description:
      'Discover comfortable PGs and hostels across India near your college, coaching hub, or preferred city.',
    icon: MapPin,
    photo:
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Compare PGs and hostels easily.',
    description:
      'Check monthly rent, security deposits, meal options, amenities, and locations side-by-side before visiting.',
    icon: Building2,
    photo:
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Contact owners confidently.',
    description:
      'Send direct enquiries, track responses, and request visits with zero brokerage or hidden student fees.',
    icon: MessageSquare,
    photo:
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80',
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const current = SLIDES[step];
  const Icon = current.icon;

  const handleNext = () => {
    if (step < SLIDES.length - 1) {
      setStep((s) => s + 1);
    } else {
      router.push('/');
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md flex-col justify-between rounded-3xl border border-[#EDE4DA] bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#FCEBDD] px-3 py-1 text-xs font-semibold text-[#E66E0B]">
          {step + 1} of {SLIDES.length}
        </span>
        <Link
          href="/"
          className="text-xs font-semibold text-[#727272] hover:text-[#F58220]"
        >
          Skip
        </Link>
      </div>

      <div className="my-6 text-center">
        <div className="relative mx-auto h-56 w-full overflow-hidden rounded-3xl bg-[#FCEBDD]/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.photo}
            alt={current.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#F58220] text-white shadow-md">
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <h1 className="mt-6 font-heading text-2xl font-extrabold text-[#202124]">
          {current.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#727272]">
          {current.description}
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-center gap-2">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === step ? 'w-7 bg-[#F58220]' : 'w-2 bg-[#FCEBDD]'
              }`}
            />
          ))}
        </div>

        <Button fullWidth size="lg" onClick={handleNext}>
          {step === SLIDES.length - 1 ? 'Get Started' : 'Next'}
          <ArrowRight className="h-4 w-4" />
        </Button>

        <div className="text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-[#727272] hover:text-[#202124]"
          >
            Skip to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
