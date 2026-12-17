'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, GitCompare, MapPin, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { calculateDistanceKm, getLowestMonthlyCost } from '@/lib/intelligence';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export default function ComparePage() {
  const { colleges, properties, compareIds, toggleCompare, clearCompare } =
    useApp();
  const selected = properties.filter((p) => compareIds.includes(p.id));

  const lowestRentAmongSelected =
    selected.length > 0
      ? Math.min(...selected.map((p) => getLowestMonthlyCost(p)))
      : null;

  const getNearestCollegeText = (p: (typeof selected)[number]) => {
    if (!colleges.length) return 'N/A';
    const sorted = colleges
      .map((c) => ({
        name: c.shortName,
        dist: calculateDistanceKm(p.lat, p.lng, c.lat, c.lng),
      }))
      .sort((a, b) => a.dist - b.dist);
    return `${sorted[0].dist} km (${sorted[0].name})`;
  };

  const getAdditionalChargesSummary = (p: (typeof selected)[number]) => {
    const firstRoom = p.roomTypes[0];
    if (!firstRoom) return 'N/A';
    const extras =
      firstRoom.electricityCharge +
      firstRoom.maintenanceCharge +
      firstRoom.otherCharges;
    return `₹${extras.toLocaleString('en-IN')}/mo (Elec ₹${firstRoom.electricityCharge} + Maint ₹${firstRoom.maintenanceCharge})`;
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
            <GitCompare className="h-6 w-6 text-[#174B3B]" />
            Compare Stays ({selected.length}/4)
          </h1>
          <p className="text-sm text-[#777F79]">
            Compare up to 4 PGs or hostels side-by-side on monthly rent,
            deposits, extra charges, distance, facilities, and beds.
          </p>
        </div>
        {selected.length > 0 && (
          <Button type="button" variant="outline" size="sm" onClick={clearCompare}>
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </Button>
        )}
      </div>

      {selected.length === 0 ? (
        <EmptyState
          title="No properties selected to compare"
          description="Tap Compare on up to 4 PG or hostel cards to view them side-by-side."
          action={
            <Link href="/search">
              <Button>Browse Stays</Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Mobile Stacked Comparison Cards (<768px) */}
          <div className="space-y-4 md:hidden">
            {selected.map((p) => {
              const monthly = getLowestMonthlyCost(p);
              const isCheapest =
                selected.length > 1 && monthly === lowestRentAmongSelected;
              const beds = p.roomTypes.reduce(
                (s, r) => s + r.availableBeds,
                0
              );
              const deposit = p.roomTypes.length
                ? Math.min(...p.roomTypes.map((r) => r.securityDeposit))
                : 0;

              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-[#E9EAE6] bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/property/${p.id}`}
                        className="font-heading text-base font-bold text-[#242824] hover:text-[#174B3B]"
                      >
                        {p.name}
                      </Link>
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-[#777F79]">
                        <MapPin className="h-3.5 w-3.5 text-[#E87932]" />
                        {p.locality}, {p.city}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      className="text-xs font-semibold text-rose-600"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 text-xs">
                    <div>
                      <div className="text-[#777F79]">Monthly Total</div>
                      <div className="font-extrabold text-[#E87932]">
                        ₹{monthly.toLocaleString('en-IN')}/mo
                      </div>
                      {isCheapest && (
                        <span className="mt-0.5 inline-block rounded-full bg-[#174B3B]/10 px-2 py-0.5 text-[10px] font-semibold text-[#174B3B]">
                          Lowest Cost
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="text-[#777F79]">Security Deposit</div>
                      <div className="font-bold text-[#242824]">
                        ₹{deposit.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#777F79]">Extra Charges</div>
                      <div className="text-[#242824]">
                        {getAdditionalChargesSummary(p)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#777F79]">Nearest College</div>
                      <div className="text-[#242824]">
                        {getNearestCollegeText(p)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#777F79]">Room Sharing</div>
                      <div className="text-[#242824]">
                        {p.roomTypes.map((r) => r.sharing).join(', ')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#777F79]">Available Beds</div>
                      <div className="font-semibold text-[#174B3B]">
                        {beds} beds
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Comparison Table (md+) */}
          <div className="hidden overflow-x-auto rounded-2xl border border-[#E9EAE6] bg-white shadow-xs md:block">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#E9EAE6] bg-[#FAF7F0]">
                <tr>
                  <th className="p-4 font-semibold text-[#777F79]">Feature</th>
                  {selected.map((p) => (
                    <th key={p.id} className="p-4 align-top">
                      <Link
                        href={`/property/${p.id}`}
                        className="font-heading font-bold text-[#242824] hover:text-[#174B3B]"
                      >
                        {p.name}
                      </Link>
                      <div className="text-xs font-normal text-[#777F79]">
                        {p.locality}, {p.city}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCompare(p.id)}
                        className="mt-1 text-xs font-semibold text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EAE6]">
                <tr>
                  <td className="p-4 font-medium text-[#777F79]">
                    True Monthly Cost (Starts)
                  </td>
                  {selected.map((p) => {
                    const monthly = getLowestMonthlyCost(p);
                    const isCheapest =
                      selected.length > 1 && monthly === lowestRentAmongSelected;
                    return (
                      <td
                        key={p.id}
                        className="p-4 font-extrabold text-[#E87932]"
                      >
                        <div>₹{monthly.toLocaleString('en-IN')}/mo</div>
                        {isCheapest && (
                          <span className="mt-1 inline-block rounded-full bg-[#174B3B]/10 px-2 py-0.5 text-[10px] font-semibold text-[#174B3B]">
                            Lowest Monthly Cost
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#777F79]">
                    Security Deposit (Starts)
                  </td>
                  {selected.map((p) => (
                    <td key={p.id} className="p-4 text-[#242824]">
                      ₹
                      {Math.min(
                        ...p.roomTypes.map((r) => r.securityDeposit)
                      ).toLocaleString('en-IN')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#777F79]">
                    Additional Monthly Charges
                  </td>
                  {selected.map((p) => (
                    <td key={p.id} className="p-4 text-xs text-[#242824]">
                      {getAdditionalChargesSummary(p)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#777F79]">
                    Location &amp; Nearest College
                  </td>
                  {selected.map((p) => (
                    <td key={p.id} className="p-4 text-xs text-[#242824]">
                      <div>
                        {p.locality}, {p.city}
                      </div>
                      <div className="mt-0.5 text-[#777F79]">
                        {getNearestCollegeText(p)}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#777F79]">
                    Gender &amp; Type
                  </td>
                  {selected.map((p) => (
                    <td key={p.id} className="p-4 text-[#242824]">
                      {p.gender} • {p.type}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#777F79]">
                    Room Sharing Options
                  </td>
                  {selected.map((p) => (
                    <td key={p.id} className="p-4 text-xs text-[#242824]">
                      {p.roomTypes.map((r) => r.sharing).join(', ')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#777F79]">
                    Food / Meals
                  </td>
                  {selected.map((p) => (
                    <td key={p.id} className="p-4 text-[#242824]">
                      {p.foodAvailable ? p.mealTypes.join(', ') : 'Not Included'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#777F79]">
                    Available Beds
                  </td>
                  {selected.map((p) => {
                    const beds = p.roomTypes.reduce(
                      (s, r) => s + r.availableBeds,
                      0
                    );
                    return (
                      <td
                        key={p.id}
                        className={`p-4 font-semibold ${
                          beds > 0 ? 'text-[#174B3B]' : 'text-rose-600'
                        }`}
                      >
                        {beds} beds ({p.lastAvailabilityUpdate})
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#777F79]">Verification</td>
                  {selected.map((p) => (
                    <td key={p.id} className="p-4">
                      {p.verificationStatus === 'Verified' && !p.isDemo ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#174B3B] px-2.5 py-0.5 text-xs font-semibold text-white">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      ) : p.isDemo ? (
                        <span className="inline-flex items-center rounded-full border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-0.5 text-xs font-semibold text-[#777F79]">
                          Demo Sample
                        </span>
                      ) : (
                        <span className="text-xs text-[#777F79]">
                          {p.verificationStatus}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#777F79]">Facilities</td>
                  {selected.map((p) => (
                    <td key={p.id} className="p-4 text-xs text-[#777F79]">
                      {p.facilities.join(', ')}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
