import {
  College,
  Property,
  RoomTypeOption,
  SmartStayMatchResult,
  StudentPreferences,
} from '@/types/studentstay';

/**
 * Haversine formula to compute distance in km between two lat/lng points.
 */
export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Module C: True Monthly Cost Calculator
 * Separates recurring monthly expenses from one-time refundable security deposit.
 */
export function calculateTrueMonthlyCost(room: RoomTypeOption): {
  monthlyTotal: number;
  breakdown: { label: string; amount: number }[];
  refundableDeposit: number;
} {
  const breakdown = [
    { label: 'Base Rent', amount: room.monthlyRent },
    { label: 'Food / Meals', amount: room.foodCharge },
    { label: 'Electricity (Est.)', amount: room.electricityCharge },
    { label: 'Maintenance', amount: room.maintenanceCharge },
    { label: 'Other Charges', amount: room.otherCharges },
  ].filter((item) => item.amount > 0);

  const monthlyTotal = breakdown.reduce((sum, item) => sum + item.amount, 0);

  return {
    monthlyTotal,
    breakdown,
    refundableDeposit: room.securityDeposit,
  };
}

/**
 * Helper: lowest recurring monthly cost across a property's room types.
 */
export function getLowestMonthlyCost(property: Property): number {
  if (!property.roomTypes.length) return 0;
  return Math.min(
    ...property.roomTypes.map((r) => calculateTrueMonthlyCost(r).monthlyTotal)
  );
}

/**
 * Module A: SmartStay Match (Explainable Recommendation Engine)
 */
export function computeSmartStayMatch(
  property: Property,
  prefs: StudentPreferences,
  colleges: College[]
): SmartStayMatchResult {
  let score = 0;
  const reasons: string[] = [];

  // 1. Budget Fit (30 pts)
  const lowestCost = getLowestMonthlyCost(property);
  if (lowestCost <= prefs.budgetMax) {
    score += 30;
    reasons.push(`Within ₹${prefs.budgetMax.toLocaleString('en-IN')} budget (starts ₹${lowestCost.toLocaleString('en-IN')}/mo)`);
  } else if (lowestCost <= prefs.budgetMax * 1.15) {
    score += 18;
    reasons.push(`Slightly above budget (₹${lowestCost.toLocaleString('en-IN')}/mo)`);
  } else {
    score += 5;
  }

  // 2. College Distance (25 pts)
  let distanceKm: number | undefined;
  const selectedCollege = colleges.find((c) => c.id === prefs.collegeId);
  if (selectedCollege) {
    distanceKm = calculateDistanceKm(
      property.lat,
      property.lng,
      selectedCollege.lat,
      selectedCollege.lng
    );
    if (distanceKm <= prefs.maxDistanceKm) {
      score += 25;
      reasons.push(`${distanceKm} km from ${selectedCollege.shortName}`);
    } else if (distanceKm <= prefs.maxDistanceKm + 3) {
      score += 12;
      reasons.push(`${distanceKm} km from ${selectedCollege.shortName} (moderate commute)`);
    }
  } else {
    score += 15;
  }

  // 3. Facilities Match (20 pts)
  if (prefs.requiredFacilities.length > 0) {
    const matched = prefs.requiredFacilities.filter((f) =>
      property.facilities.includes(f)
    );
    const ratio = matched.length / prefs.requiredFacilities.length;
    score += Math.round(ratio * 20);
    if (matched.length > 0) {
      reasons.push(`Includes ${matched.slice(0, 3).join(', ')}`);
    }
  } else {
    score += 20;
  }

  // 4. Food Preference (15 pts)
  if (!prefs.foodRequired || property.foodAvailable) {
    score += 15;
    if (prefs.foodRequired && property.foodAvailable) {
      reasons.push('Meals available');
    }
  }

  // 5. Room Sharing & Gender Fit (10 pts)
  const sharingMatch =
    prefs.sharing === 'Any' ||
    property.roomTypes.some((r) => r.sharing === prefs.sharing && r.availableBeds > 0);
  const genderMatch = prefs.gender === 'Any' || property.gender === prefs.gender;

  if (sharingMatch && genderMatch) {
    score += 10;
    if (prefs.sharing !== 'Any') {
      reasons.push(`${prefs.sharing} room available`);
    }
  } else if (genderMatch) {
    score += 5;
  }

  return {
    score: Math.min(100, Math.max(0, score)),
    reasons,
    distanceKm,
  };
}

/**
 * Module E: Duplicate Listing Detector for Admin Trust Console
 */
export function detectDuplicateProperties(properties: Property[]): {
  pair: [Property, Property];
  reason: string;
}[] {
  const duplicates: { pair: [Property, Property]; reason: string }[] = [];

  for (let i = 0; i < properties.length; i++) {
    for (let j = i + 1; j < properties.length; j++) {
      const a = properties[i];
      const b = properties[j];
      const dist = calculateDistanceKm(a.lat, a.lng, b.lat, b.lng);

      if (a.ownerPhone === b.ownerPhone && dist < 0.2) {
        duplicates.push({
          pair: [a, b],
          reason: `Same owner phone (${a.ownerPhone}) & within 200m`,
        });
      } else if (
        a.pincode === b.pincode &&
        a.address.toLowerCase().trim() === b.address.toLowerCase().trim()
      ) {
        duplicates.push({
          pair: [a, b],
          reason: `Identical address & PIN code (${a.pincode})`,
        });
      }
    }
  }

  return duplicates;
}

/**
 * Phase 8: Public Student Visibility Rule
 * Hides Draft, Paused, Archived, and Flagged listings from public Student discovery.
 * Newly published Active owner listings appear live (without a Verified badge until approved).
 */
export function isPubliclyVisibleProperty(p: Property): boolean {
  const status = p.listingStatus ?? 'Active';
  if (status === 'Draft' || status === 'Paused' || status === 'Archived') {
    return false;
  }
  if (p.verificationStatus === 'Flagged') {
    return false;
  }
  return true;
}

/**
 * Validate external HTTP(S) media/video URLs strictly to HTTPS.
 */
export function isSafeHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Scope Owner Portal property lists strictly to the signed-in owner's UID.
 * In Guest Owner preview mode (unauthenticated), expose only local guest-session
 * listings and sample demos — never another real owner's database properties.
 */
export function getScopedOwnerProperties(
  properties: Property[],
  userUid: string | null | undefined,
  guestRole: 'student' | 'owner' | null
): Property[] {
  if (userUid) {
    return properties.filter((p) => p.ownerId === userUid);
  }
  if (guestRole === 'owner') {
    return properties.filter((p) => p.ownerId === 'own-local' || p.isDemo);
  }
  return [];
}

/**
 * Scope Owner Portal enquiries/bookings cleanly to properties owned by the
 * active signed-in owner (or Guest Owner preview mode).
 */
export function getScopedOwnerItems<
  T extends { ownerId?: string; propertyId: string },
>(
  items: T[],
  ownerPropertyIds: Set<string>,
  userUid: string | null | undefined,
  guestRole: 'student' | 'owner' | null
): T[] {
  if (userUid) {
    return items.filter(
      (item) => item.ownerId === userUid || ownerPropertyIds.has(item.propertyId)
    );
  }
  return guestRole === 'owner' ? items : [];
}

/**
 * Verify whether the active owner (or guest preview session) may modify a property.
 */
export function canManageProperty(
  property: Property,
  userUid: string | null | undefined,
  guestRole: 'student' | 'owner' | null
): boolean {
  if (userUid) {
    return property.ownerId === userUid;
  }
  if (guestRole === 'owner') {
    return property.ownerId === 'own-local' || Boolean(property.isDemo);
  }
  return false;
}
