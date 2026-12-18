'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Save, ShieldAlert } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { canManageProperty } from '@/lib/intelligence';
import { MultiPhotoUploader } from '@/components/MultiPhotoUploader';
import { Button } from '@/components/ui/Button';
import { LoadingSkeleton } from '@/components/ui/States';
import {
  Facility,
  GenderType,
  ListingStatus,
  PropertyType,
} from '@/types/studentstay';

const ALL_FACILITIES: Facility[] = [
  'Wi-Fi',
  'Laundry',
  'AC',
  'CCTV',
  'Parking',
  'Power Backup',
  'Study Room',
  '24x7 Water',
  'Biometric Entry',
];

export default function EditPropertyPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { properties, propertiesLoading, updateProperty } = useApp();
  const { user } = useAuth();

  const property = properties.find((p) => p.id === params.id);

  const [name, setName] = useState(property?.name ?? '');
  const [type, setType] = useState<PropertyType>(property?.type ?? 'PG');
  const [gender, setGender] = useState<GenderType>(property?.gender ?? 'Boys');
  const [city, setCity] = useState(property?.city ?? '');
  const [locality, setLocality] = useState(property?.locality ?? '');
  const [address, setAddress] = useState(property?.address ?? '');
  const [pincode, setPincode] = useState(property?.pincode ?? '');
  const [description, setDescription] = useState(property?.description ?? '');
  const [foodAvailable, setFoodAvailable] = useState(
    property?.foodAvailable ?? true
  );
  const [facilities, setFacilities] = useState<Facility[]>(
    property?.facilities ?? []
  );
  const [rulesText, setRulesText] = useState(
    (property?.rules ?? []).join('\n')
  );
  const [photos, setPhotos] = useState<string[]>(property?.photos ?? []);
  const [listingStatus, setListingStatus] = useState<ListingStatus>(
    property?.listingStatus ?? 'Active'
  );
  const [savedToast, setSavedToast] = useState(false);

  if (!property) {
    if (propertiesLoading) {
      return (
        <div className="py-8">
          <LoadingSkeleton rows={4} />
        </div>
      );
    }
    return (
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-8 text-center">
        <p className="text-sm text-[#777F79]">Property not found.</p>
        <Link
          href="/owner/properties"
          className="mt-3 inline-block text-xs font-bold text-[#174B3B] underline"
        >
          Back to My Properties
        </Link>
      </div>
    );
  }

  // Strict ownership check: only the respective owner may edit their own property
  const isForeignOwned = !canManageProperty(property, user?.uid);

  if (isForeignOwned) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-rose-200 bg-white p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
        <h1 className="mt-3 font-heading text-lg font-bold text-[#242824]">
          Access Denied
        </h1>
        <p className="mt-1 text-xs text-[#777F79]">
          You can only edit properties owned by your account.
        </p>
        <Link href="/owner/properties" className="mt-4 inline-block">
          <Button size="sm">Return to My Properties</Button>
        </Link>
      </div>
    );
  }

  const toggleFacility = (fac: Facility) => {
    setFacilities((prev) =>
      prev.includes(fac) ? prev.filter((f) => f !== fac) : [...prev, fac]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProperty(property.id, {
      name: name.trim(),
      type,
      gender,
      city: city.trim(),
      locality: locality.trim(),
      address: address.trim(),
      pincode: pincode.trim(),
      description: description.trim(),
      foodAvailable,
      facilities,
      rules: rulesText
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean),
      photos: photos.length > 0 ? photos : property.photos,
      listingStatus,
    });
    setSavedToast(true);
    setTimeout(() => {
      router.push('/owner/properties');
    }, 800);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-12">
      <Link
        href="/owner/properties"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#777F79] hover:text-[#174B3B]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to My Properties
      </Link>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-extrabold text-[#242824]">
            Edit Property
          </h1>
          <select
            value={listingStatus}
            onChange={(e) => setListingStatus(e.target.value as ListingStatus)}
            className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs font-bold text-[#174B3B]"
          >
            <option value="Active">Status: Active</option>
            <option value="Draft">Status: Draft</option>
            <option value="Paused">Status: Paused</option>
            <option value="Full">Status: Fully Occupied</option>
            <option value="Archived">Status: Archived</option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#242824]">Property Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#242824]">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as PropertyType)}
              className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
            >
              <option value="PG">PG</option>
              <option value="Hostel">Hostel</option>
              <option value="Co-living">Co-living</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#242824]">Accommodation For</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as GenderType)}
              className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
            >
              <option value="Boys">Boys</option>
              <option value="Girls">Girls</option>
              <option value="Co-living">Co-living</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#242824]">City</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#242824]">PIN Code</label>
            <input
              type="text"
              required
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#242824]">Locality</label>
            <input
              type="text"
              required
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#242824]">Full Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#242824]">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
            />
          </div>

          <div className="sm:col-span-2">
            <MultiPhotoUploader
              photos={photos}
              onChange={setPhotos}
              maxPhotos={6}
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#242824]">
            <input
              type="checkbox"
              checked={foodAvailable}
              onChange={(e) => setFoodAvailable(e.target.checked)}
              className="accent-[#174B3B]"
            />
            Food / Meals Available
          </label>
        </div>

        <div>
          <div className="mb-2 text-xs font-semibold text-[#242824]">Facilities</div>
          <div className="flex flex-wrap gap-2">
            {ALL_FACILITIES.map((fac) => {
              const active = facilities.includes(fac);
              return (
                <button
                  key={fac}
                  type="button"
                  onClick={() => toggleFacility(fac)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'border-[#174B3B] bg-[#174B3B] text-white'
                      : 'border-[#E9EAE6] bg-[#FAF7F0] text-[#777F79]'
                  }`}
                >
                  {fac}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#242824]">
            House Rules (one per line)
          </label>
          <textarea
            rows={3}
            value={rulesText}
            onChange={(e) => setRulesText(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
          />
        </div>

        {savedToast && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#174B3B]">
            <CheckCircle2 className="h-4 w-4" /> Changes saved!
          </div>
        )}

        <div className="flex gap-3">
          <Button type="submit">
            <Save className="h-4 w-4" /> Save Changes
          </Button>
          <Link href={`/owner/rooms?property=${property.id}`}>
            <Button type="button" variant="secondary">
              Manage Rooms &amp; Beds →
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
