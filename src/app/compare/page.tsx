'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, GitCompare, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getLowestMonthlyCost } from '@/lib/intelligence';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export default function ComparePage() {
  const { properties, compareIds, toggleCompare, clearCompare } = useApp();
  const selected = properties.filter((p) => compareIds.includes(p.id));

  const lowestRentAmongSelected =
    selected.length > 0
      ? Math.min(...selected.map((p) => getLowestMonthlyCost(p)))
      : null;

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#202124]">
            <GitCompare className="h-6 w-6 text-[#F58220]" />
            Compare Stays ({selected.length}/4)
          </h1>
          <p className="text-sm text-[#727272]">
            Compare up to 4 PGs or hostels side-by-side on monthly rent,
            deposits, facilities, and bed availability.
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
        <div className="overflow-x-auto rounded-3xl border border-[#EDE4DA] bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[#EDE4DA] bg-[#FFF8F0]">
              <tr>
                <th className="p-4 font-semibold text-[#727272]">Feature</th>
                {selected.map((p) => (
                  <th key={p.id} className="p-4 align-top">
                    <Link
                      href={`/property/${p.id}`}
                      className="font-heading font-bold text-[#202124] hover:text-[#F58220]"
                    >
                      {p.name}
                    </Link>
                    <div className="text-xs font-normal text-[#727272]">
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
            <tbody className="divide-y divide-[#EDE4DA]">
              <tr>
                <td className="p-4 font-medium text-[#727272]">
                  True Monthly Cost (Starts)
                </td>
                {selected.map((p) => {
                  const monthly = getLowestMonthlyCost(p);
                  const isCheapest =
                    selected.length > 1 && monthly === lowestRentAmongSelected;
                  return (
                    <td key={p.id} className="p-4 font-extrabold text-[#F58220]">
                      <div>₹{monthly.toLocaleString('en-IN')}/mo</div>
                      {isCheapest && (
                        <span className="mt-1 inline-block rounded-full bg-[#E5EFE7] px-2 py-0.5 text-[10px] font-semibold text-[#073D32]">
                          Lowest Monthly Cost
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#727272]">
                  Security Deposit (Starts)
                </td>
                {selected.map((p) => (
                  <td key={p.id} className="p-4 text-[#202124]">
                    ₹
                    {Math.min(
                      ...p.roomTypes.map((r) => r.securityDeposit)
                    ).toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#727272]">
                  Gender &amp; Type
                </td>
                {selected.map((p) => (
                  <td key={p.id} className="p-4 text-[#202124]">
                    {p.gender} • {p.type}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#727272]">
                  Room Sharing Options
                </td>
                {selected.map((p) => (
                  <td key={p.id} className="p-4 text-xs text-[#202124]">
                    {p.roomTypes.map((r) => r.sharing).join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#727272]">
                  Food / Meals
                </td>
                {selected.map((p) => (
                  <td key={p.id} className="p-4 text-[#202124]">
                    {p.foodAvailable ? p.mealTypes.join(', ') : 'Not Included'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#727272]">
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
                        beds > 0 ? 'text-[#0B5B46]' : 'text-rose-600'
                      }`}
                    >
                      {beds} beds ({p.lastAvailabilityUpdate})
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#727272]">Verification</td>
                {selected.map((p) => (
                  <td key={p.id} className="p-4">
                    {p.verificationStatus === 'Verified' && !p.isDemo ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E5EFE7] px-2.5 py-0.5 text-xs font-semibold text-[#073D32]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    ) : p.isDemo ? (
                      <span className="inline-flex items-center rounded-full bg-[#FCEBDD] px-2.5 py-0.5 text-xs font-semibold text-[#9A4400]">
                        Demo Sample
                      </span>
                    ) : (
                      <span className="text-xs text-[#727272]">
                        {p.verificationStatus}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#727272]">Facilities</td>
                {selected.map((p) => (
                  <td key={p.id} className="p-4 text-xs text-[#727272]">
                    {p.facilities.join(', ')}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
