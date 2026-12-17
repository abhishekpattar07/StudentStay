'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, CheckCircle2, Clock, MessageSquare } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { calculateTrueMonthlyCost } from '@/lib/intelligence';
import { StudentAuthGuard } from '@/components/StudentAuthGuard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export default function BookingsPage() {
  const { properties, bookings, addBookingRequest, cancelBookingRequest } =
    useApp();
  const { profile } = useAuth();

  const [propertyId, setPropertyId] = useState(properties[0]?.id ?? '');
  const selectedProp =
    properties.find((p) => p.id === propertyId) ?? properties[0];
  const [sharingInput, setSharingInput] = useState<string | null>(null);
  const [moveInDate, setMoveInDate] = useState('');
  const [studentNameInput, setStudentNameInput] = useState<string | null>(null);
  const [studentPhoneInput, setStudentPhoneInput] = useState<string | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState('');

  const sharing =
    (sharingInput as
      | NonNullable<typeof selectedProp>['roomTypes'][number]['sharing']
      | null) ??
    selectedProp?.roomTypes[0]?.sharing ??
    'Double';
  const studentName = studentNameInput ?? profile?.name ?? '';
  const studentPhone = studentPhoneInput ?? profile?.phone ?? '';

  const selectedRoom =
    selectedProp?.roomTypes.find((r) => r.sharing === sharing) ??
    selectedProp?.roomTypes[0];
  const cost = selectedRoom ? calculateTrueMonthlyCost(selectedRoom) : null;

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProp || !selectedRoom || !cost || !moveInDate) return;
    setSubmitting(true);
    try {
      const created = await addBookingRequest({
        propertyId: selectedProp.id,
        propertyName: selectedProp.name,
        sharing: selectedRoom.sharing,
        moveInDate,
        monthlyRent: cost.monthlyTotal,
        securityDeposit: cost.refundableDeposit,
        studentName: studentName.trim() || 'Student',
        studentPhone: studentPhone.trim() || '',
      });
      setSubmittedNotice(
        created.persistedToFirestore
          ? 'Stay request synced to Firestore and awaiting owner confirmation.'
          : 'Stay request saved locally and awaiting owner confirmation.'
      );
      setMoveInDate('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StudentAuthGuard>
      <div className="space-y-8 pb-24 lg:pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
              <CalendarCheck className="h-6 w-6 text-[#174B3B]" />
              Stay Requests &amp; Booking History
            </h1>
            <p className="mt-1 text-sm text-[#777F79]">
              Request a bed or visit. Confirmation requires direct owner
              approval—no instant confirmation or advance payment fees.
            </p>
          </div>
          <Link href="/enquiries">
            <Button variant="outline" size="sm">
              <MessageSquare className="h-4 w-4" />
              My Enquiries
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleRequest}
            className="h-fit space-y-4 rounded-2xl border border-[#E9EAE6] bg-white p-6 shadow-xs lg:col-span-5"
          >
            <h2 className="font-heading text-lg font-bold text-[#242824]">
              Submit Stay Request
            </h2>

            <div>
              <label className="text-xs font-semibold text-[#242824]">
                Select Property
              </label>
              <select
                value={propertyId}
                onChange={(e) => {
                  setPropertyId(e.target.value);
                  setSharingInput(null);
                }}
                className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#242824]">
                  Room Type
                </label>
                <select
                  value={selectedRoom?.sharing ?? sharing}
                  onChange={(e) => setSharingInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2.5 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
                >
                  {selectedProp?.roomTypes.map((r) => (
                    <option key={r.id} value={r.sharing}>
                      {r.sharing} ({r.availableBeds} beds)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242824]">
                  Expected Move-In
                </label>
                <input
                  type="date"
                  required
                  value={moveInDate}
                  onChange={(e) => setMoveInDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={studentName}
                onChange={(e) => setStudentNameInput(e.target.value)}
                className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
              />
              <input
                type="tel"
                required
                placeholder="Mobile (+91...)"
                value={studentPhone}
                onChange={(e) => setStudentPhoneInput(e.target.value)}
                className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
              />
            </div>

            {cost && (
              <div className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 text-xs text-[#777F79]">
                <div className="flex justify-between font-bold text-[#242824]">
                  <span>Estimated Monthly Total:</span>
                  <span className="text-[#E87932]">
                    ₹{cost.monthlyTotal.toLocaleString('en-IN')}/mo
                  </span>
                </div>
                <div className="mt-1 flex justify-between">
                  <span>Refundable Deposit:</span>
                  <span>₹{cost.refundableDeposit.toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            {submittedNotice && (
              <div className="flex items-start gap-2 rounded-xl border border-[#174B3B]/25 bg-[#174B3B]/5 p-3 text-xs text-[#242824]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#174B3B]" />
                <span>{submittedNotice}</span>
              </div>
            )}

            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? 'Submitting...' : 'Request Owner Confirmation'}
            </Button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-heading text-lg font-bold text-[#242824]">
              Your Stay Requests ({bookings.length})
            </h2>

            {bookings.length === 0 ? (
              <EmptyState
                title="No stay requests yet"
                description="Submit a stay request on the left or request directly from any property detail page."
                action={
                  <Link href="/search">
                    <Button>Explore PGs</Button>
                  </Link>
                }
              />
            ) : (
              bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="rounded-2xl border border-[#E9EAE6] bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/property/${bk.propertyId}`}
                        className="font-heading text-base font-bold text-[#242824] hover:text-[#174B3B]"
                      >
                        {bk.propertyName}
                      </Link>
                      <div className="mt-0.5 text-xs text-[#777F79]">
                        {bk.sharing} Sharing • Move-in: {bk.moveInDate}
                        {bk.allocatedBedLabel && (
                          <> • Bed: {bk.allocatedBedLabel}</>
                        )}
                      </div>
                    </div>
                    <Badge
                      variant={
                        bk.status === 'Confirmed'
                          ? 'forest'
                          : bk.status === 'Cancelled' || bk.status === 'Rejected'
                          ? 'danger'
                          : 'subtle'
                      }
                    >
                      <Clock className="h-3 w-3" />
                      {bk.status === 'Requested'
                        ? 'Awaiting Owner Confirmation'
                        : bk.status}
                    </Badge>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E9EAE6] pt-3 text-xs text-[#777F79]">
                    <span>
                      Est. ₹{bk.monthlyRent.toLocaleString('en-IN')}/mo • Deposit
                      ₹{bk.securityDeposit.toLocaleString('en-IN')}
                    </span>
                    {bk.status !== 'Cancelled' && bk.status !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => cancelBookingRequest(bk.id)}
                        className="font-semibold text-rose-600 hover:underline"
                      >
                        Cancel Request
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </StudentAuthGuard>
  );
}
