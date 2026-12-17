'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { BedDouble, PlusCircle, Trash2, Wrench } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';
import { SharingType } from '@/types/studentstay';

export default function OwnerRoomsPage() {
  const searchParams = useSearchParams();
  const {
    properties,
    addRoomToProperty,
    updateRoomInProperty,
    deleteRoomFromProperty,
  } = useApp();
  const { user, guestRole } = useAuth();

  const ownerProperties = useMemo(() => {
    if (!user && guestRole !== 'owner') return [];
    const owned = user ? properties.filter((p) => p.ownerId === user.uid) : [];
    return owned.length > 0 ? owned : properties.filter((p) => !p.isDemo);
  }, [properties, user, guestRole]);

  const initialId =
    searchParams.get('property') ?? ownerProperties[0]?.id ?? '';
  const [selectedPropertyId, setSelectedPropertyId] = useState(initialId);

  const selectedProperty =
    ownerProperties.find((p) => p.id === selectedPropertyId) ??
    ownerProperties[0];

  const [newSharing, setNewSharing] = useState<SharingType>('Double');
  const [newRent, setNewRent] = useState(6500);
  const [newFood, setNewFood] = useState(2000);
  const [newDeposit, setNewDeposit] = useState(8000);
  const [newTotalBeds, setNewTotalBeds] = useState(12);

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProperty) return;
    addRoomToProperty(selectedProperty.id, {
      sharing: newSharing,
      monthlyRent: newRent,
      foodCharge: newFood,
      electricityCharge: 350,
      maintenanceCharge: 200,
      otherCharges: 0,
      securityDeposit: newDeposit,
      totalBeds: Math.max(1, newTotalBeds),
      availableBeds: Math.max(1, newTotalBeds),
      maintenanceBeds: 0,
    });
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
            <BedDouble className="h-6 w-6 text-[#174B3B]" />
            Rooms &amp; Bed Inventory
          </h1>
          <p className="mt-1 text-sm text-[#777F79]">
            Manage room types, rent, vacant beds, and maintenance capacity
            safely.
          </p>
        </div>

        {ownerProperties.length > 0 && (
          <select
            aria-label="Select property"
            value={selectedProperty?.id ?? ''}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2 text-xs font-bold text-[#242824]"
          >
            {ownerProperties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.city})
              </option>
            ))}
          </select>
        )}
      </div>

      {!selectedProperty ? (
        <EmptyState
          title="No property selected"
          description="Add a property first to configure its rooms and bed inventory."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Room List */}
          <div className="space-y-4 lg:col-span-8">
            {selectedProperty.roomTypes.length === 0 ? (
              <EmptyState
                title="No rooms added yet"
                description="Use the form on the right to add Single, Double, Triple, or Four-Sharing rooms."
              />
            ) : (
              selectedProperty.roomTypes.map((r) => {
                const maint = r.maintenanceBeds ?? 0;
                const occupied = Math.max(
                  0,
                  r.totalBeds - r.availableBeds - maint
                );

                return (
                  <div
                    key={r.id}
                    className="rounded-3xl border border-[#E9EAE6] bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="font-heading text-lg font-bold text-[#242824]">
                          {r.sharing} Sharing Room
                        </h2>
                        <p className="text-xs text-[#777F79]">
                          Rent: ₹{r.monthlyRent.toLocaleString('en-IN')}/mo •
                          Food: ₹{r.foodCharge.toLocaleString('en-IN')} •
                          Deposit: ₹{r.securityDeposit.toLocaleString('en-IN')}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          deleteRoomFromProperty(selectedProperty.id, r.id)
                        }
                        aria-label="Delete room"
                        className="rounded-xl p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Capacity Bar */}
                    <div className="mt-4 grid gap-3 sm:grid-cols-4">
                      <div className="rounded-2xl border border-[#174B3B]/15 bg-[#174B3B]/8 p-3 text-xs">
                        <div className="text-[#10372C]">Vacant</div>
                        <div className="mt-1 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateRoomInProperty(selectedProperty.id, r.id, {
                                availableBeds: r.availableBeds - 1,
                              })
                            }
                            className="rounded bg-white px-2 py-0.5 font-bold text-[#242824]"
                          >
                            -
                          </button>
                          <span className="font-heading text-base font-extrabold text-[#174B3B]">
                            {r.availableBeds}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateRoomInProperty(selectedProperty.id, r.id, {
                                availableBeds: r.availableBeds + 1,
                              })
                            }
                            className="rounded bg-white px-2 py-0.5 font-bold text-[#242824]"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 text-xs">
                        <div className="text-[#777F79]">Occupied</div>
                        <div className="mt-1 font-heading text-base font-extrabold text-[#242824]">
                          {occupied}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[#E87932]/20 bg-[#E87932]/10 p-3 text-xs">
                        <div className="flex items-center gap-1 text-[#C65D24]">
                          <Wrench className="h-3 w-3" /> Maintenance
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateRoomInProperty(selectedProperty.id, r.id, {
                                maintenanceBeds: maint - 1,
                              })
                            }
                            className="rounded bg-white px-2 py-0.5 font-bold text-[#242824]"
                          >
                            -
                          </button>
                          <span className="font-heading text-base font-extrabold text-[#C65D24]">
                            {maint}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateRoomInProperty(selectedProperty.id, r.id, {
                                maintenanceBeds: maint + 1,
                              })
                            }
                            className="rounded bg-white px-2 py-0.5 font-bold text-[#242824]"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[#E9EAE6] bg-white p-3 text-xs">
                        <div className="text-[#777F79]">Total Capacity</div>
                        <input
                          type="number"
                          min={1}
                          value={r.totalBeds}
                          onChange={(e) =>
                            updateRoomInProperty(selectedProperty.id, r.id, {
                              totalBeds: Number(e.target.value),
                            })
                          }
                          className="mt-1 w-20 rounded-lg border border-[#E9EAE6] px-2 py-0.5 font-heading text-sm font-bold text-[#242824]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Add Room Type Form */}
          <form
            onSubmit={handleAddRoom}
            className="h-fit space-y-3 rounded-3xl border border-[#E9EAE6] bg-white p-5 shadow-sm lg:col-span-4"
          >
            <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#242824]">
              <PlusCircle className="h-4 w-4 text-[#174B3B]" />
              Add Room Type
            </h2>

            <div>
              <label className="text-xs font-semibold text-[#242824]">Sharing Type</label>
              <select
                value={newSharing}
                onChange={(e) => setNewSharing(e.target.value as SharingType)}
                className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824]"
              >
                <option value="Single">Single</option>
                <option value="Double">Double</option>
                <option value="Triple">Triple</option>
                <option value="Four-Sharing">Four-Sharing</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-semibold text-[#242824]">Rent (₹/mo)</label>
                <input
                  type="number"
                  value={newRent}
                  onChange={(e) => setNewRent(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242824]">Food (₹/mo)</label>
                <input
                  type="number"
                  value={newFood}
                  onChange={(e) => setNewFood(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242824]">Deposit (₹)</label>
                <input
                  type="number"
                  value={newDeposit}
                  onChange={(e) => setNewDeposit(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242824]">Total Beds</label>
                <input
                  type="number"
                  min={1}
                  value={newTotalBeds}
                  onChange={(e) => setNewTotalBeds(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824]"
                />
              </div>
            </div>

            <Button type="submit" fullWidth>
              Add Room Type
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
