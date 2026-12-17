'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, GraduationCap, MapPin, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  calculateDistanceKm,
  isPubliclyVisibleProperty,
} from '@/lib/intelligence';

export default function NearbyCollegesPage() {
  const { colleges, properties } = useApp();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return colleges
      .filter((c) =>
        !q
          ? true
          : `${c.name} ${c.shortName} ${c.city} ${c.state} ${c.locality} ${c.pincode}`
              .toLowerCase()
              .includes(q)
      )
      .map((college) => {
        const nearbyCount = properties.filter(
          (p) =>
            isPubliclyVisibleProperty(p) &&
            calculateDistanceKm(p.lat, p.lng, college.lat, college.lng) <= 5
        ).length;
        return { college, nearbyCount };
      });
  }, [colleges, properties, query]);

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      <div>
        <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
          <GraduationCap className="h-6 w-6 text-[#174B3B]" />
          Discover Stays Near Your College
        </h1>
        <p className="mt-1 text-sm text-[#777F79]">
          Pick an educational institution to find PGs and hostels within
          walking or short commute distance.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-[#E9EAE6] bg-white px-4 py-3 shadow-xs focus-within:border-[#174B3B]">
        <Search className="h-4 w-4 text-[#E87932]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search college name, city, or state..."
          className="w-full bg-transparent text-sm text-[#242824] outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(({ college, nearbyCount }) => (
          <div
            key={college.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E9EAE6] bg-white p-5 shadow-xs transition hover:border-[#174B3B]"
          >
            <div>
              <span className="inline-block rounded-full border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#174B3B]">
                {college.city}, {college.state}
              </span>
              <h2 className="mt-3 font-heading text-base font-bold text-[#242824]">
                {college.name}
              </h2>
              <div className="mt-1 flex items-center gap-1 text-xs text-[#777F79]">
                <MapPin className="h-3.5 w-3.5 text-[#E87932]" />
                <span>
                  {college.locality} – {college.pincode}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#E9EAE6] pt-3">
              <span className="text-xs font-semibold text-[#242824]">
                {nearbyCount} {nearbyCount === 1 ? 'stay' : 'stays'} within 5 km
              </span>
              <Link
                href={`/search?college=${college.id}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#E87932] hover:text-[#C65D24] hover:underline"
              >
                Explore <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
