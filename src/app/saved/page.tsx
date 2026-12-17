'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Bell, Heart, History, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { isPubliclyVisibleProperty } from '@/lib/intelligence';
import { PropertyCard } from '@/components/PropertyCard';
import { StudentAuthGuard } from '@/components/StudentAuthGuard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export default function SavedPage() {
  const {
    properties,
    savedIds,
    toggleSaved,
    recentlyViewedIds,
    savedSearches,
    removeSavedSearch,
  } = useApp();

  const [tab, setTab] = useState<'saved' | 'viewed'>('saved');

  const savedProperties = properties.filter((p) => savedIds.includes(p.id));
  const availableSaved = savedProperties.filter(isPubliclyVisibleProperty);
  const unavailableSaved = savedProperties.filter(
    (p) => !isPubliclyVisibleProperty(p)
  );
  const missingSavedIds = savedIds.filter(
    (id) => !properties.some((p) => p.id === id)
  );

  const recentProperties = recentlyViewedIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .filter(isPubliclyVisibleProperty);

  return (
    <StudentAuthGuard>
      <div className="space-y-6 pb-24 lg:pb-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
              <Heart className="h-6 w-6 fill-[#E87932] text-[#E87932]" />
              Saved &amp; Recently Viewed
            </h1>
            <p className="mt-1 text-sm text-[#777F79]">
              Shortlisted PGs and hostels plus places you recently inspected.
            </p>
          </div>

          <div className="flex rounded-full border border-[#E9EAE6] bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setTab('saved')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                tab === 'saved'
                  ? 'bg-[#174B3B] text-white'
                  : 'text-[#777F79] hover:text-[#242824]'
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
                  ? 'bg-[#174B3B] text-white'
                  : 'text-[#777F79] hover:text-[#242824]'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Viewed ({recentProperties.length})
            </button>
          </div>
        </div>

        {tab === 'saved' ? (
          savedProperties.length === 0 && missingSavedIds.length === 0 ? (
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
            <div className="space-y-6">
              {availableSaved.length > 0 && (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {availableSaved.map((p) => (
                    <PropertyCard key={p.id} property={p} />
                  ))}
                </div>
              )}

              {(unavailableSaved.length > 0 || missingSavedIds.length > 0) && (
                <div className="space-y-2 rounded-2xl border border-[#E9EAE6] bg-white p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#242824]">
                    <AlertCircle className="h-4 w-4 text-[#E87932]" />
                    Saved stays no longer publicly listed
                  </div>
                  {unavailableSaved.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#242824]">
                          {p.name}
                        </span>
                        <span className="ml-2 text-[#777F79]">
                          ({p.listingStatus || p.verificationStatus})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSaved(p.id)}
                        className="font-semibold text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  {missingSavedIds.map((id) => (
                    <div
                      key={id}
                      className="flex items-center justify-between rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-xs"
                    >
                      <span className="text-[#777F79]">
                        Removed property ({id})
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaved(id)}
                        className="font-semibold text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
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
          <section className="rounded-2xl border border-[#E9EAE6] bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#242824]">
              <Bell className="h-5 w-5 text-[#174B3B]" />
              Saved Search Alerts ({savedSearches.length})
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {savedSearches.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#242824]">{s.label}</div>
                    <Link
                      href={`/search?q=${encodeURIComponent(s.query)}`}
                      className="font-semibold text-[#E87932] hover:text-[#C65D24] hover:underline"
                    >
                      Run search →
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSavedSearch(s.id)}
                    aria-label="Remove search alert"
                    className="text-[#777F79] hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </StudentAuthGuard>
  );
}
