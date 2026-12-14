'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  BellPlus,
  CheckCircle2,
  Columns2,
  Flame,
  History,
  List,
  Map as MapIcon,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  calculateDistanceKm,
  computeSmartStayMatch,
  getLowestMonthlyCost,
  isPubliclyVisibleProperty,
} from '@/lib/intelligence';
import { PropertyCard } from '@/components/PropertyCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';
import {
  Facility,
  GenderType,
  PropertyType,
  SharingType,
} from '@/types/studentstay';

const PropertyMap = dynamic(() => import('@/components/PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] items-center justify-center rounded-3xl border border-[#EDE4DA] bg-white text-sm text-[#727272]">
      Loading interactive map...
    </div>
  ),
});

const FILTER_FACILITIES: Facility[] = [
  'Wi-Fi',
  'Laundry',
  'Parking',
  'CCTV',
  'Power Backup',
  'Study Room',
];

const POPULAR_SEARCHES = ['Vijayapura', 'Bengaluru', 'Pune', 'Delhi', 'Hyderabad'];

type SortMode = 'recommended' | 'price_asc' | 'price_desc' | 'distance' | 'newest';

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    colleges,
    properties,
    recentSearches,
    addRecentSearch,
    saveSearch,
  } = useApp();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [selectedCollegeId, setSelectedCollegeId] = useState(
    searchParams.get('college') ?? ''
  );
  const [stayType, setStayType] = useState<PropertyType | 'All'>(
    (searchParams.get('type') as PropertyType | 'All') || 'All'
  );
  const [budgetMin, setBudgetMin] = useState(0);
  const [budgetMax, setBudgetMax] = useState(
    Number(searchParams.get('budget')) || 25000
  );
  const [gender, setGender] = useState<GenderType | 'Any'>('Any');
  const [sharing, setSharing] = useState<SharingType | 'Any'>('Any');
  const [acFilter, setAcFilter] = useState<'Any' | 'AC' | 'Non-AC'>('Any');
  const [foodRequired, setFoodRequired] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [maxDistanceKm, setMaxDistanceKm] = useState(10);
  const [requiredFacilities, setRequiredFacilities] = useState<Facility[]>([]);
  const [sortBy, setSortBy] = useState<SortMode>('recommended');
  const [viewMode, setViewMode] = useState<'list' | 'map' | 'split'>('list');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [alertSavedToast, setAlertSavedToast] = useState(false);

  const selectedCollege = useMemo(
    () => colleges.find((c) => c.id === selectedCollegeId),
    [colleges, selectedCollegeId]
  );

  const visibleProperties = useMemo(
    () => properties.filter(isPubliclyVisibleProperty),
    [properties]
  );

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const pool = new Set<string>();
    visibleProperties.forEach((p) => {
      if (p.city.toLowerCase().includes(q)) pool.add(p.city);
      if (p.locality.toLowerCase().includes(q)) pool.add(p.locality);
      if (p.pincode.includes(q)) pool.add(p.pincode);
    });
    colleges.forEach((c) => {
      if (
        c.name.toLowerCase().includes(q) ||
        c.shortName.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q)
      ) {
        pool.add(c.shortName);
      }
    });
    return Array.from(pool).slice(0, 6);
  }, [query, visibleProperties, colleges]);

  const toggleFacility = (fac: Facility) => {
    setRequiredFacilities((prev) =>
      prev.includes(fac) ? prev.filter((f) => f !== fac) : [...prev, fac]
    );
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedCollegeId('');
    setStayType('All');
    setBudgetMin(0);
    setBudgetMax(25000);
    setGender('Any');
    setSharing('Any');
    setAcFilter('Any');
    setFoodRequired(false);
    setVerifiedOnly(false);
    setMaxDistanceKm(10);
    setRequiredFacilities([]);
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched = visibleProperties
      .filter((p) => {
        if (stayType !== 'All' && p.type !== stayType) return false;
        if (gender !== 'Any' && p.gender !== gender) return false;
        if (foodRequired && !p.foodAvailable) return false;
        if (verifiedOnly && (p.verificationStatus !== 'Verified' || p.isDemo)) {
          return false;
        }
        if (acFilter === 'AC' && !p.facilities.includes('AC')) return false;
        if (acFilter === 'Non-AC' && p.facilities.includes('AC')) return false;
        if (
          sharing !== 'Any' &&
          !p.roomTypes.some((r) => r.sharing === sharing)
        ) {
          return false;
        }
        const lowest = getLowestMonthlyCost(p);
        if (lowest < budgetMin || lowest > budgetMax) return false;
        if (
          requiredFacilities.length > 0 &&
          !requiredFacilities.every((f) => p.facilities.includes(f))
        ) {
          return false;
        }
        if (selectedCollege) {
          const dist = calculateDistanceKm(
            p.lat,
            p.lng,
            selectedCollege.lat,
            selectedCollege.lng
          );
          if (dist > maxDistanceKm) return false;
        }
        if (q) {
          const hay =
            `${p.name} ${p.city} ${p.locality} ${p.pincode} ${p.address}`.toLowerCase();
          const collegeMatches = colleges.some(
            (c) =>
              (p.nearbyCollegeIds.includes(c.id) ||
                c.city.toLowerCase() === p.city.toLowerCase()) &&
              `${c.name} ${c.shortName} ${c.state}`.toLowerCase().includes(q)
          );
          if (!hay.includes(q) && !collegeMatches) return false;
        }
        return true;
      })
      .map((property, idx) => ({
        property,
        idx,
        lowestCost: getLowestMonthlyCost(property),
        match: computeSmartStayMatch(
          property,
          {
            budgetMax,
            collegeId: selectedCollegeId,
            maxDistanceKm,
            gender,
            sharing,
            foodRequired,
            requiredFacilities,
          },
          colleges
        ),
      }));

    if (sortBy === 'price_asc') {
      matched.sort((a, b) => a.lowestCost - b.lowestCost);
    } else if (sortBy === 'price_desc') {
      matched.sort((a, b) => b.lowestCost - a.lowestCost);
    } else if (sortBy === 'distance' && selectedCollege) {
      matched.sort(
        (a, b) => (a.match.distanceKm ?? 999) - (b.match.distanceKm ?? 999)
      );
    } else if (sortBy === 'newest') {
      matched.sort((a, b) => b.idx - a.idx);
    } else {
      matched.sort((a, b) => b.match.score - a.match.score);
    }

    return matched;
  }, [
    visibleProperties,
    colleges,
    query,
    stayType,
    gender,
    acFilter,
    foodRequired,
    verifiedOnly,
    sharing,
    budgetMin,
    budgetMax,
    requiredFacilities,
    selectedCollege,
    selectedCollegeId,
    maxDistanceKm,
    sortBy,
  ]);

  const handleSaveAlert = () => {
    const label =
      query.trim() || selectedCollege?.shortName || `Budget ≤ ₹${budgetMax}`;
    saveSearch(label, query);
    setAlertSavedToast(true);
    setTimeout(() => setAlertSavedToast(false), 3000);
  };

  const filterForm = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="font-heading text-sm font-bold text-[#202124]">
          Filters
        </span>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-[#F58220] hover:underline"
        >
          Clear Filters
        </button>
      </div>

      {/* Min / Max Monthly Budget */}
      <div>
        <label className="text-xs font-semibold text-[#202124]">
          Monthly Budget (₹)
        </label>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            step={500}
            placeholder="Min ₹"
            value={budgetMin}
            onChange={(e) => setBudgetMin(Math.max(0, Number(e.target.value)))}
            className="rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-2.5 py-1.5 text-xs outline-none"
          />
          <input
            type="number"
            min={1000}
            step={500}
            placeholder="Max ₹"
            value={budgetMax}
            onChange={(e) => setBudgetMax(Math.max(1000, Number(e.target.value)))}
            className="rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-2.5 py-1.5 text-xs outline-none"
          />
        </div>
        <input
          type="range"
          min={3000}
          max={25000}
          step={500}
          value={budgetMax}
          onChange={(e) => setBudgetMax(Number(e.target.value))}
          className="mt-2 w-full accent-[#F58220]"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-[#202124]">
          College / Institution
        </label>
        <select
          value={selectedCollegeId}
          onChange={(e) => setSelectedCollegeId(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-3 py-2 text-xs outline-none"
        >
          <option value="">All Colleges / Independent</option>
          {colleges.map((c) => (
            <option key={c.id} value={c.id}>
              {c.shortName} ({c.city})
            </option>
          ))}
        </select>
      </div>

      {selectedCollege && (
        <div>
          <label className="text-xs font-semibold text-[#202124]">
            Distance from {selectedCollege.shortName}: {maxDistanceKm} km
          </label>
          <input
            type="range"
            min={1}
            max={15}
            step={1}
            value={maxDistanceKm}
            onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
            className="mt-2 w-full accent-[#F58220]"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs font-semibold text-[#202124]">Type</label>
          <select
            value={stayType}
            onChange={(e) =>
              setStayType(e.target.value as PropertyType | 'All')
            }
            className="mt-1 w-full rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-2.5 py-2 text-xs"
          >
            <option value="All">All</option>
            <option value="PG">PG</option>
            <option value="Hostel">Hostel</option>
            <option value="Co-living">Co-living</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#202124]">Gender</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as GenderType | 'Any')}
            className="mt-1 w-full rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-2.5 py-2 text-xs"
          >
            <option value="Any">Any</option>
            <option value="Boys">Boys</option>
            <option value="Girls">Girls</option>
            <option value="Co-living">Co-living</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs font-semibold text-[#202124]">Sharing</label>
          <select
            value={sharing}
            onChange={(e) => setSharing(e.target.value as SharingType | 'Any')}
            className="mt-1 w-full rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-2.5 py-2 text-xs"
          >
            <option value="Any">Any</option>
            <option value="Single">Single</option>
            <option value="Double">Double</option>
            <option value="Triple">Triple</option>
            <option value="Four-Sharing">Four-Sharing</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#202124]">AC / Non-AC</label>
          <select
            value={acFilter}
            onChange={(e) =>
              setAcFilter(e.target.value as 'Any' | 'AC' | 'Non-AC')
            }
            className="mt-1 w-full rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-2.5 py-2 text-xs"
          >
            <option value="Any">Any</option>
            <option value="AC">AC</option>
            <option value="Non-AC">Non-AC</option>
          </select>
        </div>
      </div>

      <div className="space-y-2 border-t border-[#EDE4DA] pt-3">
        <label className="flex items-center gap-2 text-xs font-medium text-[#202124]">
          <input
            type="checkbox"
            checked={foodRequired}
            onChange={(e) => setFoodRequired(e.target.checked)}
            className="accent-[#F58220]"
          />
          Food / Meals Available
        </label>
        <label className="flex items-center gap-2 text-xs font-medium text-[#202124]">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="accent-[#F58220]"
          />
          Approved Verified Listings Only
        </label>
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold text-[#202124]">
          Amenities
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTER_FACILITIES.map((fac) => {
            const active = requiredFacilities.includes(fac);
            return (
              <button
                key={fac}
                type="button"
                onClick={() => toggleFacility(fac)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'border-[#F58220] bg-[#F58220] text-white'
                    : 'border-[#EDE4DA] bg-[#FFF8F0] text-[#727272]'
                }`}
              >
                {fac}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Search Bar + Suggestions + History + Popular Searches */}
      <div className="rounded-3xl border border-[#EDE4DA] bg-white p-4 shadow-sm sm:p-5">
        <div className="relative flex flex-wrap items-center gap-2">
          <div className="relative flex flex-1 items-center gap-2 rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] px-3.5 py-2.5">
            <Search className="h-4 w-4 text-[#F58220]" />
            <input
              type="text"
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  addRecentSearch(query);
                  setShowSuggestions(false);
                }
              }}
              placeholder="Search city, state, locality, landmark, college, or PIN..."
              className="w-full bg-transparent text-sm outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="text-[#727272] hover:text-[#202124]"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 top-full z-30 mt-2 w-full rounded-2xl border border-[#EDE4DA] bg-white p-2 shadow-xl">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onMouseDown={() => {
                      setQuery(item);
                      addRecentSearch(item);
                      setShowSuggestions(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#202124] hover:bg-[#FCEBDD]/60"
                  >
                    <Search className="h-3.5 w-3.5 text-[#F58220]" />
                    <span>{item}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>

          <Button type="button" variant="secondary" onClick={handleSaveAlert}>
            <BellPlus className="h-4 w-4" />
            Save Search
          </Button>
        </div>

        {alertSavedToast && (
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#205937]">
            <CheckCircle2 className="h-4 w-4" />
            Search alert saved!
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-[11px] font-semibold text-[#727272]">
            <Flame className="h-3 w-3 text-[#F58220]" /> Popular:
          </span>
          {POPULAR_SEARCHES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setQuery(item)}
              className="rounded-full border border-[#EDE4DA] bg-[#FCEBDD]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#E66E0B]"
            >
              {item}
            </button>
          ))}

          {recentSearches.length > 0 && (
            <>
              <span className="ml-2 flex items-center gap-1 text-[11px] font-semibold text-[#727272]">
                <History className="h-3 w-3" /> Recent:
              </span>
              {recentSearches.slice(0, 3).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setQuery(item)}
                  className="rounded-full border border-[#EDE4DA] bg-[#FFF8F0] px-2.5 py-0.5 text-[11px] font-medium text-[#202124] hover:border-[#F58220]"
                >
                  {item}
                </button>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="hidden h-fit rounded-3xl border border-[#EDE4DA] bg-white p-5 shadow-sm lg:col-span-3 lg:block">
          {filterForm}
        </aside>

        <div className="space-y-4 lg:col-span-9">
          {/* Sort & View Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE4DA] bg-white px-4 py-3">
            <div className="text-sm font-bold text-[#202124]">
              {results.length} {results.length === 1 ? 'Stay' : 'Stays'} Found
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Sort results"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="rounded-full border border-[#EDE4DA] bg-[#FFF8F0] px-3 py-1.5 text-xs font-semibold text-[#202124]"
              >
                <option value="recommended">Relevance</option>
                <option value="price_asc">Lowest Price</option>
                <option value="price_desc">Highest Price</option>
                <option value="newest">Newest</option>
                {selectedCollege && (
                  <option value="distance">Nearest to College</option>
                )}
              </select>

              <div className="flex items-center gap-1 rounded-full border border-[#EDE4DA] bg-[#FFF8F0] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                    viewMode === 'list'
                      ? 'bg-[#F58220] text-white'
                      : 'text-[#727272]'
                  }`}
                >
                  <List className="h-3.5 w-3.5" /> List
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                    viewMode === 'map'
                      ? 'bg-[#F58220] text-white'
                      : 'text-[#727272]'
                  }`}
                >
                  <MapIcon className="h-3.5 w-3.5" /> Map
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('split')}
                  className={`hidden items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold md:flex ${
                    viewMode === 'split'
                      ? 'bg-[#F58220] text-white'
                      : 'text-[#727272]'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" /> Split
                </button>
              </div>
            </div>
          </div>

          {results.length === 0 ? (
            <EmptyState
              title="No matching PGs or hostels found"
              description="Try expanding your monthly budget, clearing a facility filter, or searching another locality."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Clear Filters
                </Button>
              }
            />
          ) : viewMode === 'map' ? (
            <PropertyMap
              properties={results.map((r) => r.property)}
              selectedCollege={selectedCollege}
              onSelectProperty={(id) => router.push(`/property/${id}`)}
            />
          ) : viewMode === 'split' ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-4">
                {results.map(({ property, match }) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    match={match}
                  />
                ))}
              </div>
              <div className="sticky top-24 h-[520px]">
                <PropertyMap
                  properties={results.map((r) => r.property)}
                  selectedCollege={selectedCollege}
                  onSelectProperty={(id) => router.push(`/property/${id}`)}
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map(({ property, match }) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  match={match}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer (with Clear & Apply) */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40 lg:hidden">
          <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-heading text-base font-bold">
                Filter Stays
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterForm}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Button type="button" variant="outline" onClick={resetFilters}>
                Clear
              </Button>
              <Button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
              >
                Apply ({results.length})
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
