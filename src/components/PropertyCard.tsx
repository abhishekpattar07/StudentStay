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
  const reviews = Array.isArray(property.reviews) ? property.reviews : [];
  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((s, r) => s + r.cleanliness, 0) / reviews.length
        ).toFixed(1)
      : null;
  const isGenuinelyVerified =
    property.verificationStatus === 'Verified' && !property.isDemo;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E9EAE6] bg-white transition duration-200 ease-out hover:border-[#174B3B]/45 hover:-translate-y-0.5">
      <div className="relative h-36 w-full overflow-hidden bg-[#FAF7F0]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={property.photos[0]}
          alt={`${property.name} in ${property.locality}, ${property.city}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#10372C]/90 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur">
            {property.gender} • {property.type}
          </span>
          {isGenuinelyVerified && (
            <span className="flex items-center gap-1 rounded-full bg-[#174B3B] px-2.5 py-0.5 text-xs font-medium text-white shadow-xs">
              <CheckCircle2 className="h-3 w-3" />
              {t.verifiedBadge}
            </span>
          )}
          {property.isDemo && (
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#777F79]">
              Demo Sample
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleSaved(property.id)}
          aria-label={isSaved ? `Remove ${property.name} from saved` : `Save ${property.name}`}
          aria-pressed={isSaved}
          className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-[#242824] transition duration-150 hover:bg-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3B]"
        >
          <Heart
            className={`h-4 w-4 ${
              isSaved ? 'fill-[#E87932] text-[#E87932]' : 'text-[#5B635D]'
            }`}
          />
        </button>

        {match?.distanceKm !== undefined && (
          <div className="absolute bottom-3 left-3 rounded-full bg-[#10372C]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow backdrop-blur">
            {match.distanceKm} km from college
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-heading text-[15px] font-bold text-[#242824]">
            {property.name}
          </h3>
          {avgRating && (
            <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-[#242824]">
              <Star className="h-3.5 w-3.5 fill-[#E87932] text-[#E87932]" />
              {avgRating}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-1 text-xs text-[#5B635D]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C65D24]" />
          <span className="line-clamp-1">
            {property.locality}, {property.city} – {property.pincode}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-1">
          {property.foodAvailable && (
            <span className="flex items-center gap-1 rounded-lg bg-[#174B3B]/10 px-2 py-0.5 text-[11px] font-medium text-[#10372C]">
              <Utensils className="h-3 w-3" />
              Food
            </span>
          )}
          {property.facilities.slice(0, 3).map((fac) => (
            <span
              key={fac}
              className="rounded-lg border border-[#E9EAE6] bg-[#FAF7F0] px-2 py-0.5 text-[11px] text-[#5B635D]"
            >
              {fac}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline justify-between border-t border-[#E9EAE6] pt-2.5">
            <div>
              <div className="font-heading text-base font-extrabold tabular-nums text-[#242824]">
                ₹{lowestMonthly.toLocaleString('en-IN')}
                <span className="text-[11px] font-normal text-[#5B635D]">
                  {' '}
                  /month
                </span>
              </div>
              <div className="text-[11px] tabular-nums text-[#5B635D]">
                Deposit: ₹{minDeposit.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="text-right">
              <div
                className={`text-xs font-semibold tabular-nums ${
                  totalAvailableBeds > 0 ? 'text-[#174B3B]' : 'text-rose-700'
                }`}
              >
                {totalAvailableBeds > 0
                  ? `${totalAvailableBeds} ${t.bedsLeft}`
                  : t.noBedsLeft}
              </div>
              <div className="text-[11px] text-[#5B635D]">
                {property.roomTypes
                  .map((r) => r.sharing)
                  .slice(0, 2)
                  .join(', ')}
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <Link
              href={`/property/${property.id}`}
              className="flex flex-1 items-center justify-center gap-1 rounded-full bg-[#C65D24] px-3 py-1.5 text-xs font-semibold text-white transition duration-150 ease-out hover:bg-[#AE4F1B] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C65D24] focus-visible:ring-offset-2"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => toggleCompare(property.id)}
              aria-pressed={isCompared}
              className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3B] focus-visible:ring-offset-2 ${
                isCompared
                  ? 'border-[#174B3B] bg-[#174B3B]/10 text-[#10372C]'
                  : 'border-[#E9EAE6] text-[#5B635D] hover:border-[#174B3B]/45 hover:bg-[#FAF7F0] hover:text-[#242824]'
              }`}
            >
              <GitCompare className="h-3.5 w-3.5" />
              {isCompared ? 'Added' : t.compareNow}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
