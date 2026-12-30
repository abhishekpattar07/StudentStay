'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  Clock,
  GraduationCap,
  History,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useHydrated } from '@/lib/useHydrated';
import {
  computeSmartStayMatch,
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
  const hydrated = useHydrated();

  const [location, setLocation] = useState<string>('All India');
  const [searchQuery, setSearchQuery] = useState('');
  const [stayType, setStayType] = useState('All');
  const [budgetMax, setBudgetMax] = useState('500000');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const visibleProperties = useMemo(
    () => properties.filter(isPubliclyVisibleProperty),
    [properties]
  );

  const citySummary = useMemo(() => {
    const map = new Map<string, { count: number; photo: string; state?: string }>();
    visibleProperties.forEach((p) => {
      const existing = map.get(p.city);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(p.city, {
          count: 1,
          photo: p.photos[0],
          state: p.state,
        });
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
        !`${p.city} ${p.state ?? ''} ${p.locality} ${p.pincode}`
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

  const recommendedListings = useMemo(() => {
    return filteredProperties
      .map((property) => ({
        property,
        match: computeSmartStayMatch(
          property,
          {
            budgetMax: Number(budgetMax),
            collegeId: '',
            maxDistanceKm: 10,
            gender: 'Any',
            sharing: 'Any',
            foodRequired: false,
            requiredFacilities: [],
          },
          colleges
        ),
      }))
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, 3);
  }, [filteredProperties, budgetMax, colleges]);

  const newlyListed = useMemo(
    () =>
      [...filteredProperties]
        .sort((a, b) => {
          const aLive = a.isDemo ? 0 : 1;
          const bLive = b.isDemo ? 0 : 1;
          if (aLive !== bLive) return bLive - aLive;
          return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
        })
        .slice(0, 6),
    [filteredProperties]
  );

  const verifiedListings = useMemo(
    () =>
      filteredProperties.filter(
        (p) => p.verificationStatus === 'Verified' && !p.isDemo
      ),
    [filteredProperties]
  );

  const pgListings = filteredProperties.filter((p) => p.type === 'PG');
  const hostelListings = filteredProperties.filter((p) => p.type === 'Hostel');

  const recentProperties = (hydrated ? recentlyViewedIds : [])
    .map((id) => visibleProperties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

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
    <div className="space-y-8 pb-24 lg:pb-12">
      {/* Greeting & Dynamic Location Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-heading text-sm font-bold text-[#242824]">
            {hydrated && profile?.name
              ? `Hello, ${profile.name.split(' ')[0]}`
              : 'Welcome to StudentStay'}
          </p>
          <p className="text-xs text-[#777F79]">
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
            className="rounded-full border border-[#E9EAE6] bg-white px-3 py-1.5 text-xs font-semibold text-[#777F79] shadow-xs transition hover:border-[#174B3B] hover:text-[#174B3B]"
          >
            Tour
          </Link>
        </div>
      </div>

      {/* Hero Photo Banner */}
      <section className="relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-3xl border border-[#174B3B] bg-[#10372C] text-white shadow-md sm:min-h-[300px] lg:min-h-[340px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1400&q=80"
          alt="Student accommodation building"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10372C]/95 via-[#10372C]/70 to-[#174B3B]/35" />

        <div className="relative z-10 flex flex-col justify-end p-5 pt-8 sm:p-7 sm:pt-10 lg:p-8 lg:pt-12">
          <div className="max-w-2xl">
            <h1 className="font-heading text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
              Your next home is closer than you think.
            </h1>
            <p className="mt-1.5 text-xs text-white/90 sm:text-sm">
              Discover PGs and hostels near your college, coaching hub, or
              preferred Indian city.
            </p>
          </div>

          <form
            onSubmit={handleHeroSearch}
            className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-white p-2 text-[#242824] shadow-lg lg:grid-cols-12"
          >
            <div className="col-span-2 flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 lg:col-span-6">
              <Search className="h-4 w-4 shrink-0 text-[#C65D24]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="City, state, locality, college, or PIN..."
                className="w-full bg-transparent text-sm text-[#242824] outline-none"
              />
            </div>

            <div className="col-span-1 lg:col-span-2">
              <select
                aria-label="Category"
                value={stayType}
                onChange={(e) => setStayType(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#242824] outline-none"
              >
                <option value="All">PG / Hostel</option>
                <option value="PG">PG</option>
                <option value="Hostel">Hostel</option>
                <option value="Co-living">Co-living</option>
              </select>
            </div>

            <div className="col-span-1 lg:col-span-2">
              <select
                aria-label="Budget"
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#242824] outline-none"
              >
                <option value="7000">≤ ₹7,000</option>
                <option value="10000">≤ ₹10,000</option>
                <option value="15000">≤ ₹15,000</option>
                <option value="25000">≤ ₹25,000</option>
                <option value="500000">All Budgets</option>
              </select>
            </div>

            <div className="col-span-2 lg:col-span-2">
              <Button
                type="submit"
                fullWidth
                size="sm"
                className="min-h-[42px] py-2"
              >
                Search
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* Category & Budget Shortcuts */}
      <section className="flex flex-wrap items-center gap-2">
        {['All', 'PG', 'Hostel', 'Co-living', 'Boys', 'Girls'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              activeCategory === cat
                ? 'border-[#174B3B] bg-[#174B3B] text-white'
                : 'border-[#E9EAE6] bg-white text-[#242824] hover:border-[#174B3B]'
            }`}
          >
            {cat === 'All' ? 'All Stays' : cat}
          </button>
        ))}

        <button
          type="button"
          onClick={() =>
            setBudgetMax((b) => (b === '7000' ? '500000' : '7000'))
          }
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            budgetMax === '7000'
              ? 'border-[#C65D24] bg-[#E87932]/14 text-[#964215]'
              : 'border-[#E9EAE6] bg-white text-[#242824] hover:border-[#C65D24]'
          }`}
        >
          Budget-Friendly ≤ ₹7,000
        </button>
      </section>

      {/* Popular Locations (Dynamic Counts Only) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl font-extrabold text-[#242824]">
              Popular Cities
            </h2>
            <p className="text-xs text-[#777F79]">
              Select any Indian city dynamically from available listings
            </p>
          </div>
          <Link
            href="/search"
            className="text-xs font-semibold text-[#E87932] hover:text-[#C65D24] hover:underline"
          >
            See all →
          </Link>
        </div>

        <div
          className={`grid gap-4 ${
            citySummary.length <= 2
              ? 'max-w-2xl grid-cols-2'
              : citySummary.length <= 3
              ? 'sm:grid-cols-3'
              : 'sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5'
          }`}
        >
          {citySummary.map(({ city, state, count, photo }) => (
            <button
              key={city}
              type="button"
              onClick={() => setLocation(city)}
              className={`group overflow-hidden rounded-2xl border bg-white text-left shadow-xs transition hover:border-[#174B3B] ${
                location === city ? 'border-[#174B3B] ring-1 ring-[#174B3B]/30' : 'border-[#E9EAE6]'
              }`}
            >
              <div className="h-28 w-full overflow-hidden bg-[#FAF7F0]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt={city}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <div className="flex items-center gap-1 font-heading text-sm font-bold text-[#242824]">
                  <MapPin className="h-3.5 w-3.5 text-[#E87932]" />
                  {city}
                </div>
                <div className="mt-0.5 text-xs text-[#777F79]">
                  {count} {count === 1 ? 'stay' : 'stays'}
                  {state ? ` • ${state}` : ''}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recommended Stays */}
      {recommendedListings.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold text-[#242824]">
              <Sparkles className="h-5 w-5 text-[#E87932]" />
              Recommended Stays
            </h2>
            <Link
              href="/search"
              className="text-xs font-semibold text-[#E87932] hover:text-[#C65D24] hover:underline"
            >
              Explore matches →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedListings.map(({ property, match }) => (
              <PropertyCard
                key={property.id}
                property={property}
                match={match}
              />
            ))}
          </div>
        </section>
      )}

      {/* Newly Listed Properties */}
      {newlyListed.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold text-[#242824]">
              <Clock className="h-5 w-5 text-[#174B3B]" />
              Newly Listed Stays
            </h2>
            <Link
              href="/search"
              className="text-xs font-semibold text-[#E87932] hover:text-[#C65D24] hover:underline"
            >
              View newest →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {newlyListed.map((p) => (
              <PropertyCard key={`new-${p.id}`} property={p} />
            ))}
          </div>
        </section>
      )}

      {/* Approved Verified Properties (honest live state) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold text-[#242824]">
            <ShieldCheck className="h-5 w-5 text-[#174B3B]" />
            Verified Properties ({verifiedListings.length})
          </h2>
          <Link
            href="/search"
            className="text-xs font-semibold text-[#E87932] hover:text-[#C65D24] hover:underline"
          >
            Browse all →
          </Link>
        </div>

        {verifiedListings.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {verifiedListings.slice(0, 3).map((p) => (
              <PropertyCard key={`ver-${p.id}`} property={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E9EAE6] bg-white p-5 text-xs text-[#777F79]">
            No approved non-demo properties published for this filter yet. Live
            verified listings added and approved via the Owner Portal appear
            here automatically with their verified badge.
          </div>
        )}
      </section>

      {/* Explore PGs & Hostels */}
      {pgListings.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-extrabold text-[#242824]">
              Explore PGs ({pgListings.length})
            </h2>
            <Link
              href="/search?type=PG"
              className="text-xs font-semibold text-[#E87932] hover:text-[#C65D24] hover:underline"
            >
              View all PGs →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pgListings.slice(0, 3).map((p) => (
              <PropertyCard key={`pg-${p.id}`} property={p} />
            ))}
          </div>
        </section>
      )}

      {hostelListings.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-extrabold text-[#242824]">
              Explore Hostels ({hostelListings.length})
            </h2>
            <Link
              href="/search?type=Hostel"
              className="text-xs font-semibold text-[#E87932] hover:text-[#C65D24] hover:underline"
            >
              View all Hostels →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hostelListings.slice(0, 3).map((p) => (
              <PropertyCard key={`hs-${p.id}`} property={p} />
            ))}
          </div>
        </section>
      )}

      {/* Nearby Educational Institutions & Recently Viewed */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#E9EAE6] bg-white p-6 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-[#242824]">
              <GraduationCap className="h-5 w-5 text-[#174B3B]" />
              Nearby Educational Institutions
            </h2>
            <Link
              href="/colleges"
              className="text-xs font-semibold text-[#E87932] hover:text-[#C65D24] hover:underline"
            >
              All Colleges →
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {colleges.slice(0, 4).map((col) => (
              <Link
                key={col.id}
                href={`/search?college=${col.id}`}
                className="flex items-center justify-between rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-3.5 transition hover:border-[#174B3B]"
              >
                <div>
                  <div className="text-sm font-bold text-[#242824]">
                    {col.shortName}
                  </div>
                  <div className="text-xs text-[#777F79]">
                    {col.locality}, {col.city}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#E87932]" />
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E9EAE6] bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-[#242824]">
            <History className="h-5 w-5 text-[#174B3B]" />
            Recently Viewed
          </h2>
          <div className="mt-4 space-y-2.5">
            {recentProperties.length === 0 ? (
              <p className="text-xs text-[#777F79]">
                Properties you inspect will automatically appear here.
              </p>
            ) : (
              recentProperties.slice(0, 4).map((p) => (
                <Link
                  key={p.id}
                  href={`/property/${p.id}`}
                  className="flex items-center justify-between rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-xs transition hover:border-[#174B3B]"
                >
                  <span className="truncate font-semibold text-[#242824]">
                    {p.name}
                  </span>
                  <span className="shrink-0 pl-2 text-[#777F79]">
                    {p.city}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* How StudentStay Works */}
      <section className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-extrabold text-[#242824]">
            How StudentStay Works
          </h2>
          <span className="text-xs font-semibold text-[#174B3B]">
            100% Free • Zero Student Commission
          </span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Search City or College',
              desc: 'Filter PGs and hostels by budget, room sharing, food availability, and college proximity.',
            },
            {
              step: '02',
              title: 'Compare Side by Side',
              desc: 'Inspect rent, deposits, rules, facilities, and real coordinates before shortlisting.',
            },
            {
              step: '03',
              title: 'Chat & Enquire Directly',
              desc: 'Message or request a visit directly with property owners inside live student chats.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4"
            >
              <span className="inline-flex rounded-full bg-[#174B3B] px-2.5 py-0.5 text-[11px] font-bold text-white">
                Step {item.step}
              </span>
              <h3 className="mt-2.5 font-heading text-sm font-bold text-[#242824]">
                {item.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#777F79]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Owner Portal Promo Banner (Forest Green Brand Spotlight) */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#174B3B] bg-[#10372C] p-6 text-white shadow-md sm:px-8">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E87932]/15 text-[#E87932]">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-base font-extrabold text-white sm:text-lg">
              List Your Property for Free
            </h2>
            <p className="mt-0.5 text-xs text-[#D4DDD8] sm:text-sm">
              PG or hostel owner? Connect directly with students across India
              through our dedicated Owner Partner Portal.
            </p>
          </div>
        </div>
        <Link href="/login?role=owner">
          <Button size="sm">
            Open Owner Portal
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>
    </div>
  );
}
