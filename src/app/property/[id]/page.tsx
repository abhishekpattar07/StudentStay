'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  BedDouble,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  GitCompare,
  GraduationCap,
  Heart,
  IndianRupee,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { translations } from '@/lib/i18n';
import {
  calculateDistanceKm,
  calculateTrueMonthlyCost,
} from '@/lib/intelligence';
import { TurnstileWidget } from '@/components/TurnstileWidget';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingSkeleton } from '@/components/ui/States';

const PropertyMap = dynamic(() => import('@/components/PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] text-xs text-[#777F79]">
      Loading map location...
    </div>
  ),
});

type DetailTab = 'about' | 'rooms' | 'location' | 'reviews';
type ContactMode = 'enquiry' | 'booking';

function formatPhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export default function PropertyDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    language,
    colleges,
    properties,
    propertiesLoading,
    savedIds,
    toggleSaved,
    compareIds,
    toggleCompare,
    recordView,
    addEnquiry,
    addBookingRequest,
    addReview,
    addReport,
  } = useApp();
  const { profile } = useAuth();
  const t = translations[language];

  const property = properties.find((p) => p.id === params.id);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<DetailTab>('about');
  const [contactMode, setContactMode] = useState<ContactMode>('enquiry');

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [studentNameInput, setStudentNameInput] = useState<string | null>(null);
  const [studentPhoneInput, setStudentPhoneInput] = useState<string | null>(
    null
  );
  const [collegeNameInput, setCollegeNameInput] = useState<string | null>(null);
  const [budget, setBudget] = useState('');
  const [moveInDate, setMoveInDate] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [message, setMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [enquiryError, setEnquiryError] = useState('');
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquirySent, setEnquirySent] = useState(false);
  const [bookingSent, setBookingSent] = useState(false);

  const [reviewComment, setReviewComment] = useState('');
  const [reviewerNameInput, setReviewerNameInput] = useState<string | null>(
    null
  );
  const [reviewRating, setReviewRating] = useState(4.5);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const studentName = studentNameInput ?? profile?.name ?? '';
  const studentPhone = studentPhoneInput ?? profile?.phone ?? '';
  const collegeName = collegeNameInput ?? profile?.college ?? '';
  const reviewerName = reviewerNameInput ?? profile?.name ?? '';

  useEffect(() => {
    if (property?.id) {
      recordView(property.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [property?.id]);

  const nearbyColleges = useMemo(() => {
    if (!property) return [];
    return colleges
      .map((c) => ({
        college: c,
        distanceKm: calculateDistanceKm(
          property.lat,
          property.lng,
          c.lat,
          c.lng
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 4);
  }, [property, colleges]);

  if (!property) {
    if (propertiesLoading) {
      return (
        <div className="py-8">
          <LoadingSkeleton rows={4} />
        </div>
      );
    }
    return (
      <div className="rounded-3xl border border-[#E9EAE6] bg-white p-10 text-center">
        <p className="text-sm text-[#777F79]">Property not found.</p>
        <Link
          href="/search"
          className="mt-4 inline-block text-sm font-semibold text-[#E87932] hover:underline"
        >
          ← Back to Search Stays
        </Link>
      </div>
    );
  }

  const photos =
    property.photos.length > 0
      ? property.photos
      : [
          'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80',
        ];
  const currentPhoto = photos[Math.min(activePhotoIndex, photos.length - 1)];

  const isSaved = savedIds.includes(property.id);
  const isCompared = compareIds.includes(property.id);
  const activeRoom =
    property.roomTypes.find((r) => r.id === selectedRoomId) ??
    property.roomTypes[0];
  const cost = activeRoom ? calculateTrueMonthlyCost(activeRoom) : null;
  const totalVacantBeds = property.roomTypes.reduce(
    (sum, r) => sum + r.availableBeds,
    0
  );

  const safeReviews = Array.isArray(property.reviews) ? property.reviews : [];
  const avgRating =
    safeReviews.length > 0
      ? (
          safeReviews.reduce((sum, r) => sum + r.cleanliness, 0) /
          safeReviews.length
        ).toFixed(1)
      : null;

  const isGenuinelyVerified =
    property.verificationStatus === 'Verified' && !property.isDemo;

  const whatsappDigits = formatPhoneDigits(property.ownerPhone);
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Hi ${property.ownerName}, I saw "${property.name}" (${property.locality}) on StudentStay and would like to know more about ${
      activeRoom?.sharing ?? 'room'
    } availability.`
  )}`;

  const handleEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnquiryError('');
    if (!studentName.trim() || !studentPhone.trim() || !activeRoom) {
      setEnquiryError('Please fill your name, phone number, and room type.');
      return;
    }
    if (!turnstileToken) {
      setEnquiryError('Please complete the security check before submitting.');
      return;
    }

    setEnquirySubmitting(true);
    try {
      const verifyRes = await fetch('/api/verify-turnstile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: turnstileToken }),
      });
      const verifyJson = (await verifyRes.json()) as {
        verified?: boolean;
        error?: string;
      };
      if (!verifyRes.ok || !verifyJson.verified) {
        setEnquiryError(
          verifyJson.error || 'Security verification failed. Please retry.'
        );
        return;
      }

      await addEnquiry({
        propertyId: property.id,
        propertyName: property.name,
        studentName: studentName.trim(),
        studentPhone: studentPhone.trim(),
        collegeName: collegeName.trim() || 'Independent / Student',
        sharingPreference: activeRoom.sharing,
        budget: budget ? Number(budget) : cost?.monthlyTotal,
        moveInDate: moveInDate || undefined,
        message: message.trim() || 'Interested in this accommodation.',
        visitDate: visitDate || undefined,
      });
      setEnquirySent(true);
      setMessage('');
    } catch {
      setEnquiryError('Unable to verify request right now. Please try again.');
    } finally {
      setEnquirySubmitting(false);
    }
  };

  const handleBookingRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentPhone.trim() || !activeRoom || !moveInDate) {
      return;
    }
    await addBookingRequest({
      propertyId: property.id,
      propertyName: property.name,
      sharing: activeRoom.sharing,
      moveInDate,
      monthlyRent: cost?.monthlyTotal ?? activeRoom.monthlyRent,
      securityDeposit: activeRoom.securityDeposit,
      studentName: studentName.trim(),
      studentPhone: studentPhone.trim(),
    });
    setBookingSent(true);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewComment.trim()) return;
    addReview(property.id, {
      studentName: reviewerName.trim(),
      collegeName: collegeName.trim() || 'StudentStay Resident',
      stayDuration: 'Current stay',
      cleanliness: reviewRating,
      food: reviewRating,
      internet: reviewRating,
      facilities: reviewRating,
      ownerResponsiveness: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewComment('');
  };

  const handleReport = () => {
    if (!reportReason.trim()) return;
    addReport(property.id, property.name, reportReason.trim());
    setReportSent(true);
    setReportReason('');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.name,
          text: `${property.name} in ${property.locality}, ${property.city} on StudentStay`,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard copy below
      }
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6 pb-48 lg:pb-12">
      {/* Top Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/search"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#777F79] hover:text-[#174B3B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Search
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => toggleSaved(property.id)}
          >
            <Heart
              className={`h-4 w-4 ${
                isSaved ? 'fill-[#E87932] text-[#E87932]' : 'text-[#777F79]'
              }`}
            />
            {isSaved ? 'Saved' : 'Save'}
          </Button>
          <Button
            type="button"
            variant={isCompared ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => toggleCompare(property.id)}
          >
            <GitCompare className="h-4 w-4" />
            {isCompared ? 'In Compare' : 'Compare'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleShare}
          >
            <Share2 className="h-4 w-4 text-[#174B3B]" />
            {shareCopied ? 'Link Copied!' : 'Share'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Two Columns */}
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {/* Hero Gallery with 1 / N Counter & Thumbnails */}
          <div className="overflow-hidden rounded-2xl border border-[#E9EAE6] bg-white p-3 shadow-xs">
            <div className="relative h-64 overflow-hidden rounded-xl bg-[#FAF7F0] sm:h-80">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentPhoto}
                alt={`${property.name} photo ${activePhotoIndex + 1}`}
                className="h-full w-full object-cover"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setActivePhotoIndex((i) =>
                        i === 0 ? photos.length - 1 : i - 1
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#242824] shadow-md transition hover:bg-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setActivePhotoIndex((i) =>
                        i === photos.length - 1 ? 0 : i + 1
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#242824] shadow-md transition hover:bg-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
              <div className="absolute bottom-3 right-3 rounded-full bg-[#10372C]/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                {activePhotoIndex + 1} / {photos.length}
              </div>
            </div>

            {photos.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {photos.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      idx === activePhotoIndex
                        ? 'border-[#E87932] ring-2 ring-[#E87932]/20'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${property.name} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Property Header */}
          <div className="rounded-2xl border border-[#E9EAE6] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">
                {property.gender} • {property.type}
              </Badge>
              {isGenuinelyVerified && (
                <Badge variant="forest">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t.verifiedBadge}
                </Badge>
              )}
              {property.isDemo && (
                <Badge variant="subtle">Demo Sample Listing</Badge>
              )}
              <span className="inline-flex items-center gap-1 text-xs text-[#777F79]">
                <Clock className="h-3.5 w-3.5" />
                {property.viewCount} views • {t.updatedAgo}{' '}
                {property.lastAvailabilityUpdate}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl font-extrabold text-[#242824] sm:text-3xl">
                  {property.name}
                </h1>
                <div className="mt-1.5 flex items-center gap-1.5 text-sm text-[#777F79]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#E87932]" />
                  <span>
                    {property.address}, {property.locality}, {property.city}
                    {property.state ? `, ${property.state}` : ''} –{' '}
                    {property.pincode}
                  </span>
                </div>
              </div>

              {avgRating && (
                <div className="flex items-center gap-1.5 rounded-xl bg-[#E87932]/12 px-3 py-2 text-xs font-bold text-[#C65D24]">
                  <Star className="h-4 w-4 fill-[#E87932] text-[#E87932]" />
                  <span>{avgRating}</span>
                  <span className="font-normal text-[#777F79]">
                    ({safeReviews.length} reviews)
                  </span>
                </div>
              )}
            </div>

            {cost && (
              <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-3 text-sm">
                <div>
                  <span className="text-xs text-[#777F79]">Starting Monthly</span>
                  <div className="font-heading text-xl font-extrabold text-[#E87932]">
                    ₹{cost.monthlyTotal.toLocaleString('en-IN')}
                    <span className="text-xs font-normal text-[#777F79]">
                      /month
                    </span>
                  </div>
                </div>
                <div className="hidden h-8 w-px bg-[#E9EAE6] sm:block" />
                <div>
                  <span className="text-xs text-[#777F79]">Security Deposit</span>
                  <div className="font-bold text-[#242824]">
                    ₹{cost.refundableDeposit.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="hidden h-8 w-px bg-[#E9EAE6] sm:block" />
                <div>
                  <span className="text-xs text-[#777F79]">Availability</span>
                  <div className="font-bold text-[#174B3B]">
                    {totalVacantBeds > 0
                      ? `${totalVacantBeds} beds available`
                      : 'Currently full'}
                  </div>
                </div>
              </div>
            )}

            {/* Section Tabs */}
            <div className="mt-6 flex flex-wrap gap-2 border-b border-[#E9EAE6] pb-3">
              {(
                [
                  { id: 'about', label: 'About' },
                  { id: 'rooms', label: `Rooms (${property.roomTypes.length})` },
                  { id: 'location', label: 'Location' },
                  { id: 'reviews', label: `Reviews (${safeReviews.length})` },
                ] as { id: DetailTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    activeTab === tab.id
                      ? 'bg-[#174B3B] text-white shadow-xs'
                      : 'bg-[#FAF7F0] text-[#777F79] hover:text-[#242824]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'about' && (
              <div className="mt-5 space-y-6">
                <div>
                  <h2 className="font-heading text-base font-bold text-[#242824]">
                    About This Stay
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#242824]">
                    {property.description}
                  </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <h3 className="font-heading text-sm font-bold text-[#242824]">
                      Amenities &amp; Food
                    </h3>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {property.foodAvailable && (
                        <Badge variant="sage">
                          Meals: {property.mealTypes.join(', ')}
                        </Badge>
                      )}
                      {property.facilities.map((f) => (
                        <span
                          key={f}
                          className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#242824]"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-heading text-sm font-bold text-[#242824]">
                      House Rules &amp; Info
                    </h3>
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-[#777F79]">
                      {property.rules.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {property.videoUrl && (
                  <div className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4">
                    <div className="mb-2 text-xs font-semibold text-[#777F79]">
                      Property Video Tour
                    </div>
                    <video
                      src={property.videoUrl}
                      controls
                      className="h-56 w-full rounded-xl bg-black object-cover"
                    />
                  </div>
                )}
              </div>
            )}

            {activeTab === 'rooms' && (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-base font-bold text-[#242824]">
                    Room Sharing Options
                  </h2>
                  <span className="text-xs text-[#777F79]">
                    Tap a room to inspect True Monthly Cost
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {property.roomTypes.map((room) => {
                    const roomCost = calculateTrueMonthlyCost(room);
                    const isSelected = activeRoom?.id === room.id;
                    return (
                      <div
                        key={room.id}
                        className={`rounded-2xl border p-4 transition ${
                          isSelected
                            ? 'border-[#174B3B] bg-[#174B3B]/5 shadow-xs'
                            : 'border-[#E9EAE6] bg-[#FAF7F0]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 font-heading text-base font-bold text-[#242824]">
                            <BedDouble className="h-4 w-4 text-[#E87932]" />
                            {room.sharing} Sharing
                          </div>
                          <Badge
                            variant={
                              property.facilities.includes('AC')
                                ? 'forest'
                                : 'neutral'
                            }
                          >
                            {property.facilities.includes('AC') ? 'AC' : 'Non-AC'}
                          </Badge>
                        </div>

                        <div className="mt-3 space-y-1 text-xs text-[#777F79]">
                          <div className="flex justify-between">
                            <span>Monthly Rent + Food</span>
                            <span className="font-bold text-[#242824]">
                              ₹{roomCost.monthlyTotal.toLocaleString('en-IN')}/mo
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Refundable Deposit</span>
                            <span className="font-semibold text-[#242824]">
                              ₹{room.securityDeposit.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Vacant Beds</span>
                            <span
                              className={`font-semibold ${
                                room.availableBeds > 0
                                  ? 'text-[#174B3B]'
                                  : 'text-rose-600'
                              }`}
                            >
                              {room.availableBeds} / {room.totalBeds}
                            </span>
                          </div>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          fullWidth
                          variant={isSelected ? 'secondary' : 'outline'}
                          className="mt-4"
                          onClick={() => setSelectedRoomId(room.id)}
                        >
                          {isSelected ? 'Selected Room' : 'Select Room'}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'location' && (
              <div className="mt-5 space-y-4">
                <div>
                  <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#242824]">
                    <GraduationCap className="h-5 w-5 text-[#174B3B]" />
                    Nearby Educational Institutions &amp; Map
                  </h2>
                  <p className="mt-1 text-xs text-[#777F79]">
                    {property.address}, {property.locality}, {property.city}
                    {property.state ? `, ${property.state}` : ''} –{' '}
                    {property.pincode}
                  </p>
                </div>

                {nearbyColleges.length > 0 && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {nearbyColleges.map(({ college, distanceKm }) => (
                      <div
                        key={college.id}
                        className="flex items-center justify-between rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#242824]">
                            {college.shortName}
                          </div>
                          <div className="text-[11px] text-[#777F79]">
                            {college.city}
                          </div>
                        </div>
                        <span className="rounded-full bg-[#174B3B]/10 px-2.5 py-1 font-semibold text-[#174B3B]">
                          {distanceKm} km
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <PropertyMap properties={[property]} onSelectProperty={() => {}} />
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="mt-5 space-y-5">
                <h2 className="font-heading text-base font-bold text-[#242824]">
                  Student Reviews ({property.reviews.length})
                </h2>

                {property.reviews.length === 0 ? (
                  <div className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-5 text-center text-xs text-[#777F79]">
                    No verified student reviews yet. Share your experience after
                    visiting or staying here.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {property.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-bold text-[#242824]">
                              {rev.studentName}
                            </div>
                            <div className="text-xs text-[#777F79]">
                              {rev.collegeName} • {rev.stayDuration}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 rounded-lg bg-[#E87932]/12 px-2.5 py-1 text-xs font-bold text-[#C65D24]">
                            <Star className="h-3.5 w-3.5 fill-[#E87932] text-[#E87932]" />
                            {rev.cleanliness.toFixed(1)}
                          </div>
                        </div>
                        <p className="mt-2 text-sm text-[#242824]">
                          {rev.comment}
                        </p>
                        {rev.ownerReply && (
                          <div className="mt-2 rounded-xl border border-[#E9EAE6] bg-white p-2.5 text-xs text-[#777F79]">
                            <span className="font-semibold text-[#174B3B]">
                              Owner Reply:{' '}
                            </span>
                            {rev.ownerReply}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleReviewSubmit}
                  className="space-y-3 border-t border-[#E9EAE6] pt-4"
                >
                  <div className="text-sm font-semibold text-[#242824]">
                    Share Your Review
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={reviewerName}
                      onChange={(e) => setReviewerNameInput(e.target.value)}
                      className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                    />
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                    >
                      <option value={5}>5.0 ★ Excellent</option>
                      <option value={4.5}>4.5 ★ Very Good</option>
                      <option value={4}>4.0 ★ Good</option>
                      <option value={3}>3.0 ★ Average</option>
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    required
                    placeholder="Share your honest feedback (cleanliness, food, Wi-Fi, owner)..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    Submit Review
                  </Button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Column */}
        <div className="min-w-0 space-y-6">
          {/* True Monthly Cost Calculator */}
          <div className="rounded-2xl border border-[#E9EAE6] bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#242824]">
              <IndianRupee className="h-4 w-4 text-[#E87932]" />
              {t.trueCostTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#777F79]">
              Select room sharing for a transparent monthly estimate
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {property.roomTypes.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRoomId(r.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    activeRoom?.id === r.id
                      ? 'border-[#174B3B] bg-[#174B3B]/10 text-[#174B3B]'
                      : 'border-[#E9EAE6] bg-[#FAF7F0] text-[#777F79] hover:text-[#242824]'
                  }`}
                >
                  {r.sharing} ({r.availableBeds} left)
                </button>
              ))}
            </div>

            {cost && (
              <div className="mt-4 space-y-2 border-t border-[#E9EAE6] pt-3 text-sm">
                {cost.breakdown.map((item) => (
                  <div
                    key={item.label}
                    className="flex justify-between text-[#777F79]"
                  >
                    <span>{item.label}</span>
                    <span>₹{item.amount.toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-[#E9EAE6] pt-2 text-base font-extrabold text-[#242824]">
                  <span>{t.monthlyTotal}</span>
                  <span className="text-[#E87932]">
                    ₹{cost.monthlyTotal.toLocaleString('en-IN')}/mo
                  </span>
                </div>
                <div className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-3 text-xs text-[#242824]">
                  <div className="font-semibold text-[#777F79]">
                    {t.refundableDeposit}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-[#242824]">
                    ₹{cost.refundableDeposit.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Direct Call / WhatsApp + Enquiry or Booking Request */}
          <div
            id="contact-owner"
            className="rounded-2xl border border-[#E9EAE6] bg-white p-5 shadow-xs"
          >
            <h2 className="font-heading text-base font-bold text-[#242824]">
              Contact Owner ({property.ownerName})
            </h2>
            <p className="mt-0.5 text-xs text-[#777F79]">
              Zero brokerage • Connect directly with the property owner
            </p>

            {property.ownerPhone && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={`tel:${property.ownerPhone}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#242824] transition hover:border-[#174B3B] hover:text-[#174B3B]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#174B3B]" />
                  Call Owner
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#242824] transition hover:border-[#174B3B] hover:text-[#174B3B]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#174B3B]" />
                  WhatsApp
                </a>
              </div>
            )}

            <Link
              href={`/chats?property=${property.id}`}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#174B3B] bg-[#174B3B]/8 px-3 py-2.5 text-xs font-bold text-[#174B3B] transition hover:bg-[#174B3B] hover:text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Chat Live with Owner
            </Link>

            <div className="mt-4 grid grid-cols-2 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setContactMode('enquiry')}
                className={`rounded-lg py-2 transition ${
                  contactMode === 'enquiry'
                    ? 'bg-[#E87932] text-white shadow-xs'
                    : 'text-[#777F79] hover:text-[#242824]'
                }`}
              >
                Send Enquiry
              </button>
              <button
                type="button"
                onClick={() => setContactMode('booking')}
                className={`rounded-lg py-2 transition ${
                  contactMode === 'booking'
                    ? 'bg-[#E87932] text-white shadow-xs'
                    : 'text-[#777F79] hover:text-[#242824]'
                }`}
              >
                Request Stay
              </button>
            </div>

            {contactMode === 'enquiry' ? (
              enquirySent ? (
                <div className="mt-4 rounded-2xl border border-[#174B3B]/25 bg-[#174B3B]/5 p-4 text-xs text-[#242824]">
                  <ShieldCheck className="mb-1 h-5 w-5 text-[#174B3B]" />
                  Enquiry saved! Track updates anytime in{' '}
                  <Link
                    href="/enquiries"
                    className="font-bold text-[#174B3B] underline"
                  >
                    My Enquiries
                  </Link>
                  .
                </div>
              ) : (
                <form onSubmit={handleEnquiry} className="mt-4 space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name"
                    value={studentName}
                    onChange={(e) => setStudentNameInput(e.target.value)}
                    className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Mobile Number (+91...)"
                    value={studentPhone}
                    onChange={(e) => setStudentPhoneInput(e.target.value)}
                    className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="College / Exam Preparation (Optional)"
                    value={collegeName}
                    onChange={(e) => setCollegeNameInput(e.target.value)}
                    className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-[#777F79]">
                        Budget (₹/mo)
                      </label>
                      <input
                        type="number"
                        placeholder={String(cost?.monthlyTotal ?? 6000)}
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#777F79]">
                        Move-in Date
                      </label>
                      <input
                        type="date"
                        value={moveInDate}
                        onChange={(e) => setMoveInDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="flex items-center gap-1 text-xs text-[#777F79]">
                      <Calendar className="h-3.5 w-3.5" />
                      Preferred Visit Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Questions for the owner (meals, Wi-Fi, timing)..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                  />
                  <TurnstileWidget onVerify={setTurnstileToken} />
                  {enquiryError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      {enquiryError}
                    </div>
                  )}
                  <Button type="submit" fullWidth disabled={enquirySubmitting}>
                    <Send className="h-4 w-4" />
                    {enquirySubmitting ? 'Verifying...' : t.enquireNow}
                  </Button>
                </form>
              )
            ) : bookingSent ? (
              <div className="mt-4 rounded-2xl border border-[#174B3B]/25 bg-[#174B3B]/5 p-4 text-xs text-[#242824]">
                <Sparkles className="mb-1 h-5 w-5 text-[#174B3B]" />
                Stay request submitted! Awaiting owner confirmation. Track it in{' '}
                <Link
                  href="/bookings"
                  className="font-bold text-[#174B3B] underline"
                >
                  My Bookings
                </Link>
                .
              </div>
            ) : (
              <form onSubmit={handleBookingRequest} className="mt-4 space-y-3">
                <div className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] p-2.5 text-[11px] text-[#777F79]">
                  Submitting a stay request does not collect any payment and is
                  not confirmed until the owner approves bed availability.
                </div>
                <input
                  type="text"
                  required
                  placeholder="Your Full Name"
                  value={studentName}
                  onChange={(e) => setStudentNameInput(e.target.value)}
                  className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile Number (+91...)"
                  value={studentPhone}
                  onChange={(e) => setStudentPhoneInput(e.target.value)}
                  className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                />
                <div>
                  <label className="text-xs font-medium text-[#777F79]">
                    Expected Check-in Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
                  />
                </div>
                <Button type="submit" fullWidth>
                  Submit Stay Request ({activeRoom?.sharing})
                </Button>
              </form>
            )}
          </div>

          {/* Report Suspicious Listing */}
          <div className="rounded-2xl border border-[#E9EAE6] bg-white p-4 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#242824]">
              <Flag className="h-3.5 w-3.5 text-rose-500" />
              Report Suspicious or Misleading Listing
            </div>
            {reportSent ? (
              <p className="mt-2 text-xs text-[#174B3B]">
                Report submitted for review. Thank you for keeping StudentStay
                trustworthy.
              </p>
            ) : (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  placeholder="Reason (e.g. wrong price, misleading info)"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="flex-1 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-1.5 text-xs text-[#242824] focus:border-[#174B3B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleReport}
                  className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Report
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Safe-Area Contact Owner Bar above Dark-Green Capsule Dock */}
      <div className="fixed inset-x-0 bottom-28 z-40 mx-auto max-w-md px-4 lg:hidden">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#174B3B] bg-[#10372C]/95 px-4 py-2.5 text-white shadow-[0_12px_28px_rgba(16,55,44,0.32)] backdrop-blur">
          <div>
            <div className="text-[10px] text-[#D4DDD8]">True Monthly Cost</div>
            <div className="font-heading text-sm font-extrabold text-[#E87932]">
              ₹{cost?.monthlyTotal.toLocaleString('en-IN')}/mo
            </div>
          </div>
          <a
            href="#contact-owner"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E87932] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#C65D24]"
          >
            <Phone className="h-3.5 w-3.5" />
            Contact Owner
          </a>
        </div>
      </div>
    </div>
  );
}
