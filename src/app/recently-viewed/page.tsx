'use client';

import React from 'react';
import Link from 'next/link';
import { History } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { isPubliclyVisibleProperty } from '@/lib/intelligence';
import { PropertyCard } from '@/components/PropertyCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export default function RecentlyViewedPage() {
  const { properties, recentlyViewedIds } = useApp();
  const recentProperties = recentlyViewedIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .filter(isPubliclyVisibleProperty);

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#202124]">
            <History className="h-6 w-6 text-[#F58220]" />
            Recently Viewed Stays ({recentProperties.length})
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Pick up right where you left off.
          </p>
        </div>
        <Link href="/saved">
          <Button variant="outline" size="sm">
            View Saved Stays
          </Button>
        </Link>
      </div>

      {recentProperties.length === 0 ? (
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
    </div>
  );
}
