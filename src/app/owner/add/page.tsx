'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { addDoc, collection, doc, getDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  PlusCircle,
  Save,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { isSafeHttpsUrl } from '@/lib/intelligence';
import { MultiPhotoUploader } from '@/components/MultiPhotoUploader';
import { Button } from '@/components/ui/Button';
import {
  Facility,
  GenderType,
  ListingStatus,
  PropertyType,
  SharingType,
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

const STEPS = [
  '1. Basic Info',
  '2. Location',
  '3. Rooms & Pricing',
  '4. Amenities & Food',
  '5. Photos & Video',
  '6. Rules & Verification',
  '7. Preview & Publish',
];

export default function AddPropertyWizardPage() {
  const router = useRouter();
  const { addProperty } = useApp();
  const { user, profile } = useAuth();

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [type, setType] = useState<PropertyType>('PG');
  const [description, setDescription] = useState('');
  const [ownerNameInput, setOwnerNameInput] = useState<string | null>(null);
  const [ownerPhoneInput, setOwnerPhoneInput] = useState<string | null>(null);
  const ownerName = ownerNameInput ?? profile?.name ?? '';
  const ownerPhone = ownerPhoneInput ?? profile?.phone ?? '';

  const [stateName, setStateName] = useState('Karnataka');
  const [city, setCity] = useState('Vijayapura');
  const [locality, setLocality] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');

  const [gender, setGender] = useState<GenderType>('Boys');
  const [sharing, setSharing] = useState<SharingType>('Double');
  const [monthlyRent, setMonthlyRent] = useState(5500);
  const [foodCharge, setFoodCharge] = useState(1800);
  const [securityDeposit, setSecurityDeposit] = useState(6000);
  const [totalBeds, setTotalBeds] = useState(16);

  const [facilities, setFacilities] = useState<Facility[]>([
    'Wi-Fi',
    'CCTV',
    '24x7 Water',
  ]);
  const [foodAvailable, setFoodAvailable] = useState(true);
  const [photos, setPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
  ]);
  const [videoUrl, setVideoUrl] = useState('');
  const [rulesText, setRulesText] = useState(
    'Student ID mandatory\nGate closes at 10:30 PM'
  );
  const [verificationDocRef, setVerificationDocRef] = useState('');
  const [validationError, setValidationError] = useState('');
  const [publishing, setPublishing] = useState(false);

  const toggleFacility = (fac: Facility) => {
    setFacilities((prev) =>
      prev.includes(fac) ? prev.filter((f) => f !== fac) : [...prev, fac]
    );
  };

  const handleStepNext = () => {
    setValidationError('');
    if (step === 0 && !name.trim()) {
      setValidationError('Please enter the property name.');
      return;
    }
    if (step === 1 && (!city.trim() || !locality.trim() || !pincode.trim())) {
      setValidationError('Please fill City, Locality, and PIN Code.');
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const submitListing = async (listingStatus: ListingStatus) => {
    setValidationError('');
    if (!user) {
      setValidationError('Please sign in with an Owner account to publish listings.');
      return;
    }
    const cleanName = name.trim();
    if (cleanName.length < 2 || cleanName.length > 120) {
      setValidationError('Property Name must be between 2 and 120 characters.');
      return;
    }
    if (!city.trim() || !locality.trim() || !pincode.trim()) {
      setValidationError('Property Name, City, Locality, and PIN Code are required.');
      return;
    }
    const cleanPhone = (ownerPhone.trim() || '+91 98000 00000').slice(0, 20);
    if (cleanPhone.length < 5) {
      setValidationError('Owner contact phone must be at least 5 characters.');
      return;
    }
    const cleanPincode = pincode.replace(/\D/g, '').slice(0, 10);
    if (cleanPincode.length < 4) {
      setValidationError('PIN Code must contain 4 to 10 digits.');
      return;
    }
    const safeTotalBeds = Math.round(Number(totalBeds));
    if (!Number.isFinite(safeTotalBeds) || safeTotalBeds < 1 || safeTotalBeds > 1000) {
      setValidationError('Total Available Beds must be at least 1.');
      return;
    }
    const safeMonthlyRent = Math.max(0, Math.min(200000, Math.round(Number(monthlyRent) || 0)));
    const safeFoodCharge = Math.max(0, Math.min(100000, Math.round(Number(foodCharge) || 0)));
    const safeDeposit = Math.max(0, Math.min(500000, Math.round(Number(securityDeposit) || 0)));

    const trimmedVideo = videoUrl.trim();
    if (trimmedVideo && (!isSafeHttpsUrl(trimmedVideo) || trimmedVideo.length > 1000)) {
      setValidationError('Video tour URL must start with https:// and be under 1000 characters.');
      return;
    }
    setPublishing(true);

    const safeRules = rulesText
      .split('\n')
      .map((r) => r.trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 10);

    const payload = {
      name: cleanName,
      ownerId: user.uid,
      ownerName: (ownerName.trim() || 'Property Owner').slice(0, 100),
      ownerPhone: cleanPhone,
      type,
      gender,
      city: city.trim().slice(0, 80),
      state: stateName.trim().slice(0, 80),
      locality: locality.trim().slice(0, 120),
      address: (
        address.trim() || `${locality.trim()}, ${city.trim()}, ${stateName}`
      ).slice(0, 250),
      pincode: cleanPincode,
      lat: 16.8302,
      lng: 75.71,
      nearbyCollegeIds: [],
      description: (
        description.trim() ||
        `Student-friendly ${gender} ${type} located in ${locality}, ${city}.`
      ).slice(0, 2000),
      foodAvailable,
      mealTypes: foodAvailable
        ? (['Veg', 'South Indian'] as ('Veg' | 'South Indian')[])
        : [],
      facilities: facilities.slice(0, 10),
      rules: safeRules,
      photos:
        photos.length > 0
          ? photos
          : [
              'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
            ],
      ...(trimmedVideo ? { videoUrl: trimmedVideo } : {}),
      roomTypes: [
        {
          id: `rm-${Date.now()}`,
          sharing,
          monthlyRent: safeMonthlyRent,
          foodCharge: foodAvailable ? safeFoodCharge : 0,
          electricityCharge: 300,
          maintenanceCharge: 200,
          otherCharges: 0,
          securityDeposit: safeDeposit,
          totalBeds: safeTotalBeds,
          availableBeds: safeTotalBeds,
          maintenanceBeds: 0,
        },
      ],
      listingStatus,
      // Owners cannot falsely self-verify properties
      verificationStatus: 'Pending' as const,
      verificationNotes: (verificationDocRef.trim()
        ? `Private doc ref submitted (${verificationDocRef.trim()}) — awaiting Admin review`
        : 'Submitted via Owner Wizard — awaiting verification'
      ).slice(0, 500),
      createdAt: new Date().toISOString(),
    };

    let createdId: string | undefined;
    if (isFirebaseConfigured && db && user) {
      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        const dbRole = userSnap.exists()
          ? String(userSnap.data()?.role ?? 'none')
          : 'missing';
        if (dbRole !== 'owner' && dbRole !== 'admin') {
          setValidationError(
            `Cannot publish listing: your account (${user.email || user.uid}) has Firestore role "${dbRole}" instead of "owner". Please sign out and register a new Property Owner account on Register Property Account.`
          );
          setPublishing(false);
          return;
        }

        const httpsPhotos = payload.photos
          .filter((u) => isSafeHttpsUrl(u) && u.length <= 1000)
          .slice(0, 10);
        const firestorePhotos =
          httpsPhotos.length > 0
            ? httpsPhotos
            : [
                'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
              ];
        const cleanPayload = {
          ...payload,
          photos: firestorePhotos,
          reviews: [],
          viewCount: 0,
          lastAvailabilityUpdate: 'Just now',
          createdAt: new Date().toISOString().slice(0, 19) + 'Z',
        };
        const ref = await addDoc(collection(db, 'properties'), cleanPayload);
        createdId = ref.id;
      } catch (err: unknown) {
        const code =
          typeof err === 'object' && err && 'code' in err
            ? String((err as { code?: string }).code)
            : '';
        const msg = err instanceof Error ? err.message : String(err);
        const diag = `role=${profile?.role ?? 'unknown'}, nameLen=${cleanName.length}, phoneLen=${cleanPhone.length}, pin=${cleanPincode}, beds=${safeTotalBeds}, rent=${safeMonthlyRent}, rules=${safeRules.length}, facs=${payload.facilities.length}`;
        setValidationError(
          code === 'permission-denied'
            ? `Database permission denied (${msg}). Details: [${diag}]. Ensure Firestore rules from firestore.rules are published on database "${process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || '(default)'}".`
            : `Failed to publish listing (${code || 'error'}: ${msg}).`
        );
        setPublishing(false);
        return;
      }
    }

    addProperty(payload, createdId);

    setPublishing(false);
    router.push('/owner/properties');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-16">
      <div className="flex items-center justify-between">
        <Link
          href="/owner/properties"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#777F79] hover:text-[#174B3B]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to My Properties
        </Link>
        <span className="rounded-full bg-[#174B3B]/10 px-3 py-1 text-xs font-bold text-[#174B3B]">
          Step {step + 1} of {STEPS.length}
        </span>
      </div>

      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-6 shadow-sm">
        <h1 className="font-heading text-2xl font-extrabold text-[#242824]">
          {STEPS[step]}
        </h1>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition ${
                idx <= step ? 'bg-[#174B3B]' : 'bg-[#E9EAE6]'
              }`}
              aria-label={label}
            />
          ))}
        </div>

        {validationError && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {validationError}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {step === 0 && (
            <>
              <div>
                <label className="text-xs font-semibold text-[#242824]">Property Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Vidya Sagar Boys PG"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['PG', 'Hostel', 'Co-living'] as PropertyType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`rounded-xl border py-2.5 text-xs font-bold ${
                      type === t
                        ? 'border-[#174B3B] bg-[#174B3B] text-white'
                        : 'border-[#E9EAE6] bg-[#FAF7F0] text-[#777F79]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Owner Full Name"
                  value={ownerName}
                  onChange={(e) => setOwnerNameInput(e.target.value)}
                  className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                />
                <input
                  type="tel"
                  placeholder="Owner Contact (+91...)"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhoneInput(e.target.value)}
                  className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Describe proximity to colleges, atmosphere, and highlights..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
              />
            </>
          )}

          {step === 1 && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-[#242824]">State</label>
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#242824]">City *</label>
                  <input
                    type="text"
                    placeholder="e.g. Vijayapura"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#242824]">PIN Code *</label>
                  <input
                    type="text"
                    placeholder="e.g. 586103"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242824]">Locality / Area *</label>
                <input
                  type="text"
                  placeholder="e.g. Ashram Road, Koramangala"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#242824]">Full Street Address</label>
                <input
                  type="text"
                  placeholder="Plot / House no., Landmark"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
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
                  <label className="text-xs font-semibold text-[#242824]">Primary Room Sharing</label>
                  <select
                    value={sharing}
                    onChange={(e) => setSharing(e.target.value as SharingType)}
                    className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                  >
                    <option value="Single">Single</option>
                    <option value="Double">Double</option>
                    <option value="Triple">Triple</option>
                    <option value="Four-Sharing">Four-Sharing</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#242824]">Monthly Rent (₹)</label>
                  <input
                    type="number"
                    value={monthlyRent}
                    onChange={(e) => setMonthlyRent(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#242824]">Security Deposit (₹)</label>
                  <input
                    type="number"
                    value={securityDeposit}
                    onChange={(e) => setSecurityDeposit(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#242824]">Monthly Food Charge (₹)</label>
                  <input
                    type="number"
                    value={foodCharge}
                    onChange={(e) => setFoodCharge(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#242824]">Total Available Beds</label>
                  <input
                    type="number"
                    value={totalBeds}
                    onChange={(e) => setTotalBeds(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                  />
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <label className="flex items-center gap-2 rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-3.5 text-sm font-semibold text-[#242824]">
                <input
                  type="checkbox"
                  checked={foodAvailable}
                  onChange={(e) => setFoodAvailable(e.target.checked)}
                  className="h-4 w-4 accent-[#174B3B]"
                />
                Meals / Food Included or Available
              </label>

              <div>
                <div className="mb-2 text-xs font-semibold text-[#242824]">Select Facilities</div>
                <div className="flex flex-wrap gap-2">
                  {ALL_FACILITIES.map((fac) => {
                    const active = facilities.includes(fac);
                    return (
                      <button
                        key={fac}
                        type="button"
                        onClick={() => toggleFacility(fac)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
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
            </>
          )}

          {step === 4 && (
            <>
              <MultiPhotoUploader
                photos={photos}
                onChange={setPhotos}
                maxPhotos={6}
              />
              <div>
                <label className="text-xs font-semibold text-[#242824]">
                  Walkthrough Video URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                />
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div>
                <label className="text-xs font-semibold text-[#242824]">
                  House Rules (one per line)
                </label>
                <textarea
                  rows={4}
                  value={rulesText}
                  onChange={(e) => setRulesText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824]"
                />
              </div>
              <div className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#242824]">
                  <FileText className="h-4 w-4 text-[#174B3B]" />
                  Verification Evidence (Private — Admin Only)
                </div>
                <p className="mt-1 text-[11px] text-[#777F79]">
                  Provide municipal trade license number or utility bill
                  reference. Verification is reviewed independently by Admin.
                </p>
                <input
                  type="text"
                  placeholder="e.g. Municipal License # / Electricity Bill Consumer ID"
                  value={verificationDocRef}
                  onChange={(e) => setVerificationDocRef(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#E9EAE6] bg-white px-3 py-2 text-xs text-[#242824]"
                />
              </div>
            </>
          )}

          {step === 6 && (
            <div className="space-y-3 rounded-2xl border border-[#174B3B]/20 bg-[#FAF7F0] p-4 text-sm text-[#242824]">
              <div className="flex items-center gap-2 font-bold text-[#174B3B]">
                <CheckCircle2 className="h-5 w-5" />
                Preview Listing Before Publishing
              </div>
              <div>
                <b>Property:</b> {name || '(Missing name)'} ({gender} • {type})
              </div>
              <div>
                <b>Location:</b> {locality || '(Missing locality)'}, {city} –{' '}
                {pincode || '(Missing PIN)'}
              </div>
              <div>
                <b>Pricing:</b> ₹{monthlyRent.toLocaleString('en-IN')}/mo rent •
                Deposit ₹{securityDeposit.toLocaleString('en-IN')} • {totalBeds}{' '}
                beds ({sharing})
              </div>
              <div>
                <b>Amenities:</b> {facilities.join(', ')}
              </div>
              <div className="text-xs text-[#777F79]">
                Note: All new listings enter <b>Pending Verification</b> until
                verified by platform trust checks.
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E9EAE6] pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="h-4 w-4" /> Previous
          </Button>

          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={handleStepNext}>
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={publishing}
                onClick={() => submitListing('Draft')}
              >
                <Save className="h-4 w-4" /> Save Draft
              </Button>
              <Button
                type="button"
                disabled={publishing}
                onClick={() => submitListing('Active')}
              >
                <PlusCircle className="h-4 w-4" />
                {publishing ? 'Submitting...' : 'Submit & Publish Free'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
