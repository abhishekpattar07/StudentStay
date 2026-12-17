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
    <div className="flex h-[460px] items-center justify-center rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] text-sm text-[#777F79]">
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

const POPULAR_SEARCHES = [
  'Vijayapura',
  'Bengaluru',
  'Karnataka',
  'Pune',
  'Delhi',
  'Hyderabad',
];

type SortMode = 'recommended' | 'price_asc' | 'price_desc' | 'distance' | 'newest';

interface FilterDraft {
  selectedCollegeId: string;
  stayType: PropertyType | 'All';
  budgetMin: number;
  budgetMax: number;
  gender: GenderType | 'Any';
  sharing: SharingType | 'Any';
  acFilter: 'Any' | 'AC' | 'Non-AC';
  foodRequired: boolean;
  verifiedOnly: boolean;
  maxDistanceKm: number;
  requiredFacilities: Facility[];
}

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

  const initialFilter: FilterDraft = {
    selectedCollegeId: searchParams.get('college') ?? '',
    stayType: (searchParams.get('type') as PropertyType | 'All') || 'All',
    budgetMin: 0,
    budgetMax: Number(searchParams.get('budget')) || 25000,
    gender: 'Any',
    sharing: 'Any',
    acFilter: 'Any',
    foodRequired: false,
    verifiedOnly: false,
    maxDistanceKm: 10,
    requiredFacilities: [],
  };

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [draft, setDraft] = useState<FilterDraft>(initialFilter);
  const [applied, setApplied] = useState<FilterDraft>(initialFilter);
  const [sortBy, setSortBy] = useState<SortMode>('recommended');
  const [viewMode, setViewMode] = useState<'list' | 'map' | 'split'>('list');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [alertSavedToast, setAlertSavedToast] = useState(false);

  const selectedCollege = useMemo(
    () => colleges.find((c) => c.id === applied.selectedCollegeId),
    [colleges, applied.selectedCollegeId]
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
      if (p.state && p.state.toLowerCase().includes(q)) pool.add(p.state);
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

  const toggleDraftFacility = (fac: Facility) => {
    setDraft((prev) => {
      const nextFacs = prev.requiredFacilities.includes(fac)
        ? prev.requiredFacilities.filter((f) => f !== fac)
        : [...prev.requiredFacilities, fac];
      const next = { ...prev, requiredFacilities: nextFacs };
      setApplied(next);
      return next;
    });
  };

  const updateFilter = (patch: Partial<FilterDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      setApplied(next);
      return next;
    });
  };

  const applyDraftFilters = () => {
    setApplied(draft);
    setMobileFiltersOpen(false);
  };

  const resetFilters = () => {
    const clean: FilterDraft = {
      selectedCollegeId: '',
      stayType: 'All',
      budgetMin: 0,
      budgetMax: 25000,
      gender: 'Any',
      sharing: 'Any',
      acFilter: 'Any',
      foodRequired: false,
      verifiedOnly: false,
      maxDistanceKm: 10,
      requiredFacilities: [],
    };
    setQuery('');
    setDraft(clean);
    setApplied(clean);
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const activeCol = colleges.find((c) => c.id === applied.selectedCollegeId);

    const matched = visibleProperties
      .filter((p) => {
        if (applied.stayType !== 'All' && p.type !== applied.stayType) {
          return false;
        }
        if (applied.gender !== 'Any' && p.gender !== applied.gender) {
          return false;
        }
        if (applied.foodRequired && !p.foodAvailable) return false;
        if (
          applied.verifiedOnly &&
          (p.verificationStatus !== 'Verified' || p.isDemo)
        ) {
          return false;
        }
        if (applied.acFilter === 'AC' && !p.facilities.includes('AC')) {
          return false;
        }
        if (applied.acFilter === 'Non-AC' && p.facilities.includes('AC')) {
          return false;
        }
        if (
          applied.sharing !== 'Any' &&
          !p.roomTypes.some((r) => r.sharing === applied.sharing)
        ) {
          return false;
        }
        const lowest = getLowestMonthlyCost(p);
        if (lowest < applied.budgetMin || lowest > applied.budgetMax) {
          return false;
        }
        if (
          applied.requiredFacilities.length > 0 &&
          !applied.requiredFacilities.every((f) => p.facilities.includes(f))
        ) {
          return false;
        }
        if (activeCol) {
          const dist = calculateDistanceKm(
            p.lat,
            p.lng,
            activeCol.lat,
            activeCol.lng
          );
          if (dist > applied.maxDistanceKm) return false;
        }
        if (q) {
          const hay =
            `${p.name} ${p.city} ${p.state ?? ''} ${p.locality} ${p.pincode} ${p.address}`.toLowerCase();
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
            budgetMax: applied.budgetMax,
            collegeId: applied.selectedCollegeId,
            maxDistanceKm: applied.maxDistanceKm,
            gender: applied.gender,
            sharing: applied.sharing,
            foodRequired: applied.foodRequired,
            requiredFacilities: applied.requiredFacilities,
          },
          colleges
        ),
      }));

    if (sortBy === 'price_asc') {
      matched.sort((a, b) => a.lowestCost - b.lowestCost);
    } else if (sortBy === 'price_desc') {
      matched.sort((a, b) => b.lowestCost - a.lowestCost);
    } else if (sortBy === 'distance' && activeCol) {
      matched.sort(
        (a, b) => (a.match.distanceKm ?? 999) - (b.match.distanceKm ?? 999)
      );
    } else if (sortBy === 'newest') {
      matched.sort((a, b) => b.idx - a.idx);
    } else {
      matched.sort((a, b) => b.match.score - a.match.score);
    }

    return matched;
  }, [visibleProperties, colleges, query, applied, sortBy]);

  const handleSaveAlert = () => {
    const label =
      query.trim() ||
      selectedCollege?.shortName ||
      `Budget ≤ ₹${applied.budgetMax}`;
    saveSearch(label, query);
    setAlertSavedToast(true);
    setTimeout(() => setAlertSavedToast(false), 3000);
  };

  const filterForm = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="font-heading text-sm font-bold text-[#242824]">
          Filters
        </span>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-[#E87932] hover:text-[#C65D24] hover:underline"
        >
          Clear Filters
        </button>
      </div>

      {/* Min / Max Monthly Budget */}
      <div>
        <label className="text-xs font-semibold text-[#242824]">
          Monthly Budget (₹)
        </label>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            step={500}
            placeholder="Min ₹"
            value={draft.budgetMin}
            onChange={(e) =>
              updateFilter({ budgetMin: Math.max(0, Number(e.target.value)) })
            }
            className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-1.5 text-xs text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
          />
          <input
            type="number"
            min={1000}
            step={500}
            placeholder="Max ₹"
            value={draft.budgetMax}
            onChange={(e) =>
              updateFilter({
                budgetMax: Math.max(1000, Number(e.target.value)),
              })
            }
            className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-1.5 text-xs text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
          />
        </div>
        <input
          type="range"
          min={3000}
          max={25000}
          step={500}
          value={draft.budgetMax}
          onChange={(e) => updateFilter({ budgetMax: Number(e.target.value) })}
          className="mt-2 w-full accent-[#174B3B]"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-[#242824]">
          College / Institution
        </label>
        <select
          value={draft.selectedCollegeId}
          onChange={(e) => updateFilter({ selectedCollegeId: e.target.value })}
          className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824] outline-none focus:border-[#174B3B]"
        >
          <option value="">All Colleges / Independent</option>
          {colleges.map((c) => (
            <option key={c.id} value={c.id}>
              {c.shortName} ({c.city})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-semibold text-[#242824]">
          Max Distance from Institution ({draft.maxDistanceKm} km)
        </label>
        <input
          type="range"
          min={1}
          max={15}
          step={1}
          disabled={!draft.selectedCollegeId}
          value={draft.maxDistanceKm}
          onChange={(e) =>
            updateFilter({ maxDistanceKm: Number(e.target.value) })
          }
          className="mt-2 w-full accent-[#174B3B] disabled:opacity-40"
        />
        {!draft.selectedCollegeId && (
          <p className="mt-1 text-[11px] text-[#777F79]">
            Select an educational institution above to filter by distance.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs font-semibold text-[#242824]">Type</label>
          <select
            value={draft.stayType}
            onChange={(e) =>
              updateFilter({ stayType: e.target.value as PropertyType | 'All' })
            }
            className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#242824] outline-none focus:border-[#174B3B]"
          >
            <option value="All">All</option>
            <option value="PG">PG</option>
            <option value="Hostel">Hostel</option>
            <option value="Co-living">Co-living</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#242824]">Gender</label>
          <select
            value={draft.gender}
            onChange={(e) =>
              updateFilter({ gender: e.target.value as GenderType | 'Any' })
            }
            className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#242824] outline-none focus:border-[#174B3B]"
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
          <label className="text-xs font-semibold text-[#242824]">Sharing</label>
          <select
            value={draft.sharing}
            onChange={(e) =>
              updateFilter({ sharing: e.target.value as SharingType | 'Any' })
            }
            className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#242824] outline-none focus:border-[#174B3B]"
          >
            <option value="Any">Any</option>
            <option value="Single">Single</option>
            <option value="Double">Double</option>
            <option value="Triple">Triple</option>
            <option value="Four-Sharing">Four-Sharing</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#242824]">
            AC / Non-AC
          </label>
          <select
            value={draft.acFilter}
            onChange={(e) =>
              updateFilter({
                acFilter: e.target.value as 'Any' | 'AC' | 'Non-AC',
              })
            }
            className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#242824] outline-none focus:border-[#174B3B]"
          >
            <option value="Any">Any</option>
            <option value="AC">AC</option>
            <option value="Non-AC">Non-AC</option>
          </select>
        </div>
      </div>

      <div className="space-y-2 border-t border-[#E9EAE6] pt-3">
        <label className="flex items-center gap-2 text-xs font-medium text-[#242824]">
          <input
            type="checkbox"
            checked={draft.foodRequired}
            onChange={(e) => updateFilter({ foodRequired: e.target.checked })}
            className="accent-[#174B3B]"
          />
          Food / Meals Available
        </label>
        <label className="flex items-center gap-2 text-xs font-medium text-[#242824]">
          <input
            type="checkbox"
            checked={draft.verifiedOnly}
            onChange={(e) => updateFilter({ verifiedOnly: e.target.checked })}
            className="accent-[#174B3B]"
          />
          Approved Verified Listings Only
        </label>
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold text-[#242824]">
          Amenities
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTER_FACILITIES.map((fac) => {
            const active = draft.requiredFacilities.includes(fac);
            return (
              <button
                key={fac}
                type="button"
                onClick={() => toggleDraftFacility(fac)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'border-[#174B3B] bg-[#174B3B] text-white'
                    : 'border-[#E9EAE6] bg-[#FAF7F0] text-[#777F79] hover:text-[#242824]'
                }`}
              >
                {fac}
              </button>
            );
          })}
        </div>
      </div>

      <Button type="button" size="sm" fullWidth onClick={applyDraftFilters}>
        Apply Filters ({results.length})
      </Button>
    </div>
  );

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      {/* Search Bar + Suggestions + History + Popular Searches */}
      <div className="rounded-2xl border border-[#E9EAE6] bg-white p-4 shadow-xs sm:p-5">
        <div className="relative flex flex-wrap items-center gap-2">
          <div className="relative flex flex-1 items-center gap-2 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 focus-within:border-[#174B3B] focus-within:bg-white">
            <Search className="h-4 w-4 text-[#E87932]" />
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
              className="w-full bg-transparent text-sm text-[#242824] outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="text-[#777F79] hover:text-[#242824]"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 top-full z-30 mt-2 w-full rounded-2xl border border-[#E9EAE6] bg-white p-2 shadow-xl">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onMouseDown={() => {
                      setQuery(item);
                      addRecentSearch(item);
                      setShowSuggestions(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#242824] hover:bg-[#FAF7F0]"
                  >
                    <Search className="h-3.5 w-3.5 text-[#E87932]" />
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
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#174B3B]">
            <CheckCircle2 className="h-4 w-4" />
            Search alert saved!
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-[11px] font-semibold text-[#777F79]">
            <Flame className="h-3 w-3 text-[#E87932]" /> Popular:
          </span>
          {POPULAR_SEARCHES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setQuery(item);
                addRecentSearch(item);
              }}
              className="rounded-full border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#242824] hover:border-[#174B3B] hover:text-[#174B3B]"
            >
              {item}
            </button>
          ))}

          {recentSearches.length > 0 && (
            <>
              <span className="ml-2 flex items-center gap-1 text-[11px] font-semibold text-[#777F79]">
                <History className="h-3 w-3" /> Recent:
              </span>
              {recentSearches.slice(0, 3).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setQuery(item)}
                  className="rounded-full border border-[#E9EAE6] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#777F79] hover:border-[#174B3B] hover:text-[#242824]"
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
        <aside className="hidden h-fit rounded-2xl border border-[#E9EAE6] bg-white p-5 shadow-xs lg:col-span-3 lg:block">
          {filterForm}
        </aside>

        <div className="min-w-0 space-y-4 lg:col-span-9">
          {/* Sort & View Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9EAE6] bg-white px-4 py-3 shadow-xs">
            <div className="text-sm font-bold text-[#242824]">
              {results.length} {results.length === 1 ? 'Stay' : 'Stays'} Found
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Sort results"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="rounded-full border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#242824] outline-none focus:border-[#174B3B]"
              >
                <option value="recommended">Relevance</option>
                <option value="price_asc">Lowest Price</option>
                <option value="price_desc">Highest Price</option>
                <option value="newest">Newest</option>
                {selectedCollege && (
                  <option value="distance">Nearest to College</option>
                )}
              </select>

              <div className="flex items-center gap-1 rounded-full border border-[#E9EAE6] bg-[#FAF7F0] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    viewMode === 'list'
                      ? 'bg-[#174B3B] text-white'
                      : 'text-[#777F79] hover:text-[#242824]'
                  }`}
                >
                  <List className="h-3.5 w-3.5" /> List
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    viewMode === 'map'
                      ? 'bg-[#174B3B] text-white'
                      : 'text-[#777F79] hover:text-[#242824]'
                  }`}
                >
                  <MapIcon className="h-3.5 w-3.5" /> Map
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('split')}
                  className={`hidden items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition md:flex ${
                    viewMode === 'split'
                      ? 'bg-[#174B3B] text-white'
                      : 'text-[#777F79] hover:text-[#242824]'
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
              <span className="font-heading text-base font-bold text-[#242824]">
                Filter Stays
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="text-[#777F79] hover:text-[#242824]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterForm}
            <div className="mt-4">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={resetFilters}
              >
                Clear All Filters
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
