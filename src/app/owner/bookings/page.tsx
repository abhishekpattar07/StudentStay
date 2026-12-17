'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  XCircle,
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

export default function OwnerBookingsPage() {
  const { properties, bookings, processBookingAllocation } = useApp();
  const { user, guestRole } = useAuth();
  const userUid = user?.uid;

  const ownerPropIds = useMemo(
    () =>
      new Set(
        getScopedOwnerProperties(properties, userUid, guestRole).map((p) => p.id)
      ),
    [properties, userUid, guestRole]
  );

  const scopedBookings = useMemo(
    () => getScopedOwnerItems(bookings, ownerPropIds, userUid, guestRole),
    [bookings, ownerPropIds, userUid, guestRole]
  );

  const [roomPick, setRoomPick] = useState<Record<string, string>>({});
  const [bedLabel, setBedLabel] = useState<Record<string, string>>({});
  const [checkIn, setCheckIn] = useState<Record<string, string>>({});
  const [checkOut, setCheckOut] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    msg: string;
  } | null>(null);

  const handleAction = (
    bookingId: string,
    action: 'confirm' | 'reject' | 'cancel',
    defaultRoomId?: string
  ) => {
    const res = processBookingAllocation(bookingId, action, {
      roomId: roomPick[bookingId] || defaultRoomId,
      bedLabel: bedLabel[bookingId],
      checkInDate: checkIn[bookingId],
      checkOutDate: checkOut[bookingId],
    });
    if (!res.ok) {
      setFeedback({ type: 'err', msg: res.error || 'Operation failed.' });
    } else {
      setFeedback({
        type: 'ok',
        msg:
          action === 'confirm'
            ? 'Booking confirmed and bed allocated!'
            : action === 'reject'
            ? 'Booking request rejected.'
            : 'Booking cancelled and bed released.',
      });
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
          <CalendarCheck className="h-6 w-6 text-[#174B3B]" />
          Booking Requests &amp; Bed Allocation ({scopedBookings.length})
        </h1>
        <p className="mt-1 text-sm text-[#777F79]">
          Accept or reject stay requests, assign vacant beds with double-booking
          protection, and manage check-in / check-out history.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl p-3.5 text-xs font-semibold ${
            feedback.type === 'ok'
              ? 'border border-[#174B3B]/20 bg-[#174B3B]/8 text-[#10372C]'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 text-[#174B3B]" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-600" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {scopedBookings.length === 0 ? (
        <EmptyState
          title="No booking requests yet"
          description="Requests submitted by students or converted from your Enquiry Inbox will appear here."
        />
      ) : (
        <div className="space-y-4">
          {scopedBookings.map((bk) => {
            const prop = properties.find((p) => p.id === bk.propertyId);
            const rooms = prop?.roomTypes ?? [];
            const defaultRoom =
              rooms.find((r) => r.sharing === bk.sharing) ?? rooms[0];
            const isPending =
              bk.status === 'Requested' || bk.status === 'Owner Review';

            return (
              <div
                key={bk.id}
                className="rounded-3xl border border-[#E9EAE6] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-base font-bold text-[#242824]">
                        {bk.studentName}
                      </h2>
                      <Badge
                        variant={
                          bk.status === 'Confirmed'
                            ? 'forest'
                            : bk.status === 'Cancelled' || bk.status === 'Rejected'
                            ? 'danger'
                            : 'amber'
                        }
                      >
                        {bk.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#777F79]">
                      {bk.propertyName} • {bk.sharing} • {bk.studentPhone} •
                      Move-in: {bk.moveInDate}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#174B3B]">
                      Rent: ₹{bk.monthlyRent.toLocaleString('en-IN')}/mo •
                      Deposit: ₹{bk.securityDeposit.toLocaleString('en-IN')}
                    </p>
                  </div>

                  {bk.status === 'Confirmed' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleAction(bk.id, 'cancel')}
                    >
                      Cancel / Release Bed
                    </Button>
                  )}
                </div>

                {bk.allocatedBedLabel && (
                  <div className="mt-3 flex items-center gap-2 rounded-2xl border border-[#174B3B]/20 bg-[#174B3B]/8 px-3.5 py-2 text-xs font-semibold text-[#10372C]">
                    <BedDouble className="h-4 w-4 text-[#174B3B]" />
                    Allocated Bed: {bk.allocatedBedLabel} • Check-in:{' '}
                    {bk.checkInDate || bk.moveInDate}
                    {bk.checkOutDate ? ` → Check-out: ${bk.checkOutDate}` : ''}
                  </div>
                )}

                {isPending && (
                  <div className="mt-4 grid gap-3 border-t border-[#E9EAE6] pt-4 sm:grid-cols-2 lg:grid-cols-4">
                    <select
                      aria-label="Room Type"
                      value={roomPick[bk.id] || defaultRoom?.id || ''}
                      onChange={(e) =>
                        setRoomPick((prev) => ({
                          ...prev,
                          [bk.id]: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824]"
                    >
                      {rooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.sharing} ({r.availableBeds} vacant)
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      placeholder="Bed Label (e.g. R101-B1)"
                      value={bedLabel[bk.id] ?? ''}
                      onChange={(e) =>
                        setBedLabel((prev) => ({
                          ...prev,
                          [bk.id]: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824]"
                    />

                    <input
                      type="date"
                      aria-label="Check-in Date"
                      value={checkIn[bk.id] ?? bk.moveInDate}
                      onChange={(e) =>
                        setCheckIn((prev) => ({
                          ...prev,
                          [bk.id]: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824]"
                    />

                    <input
                      type="date"
                      aria-label="Check-out Date (Optional)"
                      value={checkOut[bk.id] ?? ''}
                      onChange={(e) =>
                        setCheckOut((prev) => ({
                          ...prev,
                          [bk.id]: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824]"
                    />

                    <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          handleAction(bk.id, 'confirm', defaultRoom?.id)
                        }
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Confirm &amp;
                        Allocate Bed
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleAction(bk.id, 'reject')}
                        className="text-rose-600"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
