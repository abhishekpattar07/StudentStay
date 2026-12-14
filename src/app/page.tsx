'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  GraduationCap,
  History,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import {
  getLowestMonthlyCost,
  isPubliclyVisibleProperty,
} from '@/lib/intelligence';
import { PropertyCard } from '@/components/PropertyCard';
import { LocationSelector } from '@/components/LocationSelector';
import { Button } from '@/components/ui/Button';

export default function HomePage() {
  const router = useRouter();
  const { colleges, properties, recentlyViewedIds, addRecentSearch } = useApp();
  const { profile } = useAuth();

  const [location, setLocation] = useState<string>('All India');
  const [searchQuery, setSearchQuery] = useState('');
  const [stayType, setStayType] = useState('All');
  const [budgetMax, setBudgetMax] = useState('15000');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const visibleProperties = useMemo(
    () => properties.filter(isPubliclyVisibleProperty),
    [properties]
  );

  const citySummary = useMemo(() => {
    const map = new Map<string, { count: number; photo: string }>();
    visibleProperties.forEach((p) => {
      const existing = map.get(p.city);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(p.city, { count: 1, photo: p.photos[0] });
      }
    });
    return Array.from(map.entries()).map(([city, info]) => ({
      city,
      ...info,
    }));
  }, [visibleProperties]);

  const filteredProperties = useMemo(() => {
    return visibleProperties.filter((p) => {
      if (
        location !== 'All India' &&
        !`${p.city} ${p.locality} ${p.pincode}`
          .toLowerCase()
          .includes(location.toLowerCase())
      ) {
        return false;
      }
      if (activeCategory === 'PG' && p.type !== 'PG') return false;
      if (activeCategory === 'Hostel' && p.type !== 'Hostel') return false;
      if (activeCategory === 'Co-living' && p.type !== 'Co-living') return false;
      if (activeCategory === 'Boys' && p.gender !== 'Boys') return false;
      if (activeCategory === 'Girls' && p.gender !== 'Girls') return false;
      if (getLowestMonthlyCost(p) > Number(budgetMax)) return false;
      return true;
    });
  }, [visibleProperties, location, activeCategory, budgetMax]);

  const pgListings = filteredProperties.filter((p) => p.type === 'PG');
  const hostelListings = filteredProperties.filter((p) => p.type === 'Hostel');
  const verifiedListings = filteredProperties.filter(
    (p) => p.verificationStatus === 'Verified' && !p.isDemo
  );
  const recentProperties = recentlyViewedIds
    .map((id) => visibleProperties.find((p) => p.id === id))
    .filter(Boolean);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) addRecentSearch(searchQuery.trim());
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    else if (location !== 'All India') params.set('q', location);
    if (stayType !== 'All') params.set('type', stayType);
    if (budgetMax) params.set('budget', budgetMax);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Greeting & Dynamic Location Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-heading text-sm font-bold text-[#202124]">
            {profile?.name
              ? `Hello, ${profile.name.split(' ')[0]} 👋`
              : 'Welcome to StudentStay'}
          </p>
          <p className="text-xs text-[#727272]">
            Find your stay. Focus on your future.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LocationSelector
            selectedLocation={location}
            onChange={setLocation}
          />
          <Link
            href="/onboarding"
            className="rounded-full border border-[#EDE4DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#727272] hover:text-[#F58220]"
          >
            Tour
          </Link>
        </div>
      </div>

      {/* Hero Photo Banner (Matching Reference Image 1) */}
      <section className="relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-3xl border border-[#EDE4DA] bg-[#202124] text-white shadow-sm sm:min-h-[360px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1400&q=80"
          alt="Student accommodation building"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#202124]/90 via-[#202124]/55 to-transparent" />

        <div className="relative z-10 flex flex-col justify-end p-5 pt-10 sm:p-8 sm:pt-14">
          <div className="max-w-2xl">
            <h1 className="font-heading text-2xl font-extrabold leading-tight sm:text-4xl">
              Your next home is closer than you think.
            </h1>
            <p className="mt-1.5 text-xs text-white/90 sm:text-sm">
              Discover PGs and hostels near your college, coaching hub, or
              preferred Indian city.
            </p>
          </div>

          <form
            onSubmit={handleHeroSearch}
            className="mt-4 grid gap-2 rounded-2xl bg-white p-2.5 text-[#202124] shadow-lg md:grid-cols-12"
          >
            <div className="flex items-center gap-2 rounded-xl bg-[#FFF8F0] px-3 py-2 md:col-span-6">
              <Search className="h-4 w-4 shrink-0 text-[#F58220]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search city, locality, college, or PIN..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Category"
                value={stayType}
                onChange={(e) => setStayType(e.target.value)}
                className="w-full rounded-xl bg-[#FFF8F0] px-3 py-2 text-xs font-semibold outline-none"
              >
                <option value="All">PG / Hostel</option>
                <option value="PG">PG</option>
                <option value="Hostel">Hostel</option>
                <option value="Co-living">Co-living</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Budget"
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                className="w-full rounded-xl bg-[#FFF8F0] px-3 py-2 text-xs font-semibold outline-none"
              >
                <option value="7000">≤ ₹7,000</option>
                <option value="10000">≤ ₹10,000</option>
                <option value="15000">≤ ₹15,000</option>
                <option value="25000">≤ ₹25,000</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" fullWidth size="sm" className="h-full py-2">
                Search
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* Quick Categories & Budget Shortcuts */}
      <section className="flex flex-wrap items-center gap-2">
        {['All', 'PG', 'Hostel', 'Co-living', 'Boys', 'Girls'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              activeCategory === cat
                ? 'border-[#F58220] bg-[#F58220] text-white'
                : 'border-[#EDE4DA] bg-white text-[#202124] hover:bg-[#FCEBDD]'
            }`}
          >
            {cat === 'All' ? 'All Stays' : cat}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setBudgetMax('7000')}
          className="rounded-full border border-[#EDE4DA] bg-[#FCEBDD]/70 px-3.5 py-1.5 text-xs font-semibold text-[#E66E0B]"
        >
          Under ₹7,000
        </button>
      </section>

      {/* Soft Sage Owner Promo Banner (Reference Image 1) */}
      <section className="flex items-center justify-between gap-4 rounded-3xl border border-[#EDE4DA] bg-[#E5EFE7] p-5 sm:px-7">
        <div>
          <h2 className="font-heading text-base font-extrabold text-[#202124] sm:text-lg">
            List Your Property for Free!
          </h2>
          <p className="mt-0.5 text-xs text-[#727272] sm:text-sm">
            Reach students searching for PGs and hostels across India via our
            separate Owner Portal.
          </p>
        </div>
        <Link
          href="/owner/login"
          aria-label="Open Owner Portal"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F58220] text-white shadow-sm transition hover:bg-[#E66E0B]"
        >
          <ArrowRight className="h-5 w-5" />
        </Link>
      </section>

      {/* Popular Locations (Dynamic Counts Only) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl font-extrabold text-[#202124]">
              Popular Cities
            </h2>
            <p className="text-xs text-[#727272]">
              Select any Indian city dynamically from available listings
            </p>
          </div>
          <Link
            href="/search"
            className="text-xs font-semibold text-[#F58220] hover:underline"
          >
            See all →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {citySummary.map(({ city, count, photo }) => (
            <button
              key={city}
              type="button"
              onClick={() => setLocation(city)}
              className="group overflow-hidden rounded-2xl border border-[#EDE4DA] bg-white text-left shadow-sm transition hover:border-[#F58220]"
            >
              <div className="h-28 w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt={city}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <div className="flex items-center gap-1 font-heading text-sm font-bold text-[#202124]">
                  <MapPin className="h-3.5 w-3.5 text-[#F58220]" />
                  {city}
                </div>
                <div className="mt-0.5 text-xs text-[#727272]">
                  {count} {count === 1 ? 'stay' : 'stays'}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recommended / Explore PGs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-extrabold text-[#202124]">
            Explore PGs ({pgListings.length})
          </h2>
          <Link
            href="/search?type=PG"
            className="text-xs font-semibold text-[#F58220] hover:underline"
          >
            View all PGs →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pgListings.slice(0, 3).map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      </section>

      {/* Explore Hostels */}
      {hostelListings.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-extrabold text-[#202124]">
              Explore Hostels ({hostelListings.length})
            </h2>
            <Link
              href="/search?type=Hostel"
              className="text-xs font-semibold text-[#F58220] hover:underline"
            >
              View all Hostels →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hostelListings.slice(0, 3).map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </section>
      )}

      {/* Near Your College & Recently Viewed */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#EDE4DA] bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-[#202124]">
              <GraduationCap className="h-5 w-5 text-[#F58220]" />
              Nearby Colleges
            </h2>
            <Link
              href="/colleges"
              className="text-xs font-semibold text-[#F58220] hover:underline"
            >
              All Colleges →
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {colleges.slice(0, 4).map((col) => (
              <Link
                key={col.id}
                href={`/search?college=${col.id}`}
                className="flex items-center justify-between rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-3.5 transition hover:border-[#F58220]"
              >
                <div>
                  <div className="text-sm font-bold text-[#202124]">
                    {col.shortName}
                  </div>
                  <div className="text-xs text-[#727272]">
                    {col.locality}, {col.city}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#F58220]" />
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#EDE4DA] bg-white p-6">
          <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-[#202124]">
            <History className="h-5 w-5 text-[#F58220]" />
            Recently Viewed
          </h2>
          <div className="mt-4 space-y-2.5">
            {recentProperties.length === 0 ? (
              <p className="text-xs text-[#727272]">
                Properties you view will appear here.
              </p>
            ) : (
              recentProperties.map(
                (p) =>
                  p && (
                    <Link
                      key={p.id}
                      href={`/property/${p.id}`}
                      className="flex items-center justify-between rounded-2xl bg-[#FFF8F0] px-3.5 py-2.5 text-xs hover:bg-[#FCEBDD]/60"
                    >
                      <span className="font-semibold text-[#202124]">
                        {p.name}
                      </span>
                      <span className="text-[#727272]">{p.city}</span>
                    </Link>
                  )
              )
            )}
          </div>
          <div className="mt-4 border-t border-[#EDE4DA] pt-3 text-xs text-[#727272]">
            <ShieldCheck className="mr-1 inline h-4 w-4 text-[#205937]" />
            {verifiedListings.length} approved verified live listings
          </div>
        </div>
      </section>
    </div>
  );
}
