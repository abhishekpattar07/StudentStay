'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  IndianRupee,
  PlusCircle,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import {
  getScopedOwnerItems,
  getScopedOwnerProperties,
} from '@/lib/intelligence';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface TenantItem {
  id: string;
  name: string;
  propertyName: string;
  bedLabel: string;
  monthlyRent: number;
  rentStatus: 'Paid' | 'Pending';
  lastPaidDate?: string;
}

interface MaintenanceItem {
  id: string;
  propertyName: string;
  issue: string;
  status: 'Open' | 'Resolved';
}

interface StaffItem {
  id: string;
  name: string;
  role: string;
  phone: string;
}

export default function OwnerTenantsPage() {
  const { properties, bookings } = useApp();
  const { user } = useAuth();
  const userUid = user?.uid;

  const ownerProperties = useMemo(
    () => getScopedOwnerProperties(properties, userUid),
    [properties, userUid]
  );
  const ownerPropIds = useMemo(
    () => new Set(ownerProperties.map((p) => p.id)),
    [ownerProperties]
  );
  const ownerBookings = useMemo(
    () => getScopedOwnerItems(bookings, ownerPropIds, userUid),
    [bookings, ownerPropIds, userUid]
  );

  // Derive active tenants from confirmed bookings + allow owner to add tenants
  const [customTenants, setCustomTenants] = useState<TenantItem[]>([]);
  const [paidIds, setPaidIds] = useState<Record<string, string>>({});

  const [tName, setTName] = useState('');
  const [tProp, setTProp] = useState(ownerProperties[0]?.name ?? '');
  const [tBed, setTBed] = useState('');
  const [tRent, setTRent] = useState(6500);

  const [maintenance, setMaintenance] = useState<MaintenanceItem[]>([]);
  const [newIssue, setNewIssue] = useState('');

  const [staff, setStaff] = useState<StaffItem[]>([]);
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('Warden');
  const [staffPhone, setStaffPhone] = useState('');

  const confirmedTenants: TenantItem[] = ownerBookings
    .filter((b) => b.status === 'Confirmed')
    .map((b) => ({
      id: b.id,
      name: b.studentName,
      propertyName: b.propertyName,
      bedLabel: b.allocatedBedLabel || b.sharing,
      monthlyRent: b.monthlyRent,
      rentStatus: paidIds[b.id] ? 'Paid' : 'Pending',
      lastPaidDate: paidIds[b.id],
    }));

  const allTenants = [...confirmedTenants, ...customTenants];

  const handleAddTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tName.trim() || !tBed.trim()) return;
    setCustomTenants((prev) => [
      {
        id: `ten-${Date.now()}`,
        name: tName.trim(),
        propertyName: tProp || ownerProperties[0]?.name || 'My Property',
        bedLabel: tBed.trim(),
        monthlyRent: tRent,
        rentStatus: 'Pending',
      },
      ...prev,
    ]);
    setTName('');
    setTBed('');
  };

  const markPaid = (id: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setPaidIds((prev) => ({ ...prev, [id]: today }));
    setCustomTenants((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, rentStatus: 'Paid', lastPaidDate: today } : t
      )
    );
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
          <Users className="h-6 w-6 text-[#174B3B]" />
          Tenants, Rent &amp; Operations
        </h1>
        <p className="mt-1 text-sm text-[#777F79]">
          Track active residents, monthly rent payments, maintenance tasks, and
          property staff.
        </p>
      </div>

      {/* Tenants & Rent Tracking */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm lg:col-span-8">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#242824]">
            <IndianRupee className="h-5 w-5 text-[#174B3B]" />
            Active Tenants &amp; Rent Status ({allTenants.length})
          </h2>

          {allTenants.length === 0 ? (
            <p className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4 text-xs text-[#777F79]">
              Confirm a booking or add a resident on the right to start tracking
              monthly rent payments.
            </p>
          ) : (
            <div className="space-y-3">
              {allTenants.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#242824]">{t.name}</div>
                    <div className="text-[#777F79]">
                      {t.propertyName} • Bed: {t.bedLabel} • ₹
                      {t.monthlyRent.toLocaleString('en-IN')}/mo
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={t.rentStatus === 'Paid' ? 'forest' : 'amber'}
                    >
                      {t.rentStatus}
                      {t.lastPaidDate ? ` (${t.lastPaidDate})` : ''}
                    </Badge>
                    {t.rentStatus === 'Pending' && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => markPaid(t.id)}
                      >
                        Record Payment
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Tenant Form */}
        <form
          onSubmit={handleAddTenant}
          className="h-fit space-y-3 rounded-3xl border border-[#E9EAE6] bg-white p-5 shadow-sm lg:col-span-4"
        >
          <h3 className="flex items-center gap-1.5 font-heading text-base font-bold text-[#242824]">
            <PlusCircle className="h-4 w-4 text-[#174B3B]" />
            Add Resident
          </h3>
          <input
            type="text"
            required
            placeholder="Student Name"
            value={tName}
            onChange={(e) => setTName(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824]"
          />
          <select
            value={tProp}
            onChange={(e) => setTProp(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824]"
          >
            {properties.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Bed Label (e.g. R102-B2)"
            value={tBed}
            onChange={(e) => setTBed(e.target.value)}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824]"
          />
          <input
            type="number"
            placeholder="Monthly Rent (₹)"
            value={tRent}
            onChange={(e) => setTRent(Number(e.target.value))}
            className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824]"
          />
          <Button type="submit" fullWidth size="sm">
            Add to Roster
          </Button>
        </form>
      </div>

      {/* Maintenance & Staff */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#242824]">
            <Wrench className="h-5 w-5 text-[#174B3B]" />
            Maintenance Requests
          </h2>
          <div className="mt-4 space-y-2.5">
            {maintenance.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 text-xs"
              >
                <div>
                  <div className="font-bold text-[#242824]">{m.issue}</div>
                  <div className="text-[#777F79]">{m.propertyName}</div>
                </div>
                {m.status === 'Open' ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setMaintenance((prev) =>
                        prev.map((x) =>
                          x.id === m.id ? { ...x, status: 'Resolved' } : x
                        )
                      )
                    }
                  >
                    Mark Resolved
                  </Button>
                ) : (
                  <Badge variant="forest">
                    <CheckCircle2 className="h-3 w-3" /> Resolved
                  </Badge>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <input
              type="text"
              placeholder="Log maintenance issue..."
              value={newIssue}
              onChange={(e) => setNewIssue(e.target.value)}
              className="flex-1 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs text-[#242824]"
            />
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (!newIssue.trim()) return;
                setMaintenance((prev) => [
                  {
                    id: `mnt-${Date.now()}`,
                    propertyName: properties[0]?.name ?? 'Property',
                    issue: newIssue.trim(),
                    status: 'Open',
                  },
                  ...prev,
                ]);
                setNewIssue('');
              }}
            >
              Add
            </Button>
          </div>
        </section>

        <section className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#242824]">
            <UserCheck className="h-5 w-5 text-[#174B3B]" />
            Staff &amp; Wardens
          </h2>
          <div className="mt-4 space-y-2.5">
            {staff.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 text-xs"
              >
                <div>
                  <div className="font-bold text-[#242824]">{s.name}</div>
                  <div className="text-[#777F79]">
                    {s.role} • {s.phone}
                  </div>
                </div>
                <Badge variant="sage">Active</Badge>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Staff Name"
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#242824]"
            />
            <input
              type="text"
              placeholder="Role (Warden)"
              value={staffRole}
              onChange={(e) => setStaffRole(e.target.value)}
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#242824]"
            />
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (!staffName.trim()) return;
                setStaff((prev) => [
                  ...prev,
                  {
                    id: `st-${Date.now()}`,
                    name: staffName.trim(),
                    role: staffRole.trim() || 'Staff',
                    phone: staffPhone || '+91 98000 00000',
                  },
                ]);
                setStaffName('');
                setStaffPhone('');
              }}
            >
              Add Staff
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
