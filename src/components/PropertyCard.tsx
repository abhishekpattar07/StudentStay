'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  GitCompare,
  Heart,
  MapPin,
  Star,
  Utensils,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useHydrated } from '@/lib/useHydrated';
import { translations } from '@/lib/i18n';
import { getLowestMonthlyCost } from '@/lib/intelligence';
import { Property, SmartStayMatchResult } from '@/types/studentstay';

interface PropertyCardProps {
  property: Property;
  match?: SmartStayMatchResult;
}

export function PropertyCard({ property, match }: PropertyCardProps) {
  const { language, savedIds, toggleSaved, compareIds, toggleCompare } =
    useApp();
  const hydrated = useHydrated();
  const t = translations[hydrated ? language : 'en'];

  const isSaved = hydrated && savedIds.includes(property.id);
  const isCompared = hydrated && compareIds.includes(property.id);
  const totalAvailableBeds = property.roomTypes.reduce(
    (sum, r) => sum + r.availableBeds,
    0
  );
  const lowestMonthly = getLowestMonthlyCost(property);
  const minDeposit = property.roomTypes.length
    ? Math.min(...property.roomTypes.map((r) => r.securityDeposit))
    : 0;
  const avgRating =
    property.reviews.length > 0
      ? (
          property.reviews.reduce((s, r) => s + r.cleanliness, 0) /
          property.reviews.length
        ).toFixed(1)
      : null;
  const isGenuinelyVerified =
    property.verificationStatus === 'Verified' && !property.isDemo;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-[#F3F4F6] bg-white shadow-xs transition hover:border-[#E5E7EB] hover:shadow-md">
      <div className="relative h-48 w-full overflow-hidden bg-[#F3F4F6]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={property.photos[0]}
          alt={property.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#111214]/85 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur">
            {property.gender} • {property.type}
          </span>
          {isGenuinelyVerified && (
            <span className="flex items-center gap-1 rounded-full bg-[#F58220] px-2.5 py-0.5 text-xs font-medium text-white shadow-xs">
              <CheckCircle2 className="h-3 w-3" />
              {t.verifiedBadge}
            </span>
          )}
          {property.isDemo && (
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#6B7280]">
              Demo Sample
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleSaved(property.id)}
          aria-label="Save property"
          className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-[#202124] shadow-xs transition hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 ${
              isSaved ? 'fill-[#F58220] text-[#F58220]' : 'text-[#6B7280]'
            }`}
          />
        </button>

        {match?.distanceKm !== undefined && (
          <div className="absolute bottom-3 left-3 rounded-full bg-[#111214]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow backdrop-blur">
            {match.distanceKm} km from college
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-heading text-base font-bold text-[#202124]">
            {property.name}
          </h3>
          {avgRating && (
            <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-[#202124]">
              <Star className="h-3.5 w-3.5 fill-[#F58220] text-[#F58220]" />
              {avgRating}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-1 text-xs text-[#6B7280]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F58220]" />
          <span className="line-clamp-1">
            {property.locality}, {property.city} – {property.pincode}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {property.foodAvailable && (
            <span className="flex items-center gap-1 rounded-lg bg-[#F58220]/10 px-2 py-0.5 text-[11px] font-medium text-[#E66E0B]">
              <Utensils className="h-3 w-3" />
              Food
            </span>
          )}
          {property.facilities.slice(0, 3).map((fac) => (
            <span
              key={fac}
              className="rounded-lg border border-[#F3F4F6] bg-[#F9FAFB] px-2 py-0.5 text-[11px] text-[#6B7280]"
            >
              {fac}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between border-t border-[#F3F4F6] pt-3">
            <div>
              <div className="font-heading text-lg font-extrabold text-[#202124]">
                ₹{lowestMonthly.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-[#6B7280]">
                  {' '}
                  /month
                </span>
              </div>
              <div className="text-[11px] text-[#6B7280]">
                Deposit: ₹{minDeposit.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="text-right">
              <div
                className={`text-xs font-semibold ${
                  totalAvailableBeds > 0 ? 'text-[#202124]' : 'text-rose-600'
                }`}
              >
                {totalAvailableBeds > 0
                  ? `${totalAvailableBeds} ${t.bedsLeft}`
                  : t.noBedsLeft}
              </div>
              <div className="text-[10px] text-[#6B7280]">
                {property.roomTypes
                  .map((r) => r.sharing)
                  .slice(0, 2)
                  .join(', ')}
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Link
              href={`/property/${property.id}`}
              className="flex flex-1 items-center justify-center gap-1 rounded-full bg-[#F58220] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#E66E0B]"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => toggleCompare(property.id)}
              className={`flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-semibold transition ${
                isCompared
                  ? 'border-[#F58220] bg-[#F58220]/10 text-[#F58220]'
                  : 'border-[#E5E7EB] text-[#6B7280] hover:bg-[#F3F4F6]'
              }`}
            >
              <GitCompare className="h-3.5 w-3.5" />
              {isCompared ? 'Added' : t.compareNow}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
