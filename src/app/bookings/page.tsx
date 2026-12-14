'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, CheckCircle2, Clock, MessageSquare } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { calculateTrueMonthlyCost } from '@/lib/intelligence';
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
    (sharingInput as NonNullable<typeof selectedProp>['roomTypes'][number]['sharing'] | null) ??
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
          ? 'Stay request saved to your account and awaiting owner confirmation.'
          : 'Stay request recorded locally and awaiting owner confirmation.'
      );
      setMoveInDate('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#202124]">
            <CalendarCheck className="h-6 w-6 text-[#F58220]" />
            Stay Requests &amp; Booking History
          </h1>
          <p className="mt-1 text-sm text-[#727272]">
            Request a bed or visit. Final confirmation always requires direct
            owner approval—no fake instant confirmation or online advance fees.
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
        {/* Request Form */}
        <form
          onSubmit={handleRequest}
          className="h-fit space-y-4 rounded-3xl border border-[#EDE4DA] bg-white p-6 shadow-sm lg:col-span-5"
        >
          <h2 className="font-heading text-lg font-bold text-[#202124]">
            Submit Stay Request
          </h2>

          <div>
            <label className="text-xs font-semibold text-[#202124]">
              Select Property
            </label>
            <select
              value={propertyId}
              onChange={(e) => {
                setPropertyId(e.target.value);
                setSharingInput(null);
              }}
              className="mt-1 w-full rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-3 py-2.5 text-sm focus:border-[#F58220] focus:outline-none"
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
              <label className="text-xs font-semibold text-[#202124]">
                Room Type
              </label>
              <select
                value={selectedRoom?.sharing ?? sharing}
                onChange={(e) => setSharingInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-3 py-2.5 text-sm focus:border-[#F58220] focus:outline-none"
              >
                {selectedProp?.roomTypes.map((r) => (
                  <option key={r.id} value={r.sharing}>
                    {r.sharing}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#202124]">
                Expected Move-In
              </label>
              <input
                type="date"
                required
                value={moveInDate}
                onChange={(e) => setMoveInDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-3 py-2 text-sm focus:border-[#F58220] focus:outline-none"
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
              className="rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-3 py-2 text-sm focus:border-[#F58220] focus:outline-none"
            />
            <input
              type="tel"
              required
              placeholder="Mobile (+91...)"
              value={studentPhone}
              onChange={(e) => setStudentPhoneInput(e.target.value)}
              className="rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-3 py-2 text-sm focus:border-[#F58220] focus:outline-none"
            />
          </div>

          {cost && (
            <div className="rounded-2xl border border-[#EDE4DA] bg-[#FFF8F0] p-3 text-xs text-[#727272]">
              <div className="flex justify-between font-bold text-[#202124]">
                <span>Estimated Monthly Total:</span>
                <span className="text-[#F58220]">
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
            <div className="flex items-start gap-2 rounded-2xl bg-[#E5EFE7] p-3 text-xs text-[#073D32]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5B46]" />
              <span>{submittedNotice}</span>
            </div>
          )}

          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? 'Submitting...' : 'Request Owner Confirmation'}
          </Button>
        </form>

        {/* Booking History */}
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-heading text-lg font-bold text-[#202124]">
            Your Stay Requests ({bookings.length})
          </h2>

          {bookings.length === 0 ? (
            <EmptyState
              title="No stay requests yet"
              description="Submit a stay request on the left or request directly from any property page."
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
                className="rounded-3xl border border-[#EDE4DA] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/property/${bk.propertyId}`}
                      className="font-heading text-base font-bold text-[#202124] hover:text-[#F58220]"
                    >
                      {bk.propertyName}
                    </Link>
                    <div className="mt-0.5 text-xs text-[#727272]">
                      {bk.sharing} Sharing • Move-in: {bk.moveInDate}
                      {bk.allocatedBedLabel && (
                        <> • Bed: {bk.allocatedBedLabel}</>
                      )}
                    </div>
                  </div>
                  <Badge
                    variant={
                      bk.status === 'Confirmed'
                        ? 'sage'
                        : bk.status === 'Cancelled' || bk.status === 'Rejected'
                        ? 'danger'
                        : 'peach'
                    }
                  >
                    <Clock className="h-3 w-3" />
                    {bk.status === 'Requested'
                      ? 'Awaiting Owner Confirmation'
                      : bk.status}
                  </Badge>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDE4DA] pt-3 text-xs text-[#727272]">
                  <span>
                    Est. ₹{bk.monthlyRent.toLocaleString('en-IN')}/mo • Deposit ₹
                    {bk.securityDeposit.toLocaleString('en-IN')}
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
  );
}
