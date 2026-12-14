'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bell, Heart, History, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { PropertyCard } from '@/components/PropertyCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export default function SavedPage() {
  const {
    properties,
    savedIds,
    recentlyViewedIds,
    savedSearches,
    removeSavedSearch,
  } = useApp();

  const [tab, setTab] = useState<'saved' | 'viewed'>('saved');

  const savedProperties = properties.filter((p) => savedIds.includes(p.id));
  const recentProperties = recentlyViewedIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#202124]">
            <Heart className="h-6 w-6 fill-[#F58220] text-[#F58220]" />
            Saved &amp; Recently Viewed
          </h1>
          <p className="mt-1 text-sm text-[#727272]">
            Shortlisted PGs and hostels plus places you recently inspected.
          </p>
        </div>

        {/* Saved (N) | Viewed (N) Tab Switcher matching Reference Image 2 */}
        <div className="flex rounded-full border border-[#EDE4DA] bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'saved'
                ? 'bg-[#F58220] text-white'
                : 'text-[#727272] hover:text-[#202124]'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            Saved ({savedProperties.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('viewed')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'viewed'
                ? 'bg-[#F58220] text-white'
                : 'text-[#727272] hover:text-[#202124]'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Viewed ({recentProperties.length})
          </button>
        </div>
      </div>

      {tab === 'saved' ? (
        savedProperties.length === 0 ? (
          <EmptyState
            title="No saved properties yet"
            description="Tap the heart icon on any PG or hostel to save it here for quick comparison."
            action={
              <Link href="/search">
                <Button>Explore Stays</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedProperties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )
      ) : recentProperties.length === 0 ? (
        <EmptyState
          title="No recently viewed stays"
          description="Properties you inspect will automatically appear here."
          action={
            <Link href="/search">
              <Button>Find Stays</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recentProperties.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}

      {savedSearches.length > 0 && (
        <section className="rounded-3xl border border-[#EDE4DA] bg-white p-6">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#202124]">
            <Bell className="h-5 w-5 text-[#F58220]" />
            Saved Search Alerts ({savedSearches.length})
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {savedSearches.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] px-4 py-3 text-xs"
              >
                <div>
                  <div className="font-bold text-[#202124]">{s.label}</div>
                  <Link
                    href={`/search?q=${encodeURIComponent(s.query)}`}
                    className="font-semibold text-[#F58220] hover:underline"
                  >
                    Run search →
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => removeSavedSearch(s.id)}
                  aria-label="Remove search alert"
                  className="text-[#727272] hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
