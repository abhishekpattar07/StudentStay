'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Archive,
  Building2,
  Copy,
  Edit3,
  Eye,
  PauseCircle,
  PlayCircle,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { getScopedOwnerProperties } from '@/lib/intelligence';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState, LoadingSkeleton } from '@/components/ui/States';
import { ListingStatus } from '@/types/studentstay';

type TabFilter = 'All' | ListingStatus;

export default function OwnerPropertiesPage() {
  const {
    properties,
    propertiesLoading,
    setListingStatus,
    duplicateProperty,
    removeProperty,
  } = useApp();
  const { user } = useAuth();
  const userUid = user?.uid;
  const [tab, setTab] = useState<TabFilter>('All');
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const ownerProperties = useMemo(
    () => getScopedOwnerProperties(properties, userUid),
    [properties, userUid]
  );

  const filtered = ownerProperties.filter((p) => {
    const status = p.listingStatus ?? 'Active';
    return tab === 'All' || status === tab;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
            <Building2 className="h-6 w-6 text-[#174B3B]" />
            My Properties ({ownerProperties.length})
          </h1>
          <p className="mt-1 text-sm text-[#777F79]">
            Edit, duplicate, pause, mark occupied, archive, or safely remove
            your PG &amp; hostel listings.
          </p>
        </div>

        <Link href="/owner/add">
          <Button>
            <PlusCircle className="h-4 w-4" />
            Add Property
          </Button>
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['All', 'Active', 'Draft', 'Paused', 'Full', 'Archived'] as TabFilter[]).map(
          (t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                tab === t
                  ? 'border-[#174B3B] bg-[#174B3B] text-white'
                  : 'border-[#E9EAE6] bg-white text-[#777F79] hover:text-[#242824]'
              }`}
            >
              {t}
            </button>
          )
        )}
      </div>

      {propertiesLoading && ownerProperties.length === 0 ? (
        <LoadingSkeleton rows={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No properties in this status"
          description="Create a new listing or switch tabs to view your other PGs and hostels."
          action={
            <Link href="/owner/add">
              <Button>Add New Property</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((p) => {
            const status = p.listingStatus ?? 'Active';
            const totalBeds = p.roomTypes.reduce((s, r) => s + r.totalBeds, 0);
            const vacantBeds = p.roomTypes.reduce(
              (s, r) => s + r.availableBeds,
              0
            );

            return (
              <div
                key={p.id}
                className="rounded-3xl border border-[#E9EAE6] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.photos[0]}
                      alt={p.name}
                      className="h-20 w-24 shrink-0 rounded-2xl object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-heading text-base font-bold text-[#242824]">
                          {p.name}
                        </h2>
                        <Badge
                          variant={
                            status === 'Active'
                              ? 'forest'
                              : status === 'Draft' || status === 'Paused'
                              ? 'amber'
                              : 'neutral'
                          }
                        >
                          {status}
                        </Badge>
                        <Badge
                          variant={
                            p.verificationStatus === 'Verified' ? 'sage' : 'amber'
                          }
                        >
                          {p.verificationStatus === 'Pending'
                            ? 'Pending Review'
                            : p.verificationStatus}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-[#5B635D]">
                        {p.gender} • {p.type} • {p.locality}, {p.city} –{' '}
                        {p.pincode}
                      </p>
                      <p className="mt-1 text-xs font-semibold tabular-nums text-[#174B3B]">
                        {vacantBeds} vacant / {totalBeds} total beds •{' '}
                        {p.roomTypes.length} room types
                      </p>
                      {p.verificationStatus === 'Pending' && status === 'Active' && (
                        <p className="mt-1 text-[11px] font-medium text-[#5B635D]">
                          Live for students now — awaiting Admin verification badge.
                        </p>
                      )}
                      {status === 'Draft' && (
                        <p className="mt-1 text-[11px] font-medium text-amber-700">
                          Saved as Draft — hidden from students until you click Activate.
                        </p>
                      )}
                      {p.id.startsWith('pg-') && !p.isDemo && (
                        <p className="mt-1 text-[11px] font-medium text-rose-600">
                          Local preview only (not saved in cloud database) — delete and re-add to publish to students.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/property/${p.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-3.5 w-3.5" /> View
                      </Button>
                    </Link>
                    <Link href={`/owner/edit/${p.id}`}>
                      <Button variant="secondary" size="sm">
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => duplicateProperty(p.id)}
                    >
                      <Copy className="h-3.5 w-3.5" /> Duplicate
                    </Button>

                    {status === 'Paused' || status === 'Draft' ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setListingStatus(p.id, 'Active')}
                      >
                        <PlayCircle className="h-3.5 w-3.5 text-[#174B3B]" />{' '}
                        Activate
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setListingStatus(p.id, 'Paused')}
                      >
                        <PauseCircle className="h-3.5 w-3.5" /> Pause
                      </Button>
                    )}

                    {status !== 'Full' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setListingStatus(p.id, 'Full')}
                      >
                        Mark Full
                      </Button>
                    )}

                    {status !== 'Archived' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setListingStatus(p.id, 'Archived')}
                      >
                        <Archive className="h-3.5 w-3.5" /> Archive
                      </Button>
                    )}

                    {confirmRemoveId === p.id ? (
                      <div className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-2.5 py-1">
                        <span className="text-[11px] font-semibold text-rose-700">
                          Confirm delete?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            removeProperty(p.id);
                            setConfirmRemoveId(null);
                          }}
                          className="text-xs font-bold text-rose-700 underline"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(null)}
                          className="text-xs text-[#777F79]"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmRemoveId(p.id)}
                        className="text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
