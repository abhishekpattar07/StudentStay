'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Activity,
  BedDouble,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MessageSquare,
  PlusCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import {
  getScopedOwnerItems,
  getScopedOwnerProperties,
} from '@/lib/intelligence';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export function OwnerDashboardView() {
  const { properties, enquiries, bookings, updateBedAvailability } = useApp();
  const { user, guestRole } = useAuth();
  const userUid = user?.uid;

  const ownerProperties = useMemo(
    () => getScopedOwnerProperties(properties, userUid, guestRole),
    [properties, userUid, guestRole]
  );

  const ownerPropIds = useMemo(
    () => new Set(ownerProperties.map((p) => p.id)),
    [ownerProperties]
  );

  const ownerEnquiries = useMemo(
    () => getScopedOwnerItems(enquiries, ownerPropIds, userUid, guestRole),
    [enquiries, ownerPropIds, userUid, guestRole]
  );

  const ownerBookings = useMemo(
    () => getScopedOwnerItems(bookings, ownerPropIds, userUid, guestRole),
    [bookings, ownerPropIds, userUid, guestRole]
  );

  const metrics = useMemo(() => {
    const totalProperties = ownerProperties.length;
    const activeListings = ownerProperties.filter((p) => {
      const status = p.listingStatus ?? 'Active';
      return (
        status !== 'Draft' &&
        status !== 'Paused' &&
        status !== 'Archived' &&
        p.verificationStatus !== 'Flagged'
      );
    }).length;
    const pendingVerification = ownerProperties.filter(
      (p) => p.verificationStatus === 'Pending'
    ).length;
    const totalRooms = ownerProperties.reduce(
      (s, p) => s + p.roomTypes.length,
      0
    );
    const totalBeds = ownerProperties.reduce(
      (s, p) => s + p.roomTypes.reduce((rs, r) => rs + r.totalBeds, 0),
      0
    );
    const vacantBeds = ownerProperties.reduce(
      (s, p) => s + p.roomTypes.reduce((rs, r) => rs + r.availableBeds, 0),
      0
    );
    const occupiedBeds = Math.max(0, totalBeds - vacantBeds);

    return {
      totalProperties,
      activeListings,
      pendingVerification,
      totalRooms,
      totalBeds,
      occupiedBeds,
      vacantBeds,
    };
  }, [ownerProperties]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#242824]">
            Owner Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-[#777F79]">
            Live property inventory, bed occupancy, and student enquiry metrics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/owner/add">
            <Button>
              <PlusCircle className="h-4 w-4" />
              Add Property
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-[#E9EAE6] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#777F79]">
            <span>Total Properties</span>
            <Building2 className="h-4 w-4 text-[#174B3B]" />
          </div>
          <div className="mt-2 font-heading text-2xl font-extrabold text-[#242824]">
            {metrics.totalProperties}
          </div>
          <div className="mt-1 text-[11px] text-[#174B3B]">
            {metrics.activeListings} active • {metrics.pendingVerification}{' '}
            pending
          </div>
        </div>

        <div className="rounded-3xl border border-[#E9EAE6] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#777F79]">
            <span>Bed Inventory</span>
            <BedDouble className="h-4 w-4 text-[#174B3B]" />
          </div>
          <div className="mt-2 font-heading text-2xl font-extrabold text-[#242824]">
            {metrics.vacantBeds} Vacant
          </div>
          <div className="mt-1 text-[11px] text-[#777F79]">
            {metrics.occupiedBeds} occupied of {metrics.totalBeds} total beds (
            {metrics.totalRooms} room types)
          </div>
        </div>

        <div className="rounded-3xl border border-[#E9EAE6] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#777F79]">
            <span>Student Enquiries</span>
            <MessageSquare className="h-4 w-4 text-[#E87932]" />
          </div>
          <div className="mt-2 font-heading text-2xl font-extrabold text-[#242824]">
            {ownerEnquiries.length}
          </div>
          <div className="mt-1 text-[11px] text-[#777F79]">
            {ownerEnquiries.filter((e) => e.status === 'Pending').length} awaiting
            reply
          </div>
        </div>

        <div className="rounded-3xl border border-[#E9EAE6] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#777F79]">
            <span>Booking Requests</span>
            <CalendarCheck className="h-4 w-4 text-[#E87932]" />
          </div>
          <div className="mt-2 font-heading text-2xl font-extrabold text-[#242824]">
            {ownerBookings.length}
          </div>
          <div className="mt-1 text-[11px] text-[#777F79]">
            {ownerBookings.filter((b) => b.status === 'Requested').length} pending
            confirmation
          </div>
        </div>
      </div>

      {/* Property Overview & Live Bed Availability */}
      <section className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-[#242824]">
            Property Overview
          </h2>
          <Link
            href="/owner/add"
            className="text-xs font-semibold text-[#E87932] hover:underline"
          >
            + Add New Property
          </Link>
        </div>

        {ownerProperties.length === 0 ? (
          <EmptyState
            title="No properties listed under your account yet"
            description="Create your first PG or Hostel listing for free to start receiving student enquiries."
            action={
              <Link href="/owner/add">
                <Button>List Your First Property</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {ownerProperties.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-heading text-base font-bold text-[#242824]">
                      {p.name}
                    </div>
                    <div className="text-xs text-[#777F79]">
                      {p.locality}, {p.city} • Updated{' '}
                      {p.lastAvailabilityUpdate}
                    </div>
                  </div>
                  <Badge
                    variant={
                      p.verificationStatus === 'Verified' ? 'forest' : 'amber'
                    }
                  >
                    {p.verificationStatus === 'Verified' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {p.verificationStatus}
                  </Badge>
                </div>

                <div className="mt-3 flex flex-wrap gap-2.5">
                  {p.roomTypes.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center gap-2.5 rounded-xl border border-[#E9EAE6] bg-white px-3 py-1.5 text-xs"
                    >
                      <span className="font-semibold text-[#242824]">
                        {r.sharing}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateBedAvailability(p.id, r.id, r.availableBeds - 1)
                        }
                        className="rounded bg-[#FAF7F0] px-2 py-0.5 font-bold hover:bg-[#174B3B]/15"
                      >
                        -
                      </button>
                      <span className="font-bold text-[#174B3B]">
                        {r.availableBeds}/{r.totalBeds} vacant
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateBedAvailability(p.id, r.id, r.availableBeds + 1)
                        }
                        className="rounded bg-[#FAF7F0] px-2 py-0.5 font-bold hover:bg-[#174B3B]/15"
                      >
                        +
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Activities */}
      <section className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#242824]">
          <Activity className="h-5 w-5 text-[#174B3B]" />
          Recent Activity
        </h2>
        <div className="mt-3 space-y-2.5 text-xs">
          {ownerEnquiries.slice(0, 3).map((e) => (
            <div
              key={e.id}
              className="flex items-center justify-between rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-3"
            >
              <span>
                <b>{e.studentName}</b> enquired about <b>{e.propertyName}</b> (
                {e.sharingPreference})
              </span>
              <Badge variant="sage">{e.status}</Badge>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
