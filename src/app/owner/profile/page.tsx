'use client';

import React, { useState } from 'react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { CheckCircle2, LogOut, User } from 'lucide-react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';

export default function OwnerProfilePage() {
  const { profile, user, updateProfile, signOut } = useAuth();
  const [draft, setDraft] = useState<{
    name?: string;
    phone?: string;
    city?: string;
  }>({});
  const name = draft.name ?? profile?.name ?? '';
  const phone = draft.phone ?? profile?.phone ?? '';
  const city = draft.city ?? profile?.city ?? 'Vijayapura';
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanCity = city.trim();
    await updateProfile({
      name: cleanName,
      phone: cleanPhone,
      city: cleanCity,
      profileCompleted: true,
    });
    if (user && db) {
      const ownerProfileRef = doc(db, 'owner_profiles', user.uid);
      const existing = await getDoc(ownerProfileRef);
      const now = new Date().toISOString();
      if (existing.exists()) {
        await updateDoc(ownerProfileRef, {
          ownerName: cleanName || profile?.name || 'Property Owner',
          phone: cleanPhone,
          city: cleanCity,
          profileCompleted: true,
          updatedAt: now,
        });
      } else {
        await setDoc(ownerProfileRef, {
          uid: user.uid,
          ownerName: cleanName || profile?.name || 'Property Owner',
          businessName: `${cleanName || 'Owner'} Properties`,
          email: profile?.email || user.email || '',
          phone: cleanPhone,
          city: cleanCity,
          profileCompleted: true,
          verificationStatus: 'Pending',
          createdAt: now,
        });
      }
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#174B3B] text-white">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-extrabold text-[#242824]">
              Owner Profile &amp; Contact
            </h1>
            <p className="text-xs text-[#777F79]">
              {profile?.email || user?.email} • Verified Partner Role
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#242824]">Owner Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#242824]">Contact Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#242824]">Primary City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setDraft((d) => ({ ...d, city: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
              />
            </div>
          </div>

          {saved && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#174B3B]">
              <CheckCircle2 className="h-4 w-4" /> Profile updated!
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" variant="secondary">Save Profile</Button>
            <Button type="button" variant="outline" onClick={signOut}>
              <LogOut className="h-4 w-4" /> Sign Out
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
