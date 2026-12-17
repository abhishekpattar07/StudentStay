'use client';

import React, { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CopyCheck,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { detectDuplicateProperties } from '@/lib/intelligence';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function AdminConsolePage() {
  const { properties, reports, setVerificationStatus, resolveReport } =
    useApp();

  const duplicates = useMemo(
    () => detectDuplicateProperties(properties),
    [properties]
  );

  return (
    <div className="space-y-8 pb-16">
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
          <ShieldCheck className="h-6 w-6 text-[#174B3B]" />
          Admin Trust &amp; Verification Console
        </h1>
        <p className="mt-1 text-sm text-[#777F79]">
          Verify owner identities &amp; property evidence, detect duplicate
          listings, and moderate suspicious reports.
        </p>
      </div>

      {/* Verification Queue */}
      <section className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <h2 className="font-heading text-lg font-bold text-[#242824]">
          Property &amp; Owner Verification Queue ({properties.length})
        </h2>
        <div className="mt-4 space-y-3">
          {properties.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4"
            >
              <div>
                <div className="font-heading font-bold text-[#242824]">
                  {p.name}
                </div>
                <div className="text-xs text-[#777F79]">
                  Owner: {p.ownerName} ({p.ownerPhone}) • {p.locality}, {p.city}
                </div>
                {p.verificationNotes && (
                  <div className="mt-1 text-xs text-[#777F79]">
                    Evidence: {p.verificationNotes}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    p.verificationStatus === 'Verified'
                      ? 'forest'
                      : p.verificationStatus === 'Flagged'
                      ? 'danger'
                      : 'amber'
                  }
                >
                  {p.verificationStatus}
                </Badge>
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    setVerificationStatus(
                      p.id,
                      'Verified',
                      'Verified by Admin Trust Team'
                    )
                  }
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verify
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    setVerificationStatus(
                      p.id,
                      'Flagged',
                      'Flagged for manual audit'
                    )
                  }
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Flag
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Suspicious Reports */}
        <section className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#242824]">
            <AlertTriangle className="h-5 w-5 text-rose-500" />
            Suspicious Listing Reports ({reports.length})
          </h2>
          <div className="mt-4 space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#242824]">
                    {r.propertyName}
                  </span>
                  <Badge variant="neutral">{r.status}</Badge>
                </div>
                <p className="mt-1.5 text-[#242824]">{r.reason}</p>
                <div className="mt-1 text-[#777F79]">
                  Reported by {r.reportedBy} on {r.createdAt}
                </div>
                {r.status === 'Open' && (
                  <div className="mt-3 flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => resolveReport(r.id, 'Resolved')}
                    >
                      Mark Resolved
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => resolveReport(r.id, 'Dismissed')}
                    >
                      Dismiss
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Duplicate Detection */}
        <section className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#242824]">
            <CopyCheck className="h-5 w-5 text-[#174B3B]" />
            Duplicate Listing Detector
          </h2>
          <div className="mt-4">
            {duplicates.length === 0 ? (
              <div className="rounded-2xl border border-[#174B3B]/20 bg-[#174B3B]/8 p-4 text-xs font-medium text-[#10372C]">
                No duplicate listings detected across {properties.length}{' '}
                active properties.
              </div>
            ) : (
              <div className="space-y-3">
                {duplicates.map((d, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#E87932]/40 bg-[#E87932]/12 p-4 text-xs text-[#C65D24]"
                  >
                    <div className="font-bold">
                      Potential Duplicate: {d.pair[0].name} &amp;{' '}
                      {d.pair[1].name}
                    </div>
                    <div className="mt-1">{d.reason}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
