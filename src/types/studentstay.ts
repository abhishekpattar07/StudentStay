export type Language = 'en' | 'hi' | 'kn';

export type UserRole = 'student' | 'owner' | 'admin';

export type PropertyType = 'PG' | 'Hostel' | 'Co-living';

export type GenderType = 'Boys' | 'Girls' | 'Co-living';

export type SharingType = 'Single' | 'Double' | 'Triple' | 'Four-Sharing';

export type VerificationStatus = 'Verified' | 'Pending' | 'Flagged';

export type ListingStatus = 'Draft' | 'Active' | 'Paused' | 'Full' | 'Archived';

export type Facility =
  | 'Wi-Fi'
  | 'Laundry'
  | 'AC'
  | 'CCTV'
  | 'Parking'
  | 'Power Backup'
  | 'Gym'
  | 'Study Room'
  | '24x7 Water'
  | 'Biometric Entry';

export interface College {
  id: string;
  name: string;
  shortName: string;
  city: string;
  state: string;
  locality: string;
  pincode: string;
  lat: number;
  lng: number;
}

export interface RoomTypeOption {
  id: string;
  sharing: SharingType;
  monthlyRent: number;
  foodCharge: number; // 0 if included or not offered
  electricityCharge: number;
  maintenanceCharge: number;
  otherCharges: number;
  securityDeposit: number;
  totalBeds: number;
  availableBeds: number;
  maintenanceBeds?: number;
}

export interface PropertyReview {
  id: string;
  propertyId?: string;
  studentId?: string;
  studentName: string;
  collegeName: string;
  stayDuration: string;
  cleanliness: number;
  food: number;
  internet: number;
  facilities: number;
  ownerResponsiveness: number;
  comment: string;
  ownerReply?: string;
  createdAt: string;
  status: 'Approved' | 'Pending' | 'Removed';
}

export interface Property {
  id: string;
  name: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  type: PropertyType;
  gender: GenderType;
  city: string;
  state?: string;
  locality: string;
  address: string;
  pincode: string;
  lat: number;
  lng: number;
  nearbyCollegeIds: string[];
  description: string;
  foodAvailable: boolean;
  mealTypes: ('Veg' | 'Non-Veg' | 'Jain' | 'South Indian' | 'North Indian')[];
  facilities: Facility[];
  rules: string[];
  photos: string[];
  videoUrl?: string;
  roomTypes: RoomTypeOption[];
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  listingStatus?: ListingStatus;
  lastAvailabilityUpdate: string;
  viewCount: number;
  isDemo?: boolean;
  createdAt?: string;
  reviews: PropertyReview[];
}

export interface Enquiry {
  id: string;
  propertyId: string;
  propertyName: string;
  studentId?: string;
  ownerId?: string;
  studentName: string;
  studentPhone: string;
  collegeName: string;
  sharingPreference: SharingType;
  budget?: number;
  moveInDate?: string;
  message: string;
  visitDate?: string;
  status:
    | 'Pending'
    | 'Contacted'
    | 'Responded'
    | 'Visit Scheduled'
    | 'Closed'
    | 'Cancelled';
  ownerReply?: string;
  ownerNotes?: string;
  createdAt: string;
  persistedToFirestore?: boolean;
}

export interface RoommateProfile {
  id: string;
  name: string;
  gender: 'Male' | 'Female' | 'Other';
  city: string;
  collegeId: string;
  collegeName: string;
  budgetMax: number;
  sharingPreference: SharingType;
  lifestyleTags: string[];
  bio: string;
  showContact: boolean;
  contactHandle: string;
}

export interface SuspiciousReport {
  id: string;
  propertyId: string;
  propertyName: string;
  reason: string;
  reportedBy: string;
  reporterId?: string;
  status: 'Open' | 'Resolved' | 'Dismissed';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: 'enquiry' | 'availability' | 'saved' | 'verification';
  read: boolean;
  createdAt: string;
}

export interface NotificationPreferences {
  enquiryAlerts: boolean;
  availabilityAlerts: boolean;
}

export interface SupportTicket {
  id: string;
  userId?: string;
  subject: string;
  details: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
  persistedToFirestore?: boolean;
}

export interface StudentPreferences {
  budgetMax: number;
  collegeId: string;
  maxDistanceKm: number;
  gender: GenderType | 'Any';
  sharing: SharingType | 'Any';
  foodRequired: boolean;
  requiredFacilities: Facility[];
}

export interface SmartStayMatchResult {
  score: number; // 0 - 100
  reasons: string[];
  distanceKm?: number;
}

export interface BookingRequest {
  id: string;
  propertyId: string;
  propertyName: string;
  studentId?: string;
  ownerId?: string;
  sharing: SharingType;
  moveInDate: string;
  monthlyRent: number;
  securityDeposit: number;
  studentName: string;
  studentPhone: string;
  allocatedRoomId?: string;
  allocatedBedLabel?: string;
  checkInDate?: string;
  checkOutDate?: string;
  status: 'Requested' | 'Owner Review' | 'Confirmed' | 'Cancelled' | 'Rejected';
  createdAt: string;
  persistedToFirestore?: boolean;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderRole: 'student' | 'owner';
  senderName: string;
  text: string;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  propertyId: string;
  propertyName: string;
  propertyLocality?: string;
  studentId: string;
  studentName: string;
  studentPhone?: string;
  ownerId: string;
  ownerName: string;
  lastMessage: string;
  lastSenderRole: 'student' | 'owner';
  lastMessageAt: string;
  unreadByStudent: number;
  unreadByOwner: number;
  createdAt: string;
  persistedToFirestore?: boolean;
}
