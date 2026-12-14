'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import {
  SEED_COLLEGES,
  SEED_ENQUIRIES,
  SEED_NOTIFICATIONS,
  SEED_PROPERTIES,
  SEED_REPORTS,
  SEED_ROOMMATES,
} from '@/data/seedData';
import {
  BookingRequest,
  College,
  Enquiry,
  Language,
  ListingStatus,
  NotificationItem,
  Property,
  PropertyReview,
  RoommateProfile,
  RoomTypeOption,
  SuspiciousReport,
  VerificationStatus,
} from '@/types/studentstay';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  colleges: College[];
  properties: Property[];
  savedIds: string[];
  toggleSaved: (id: string) => void;
  recentlyViewedIds: string[];
  recordView: (id: string) => void;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  enquiries: Enquiry[];
  addEnquiry: (enq: Omit<Enquiry, 'id' | 'status' | 'createdAt'>) => void;
  cancelEnquiry: (id: string) => void;
  replyEnquiry: (id: string, reply: string, scheduleVisit?: boolean) => void;
  updateEnquiryOwnerState: (
    id: string,
    updates: Partial<Pick<Enquiry, 'status' | 'ownerReply' | 'ownerNotes'>>
  ) => void;
  convertEnquiryToBooking: (enquiryId: string, moveInDate: string) => void;
  bookings: BookingRequest[];
  addBookingRequest: (
    req: Omit<BookingRequest, 'id' | 'status' | 'createdAt' | 'persistedToFirestore'>
  ) => Promise<BookingRequest>;
  cancelBookingRequest: (id: string) => void;
  processBookingAllocation: (
    bookingId: string,
    action: 'confirm' | 'reject' | 'cancel',
    opts?: {
      roomId?: string;
      bedLabel?: string;
      checkInDate?: string;
      checkOutDate?: string;
    }
  ) => { ok: boolean; error?: string };
  roommates: RoommateProfile[];
  addRoommateProfile: (profile: Omit<RoommateProfile, 'id'>) => void;
  reports: SuspiciousReport[];
  addReport: (propertyId: string, propertyName: string, reason: string) => void;
  resolveReport: (id: string, status: 'Resolved' | 'Dismissed') => void;
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  recentSearches: string[];
  addRecentSearch: (query: string) => void;
  savedSearches: { id: string; label: string; query: string }[];
  saveSearch: (label: string, query: string) => void;
  removeSavedSearch: (id: string) => void;
  addProperty: (prop: Omit<Property, 'id' | 'viewCount' | 'reviews' | 'lastAvailabilityUpdate'>) => void;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  setListingStatus: (id: string, status: ListingStatus) => void;
  duplicateProperty: (id: string) => void;
  removeProperty: (id: string) => void;
  addRoomToProperty: (propertyId: string, room: Omit<RoomTypeOption, 'id'>) => void;
  updateRoomInProperty: (propertyId: string, roomId: string, updates: Partial<RoomTypeOption>) => void;
  deleteRoomFromProperty: (propertyId: string, roomId: string) => void;
  updateBedAvailability: (propertyId: string, roomId: string, availableBeds: number) => void;
  setVerificationStatus: (propertyId: string, status: VerificationStatus, notes?: string) => void;
  addReview: (propertyId: string, review: Omit<PropertyReview, 'id' | 'createdAt' | 'status'>) => void;
  replyToReview: (propertyId: string, reviewId: string, reply: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [language, setLanguage] = useState<Language>('en');
  const [properties, setProperties] = useState<Property[]>(SEED_PROPERTIES);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem('studentstay_saved_ids');
        if (raw) return JSON.parse(raw) as string[];
      } catch {
        // ignore storage parse error
      }
    }
    return ['pg-vij-1'];
  });
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem('studentstay_recent_ids');
        if (raw) return JSON.parse(raw) as string[];
      } catch {
        // ignore storage parse error
      }
    }
    return ['pg-vij-1', 'pg-vij-2'];
  });
  const [compareIds, setCompareIds] = useState<string[]>(['pg-1', 'pg-2']);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(SEED_ENQUIRIES);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [roommates, setRoommates] = useState<RoommateProfile[]>(SEED_ROOMMATES);
  const [reports, setReports] = useState<SuspiciousReport[]>(SEED_REPORTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Vijayapura',
    'BLDEA Engineering',
    'Koramangala',
  ]);
  const [savedSearches, setSavedSearches] = useState<
    { id: string; label: string; query: string }[]
  >([]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    let active = true;

    async function hydrateFromFirestore() {
      if (!db) return;
      try {
        const [propSnap, enqSnap, bkSnap] = await Promise.all([
          getDocs(collection(db, 'properties')).catch(() => null),
          getDocs(collection(db, 'enquiries')).catch(() => null),
          getDocs(collection(db, 'bookings')).catch(() => null),
        ]);

        if (!active) return;

        if (propSnap && !propSnap.empty) {
          const liveProps = propSnap.docs.map(
            (d) => ({ ...(d.data() as Property), id: d.id })
          );
          setProperties((prev) => {
            const liveIds = new Set(liveProps.map((p) => p.id));
            return [...liveProps, ...prev.filter((p) => !liveIds.has(p.id))];
          });
        }

        if (enqSnap && !enqSnap.empty) {
          const liveEnqs = enqSnap.docs.map(
            (d) => ({ ...(d.data() as Enquiry), id: d.id })
          );
          setEnquiries((prev) => {
            const liveIds = new Set(liveEnqs.map((e) => e.id));
            return [...liveEnqs, ...prev.filter((e) => !liveIds.has(e.id))];
          });
        }

        if (bkSnap && !bkSnap.empty) {
          const liveBookings = bkSnap.docs.map(
            (d) => ({ ...(d.data() as BookingRequest), id: d.id, persistedToFirestore: true })
          );
          setBookings(liveBookings);
        }

        if (user) {
          const userSnap = await getDoc(doc(db, 'users', user.uid)).catch(() => null);
          if (userSnap?.exists()) {
            const data = userSnap.data();
            if (Array.isArray(data.favourites)) {
              setSavedIds(data.favourites as string[]);
            }
            if (Array.isArray(data.recentlyViewed)) {
              setRecentlyViewedIds(data.recentlyViewed as string[]);
            }
          }
        }
      } catch {
        // Keep seeded demo data when Firestore permissions deny unauthenticated reads
      }
    }

    hydrateFromFirestore();
    return () => {
      active = false;
    };
  }, [user]);

  const pushNotification = (
    title: string,
    message: string,
    type: NotificationItem['type']
  ) => {
    setNotifications((prev) => [
      {
        id: `not-${Date.now()}`,
        title,
        message,
        type,
        read: false,
        createdAt: 'Just now',
      },
      ...prev,
    ]);
  };

  const toggleSaved = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('studentstay_saved_ids', JSON.stringify(next));
      }
      if (user && isFirebaseConfigured && db) {
        setDoc(doc(db, 'users', user.uid), { favourites: next }, { merge: true }).catch(() => {});
      }
      return next;
    });
  };

  const recordView = (id: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 6);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('studentstay_recent_ids', JSON.stringify(next));
      }
      if (user && isFirebaseConfigured && db) {
        setDoc(doc(db, 'users', user.uid), { recentlyViewed: next }, { merge: true }).catch(() => {});
      }
      return next;
    });
    setProperties((prev) =>
      prev.map((p) => (p.id === id ? { ...p, viewCount: p.viewCount + 1 } : p))
    );
  };

  const cancelEnquiry = (id: string) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: 'Cancelled' } : e))
    );
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev; // Max 4 properties
      return [...prev, id];
    });
  };

  const clearCompare = () => setCompareIds([]);

  const addEnquiry = (enq: Omit<Enquiry, 'id' | 'status' | 'createdAt'>) => {
    const newEnq: Enquiry = {
      ...enq,
      id: `enq-${Date.now()}`,
      status: enq.visitDate ? 'Visit Scheduled' : 'Pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setEnquiries((prev) => [newEnq, ...prev]);

    if (isFirebaseConfigured && db) {
      addDoc(collection(db, 'enquiries'), newEnq).catch(() => {
        // Keep local record if Firestore write fails or rules reject unauthenticated write
      });
    }

    pushNotification(
      enq.visitDate ? 'Visit Request Recorded' : 'Enquiry Recorded',
      `Your ${enq.visitDate ? 'visit request' : 'enquiry'} for ${enq.propertyName} is saved in My Enquiries.`,
      'enquiry'
    );
  };

  const addBookingRequest = async (
    req: Omit<BookingRequest, 'id' | 'status' | 'createdAt' | 'persistedToFirestore'>
  ): Promise<BookingRequest> => {
    let persisted = false;
    let docId = `bk-${Date.now()}`;
    const payload = {
      ...req,
      status: 'Requested' as const,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    if (isFirebaseConfigured && db) {
      try {
        const ref = await addDoc(collection(db, 'bookings'), payload);
        docId = ref.id;
        persisted = true;
      } catch {
        persisted = false;
      }
    }

    const created: BookingRequest = {
      ...payload,
      id: docId,
      persistedToFirestore: persisted,
    };
    setBookings((prev) => [created, ...prev]);
    pushNotification(
      'Stay Request Submitted',
      `Your stay request for ${req.propertyName} (${req.sharing}) is awaiting owner confirmation.`,
      'enquiry'
    );
    return created;
  };

  const cancelBookingRequest = (id: string) => {
    const existing = bookings.find((b) => b.id === id);
    if (existing?.status === 'Confirmed' && existing.allocatedRoomId) {
      setProperties((prev) =>
        prev.map((p) =>
          p.id === existing.propertyId
            ? {
                ...p,
                roomTypes: p.roomTypes.map((r) =>
                  r.id === existing.allocatedRoomId
                    ? { ...r, availableBeds: Math.min(r.totalBeds, r.availableBeds + 1) }
                    : r
                ),
                lastAvailabilityUpdate: 'Just now',
              }
            : p
        )
      );
    }
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b))
    );
  };

  const processBookingAllocation = (
    bookingId: string,
    action: 'confirm' | 'reject' | 'cancel',
    opts?: {
      roomId?: string;
      bedLabel?: string;
      checkInDate?: string;
      checkOutDate?: string;
    }
  ): { ok: boolean; error?: string } => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return { ok: false, error: 'Booking not found.' };

    if (action === 'reject') {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'Rejected' } : b))
      );
      pushNotification('Booking Update', `Stay request for ${target.propertyName} was declined.`, 'enquiry');
      return { ok: true };
    }

    if (action === 'cancel') {
      cancelBookingRequest(bookingId);
      return { ok: true };
    }

    // action === 'confirm': validate capacity & double-booking
    const prop = properties.find((p) => p.id === target.propertyId);
    const room = prop?.roomTypes.find((r) => r.id === opts?.roomId) ?? prop?.roomTypes[0];
    if (!prop || !room) return { ok: false, error: 'No room type found for this property.' };
    if (room.availableBeds <= 0) {
      return { ok: false, error: `No vacant beds left in ${room.sharing} sharing.` };
    }

    const cleanBed = opts?.bedLabel?.trim() || `${room.sharing}-Bed-${room.availableBeds}`;
    const duplicateBed = bookings.some(
      (b) =>
        b.id !== bookingId &&
        b.propertyId === target.propertyId &&
        b.status === 'Confirmed' &&
        b.allocatedBedLabel?.toLowerCase() === cleanBed.toLowerCase()
    );
    if (duplicateBed) {
      return { ok: false, error: `Bed "${cleanBed}" is already allocated to an active booking.` };
    }

    setProperties((prev) =>
      prev.map((p) =>
        p.id === target.propertyId
          ? {
              ...p,
              roomTypes: p.roomTypes.map((r) =>
                r.id === room.id
                  ? { ...r, availableBeds: Math.max(0, r.availableBeds - 1) }
                  : r
              ),
              lastAvailabilityUpdate: 'Just now',
            }
          : p
      )
    );

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Confirmed',
              allocatedRoomId: room.id,
              allocatedBedLabel: cleanBed,
              checkInDate: opts?.checkInDate || b.moveInDate,
              checkOutDate: opts?.checkOutDate,
            }
          : b
      )
    );

    pushNotification(
      'Booking Confirmed',
      `Your bed (${cleanBed}) at ${target.propertyName} is confirmed!`,
      'enquiry'
    );
    return { ok: true };
  };

  const replyEnquiry = (id: string, reply: string, scheduleVisit?: boolean) => {
    setEnquiries((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              ownerReply: reply,
              status: scheduleVisit ? 'Visit Scheduled' : 'Responded',
            }
          : e
      )
    );
    pushNotification('Owner Responded', `An owner replied to your enquiry: "${reply}"`, 'enquiry');
  };

  const updateEnquiryOwnerState = (
    id: string,
    updates: Partial<Pick<Enquiry, 'status' | 'ownerReply' | 'ownerNotes'>>
  ) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  };

  const convertEnquiryToBooking = (enquiryId: string, moveInDate: string) => {
    const enq = enquiries.find((e) => e.id === enquiryId);
    if (!enq) return;
    const prop = properties.find((p) => p.id === enq.propertyId);
    const room =
      prop?.roomTypes.find((r) => r.sharing === enq.sharingPreference) ??
      prop?.roomTypes[0];

    const newBooking: BookingRequest = {
      id: `bk-${Date.now()}`,
      propertyId: enq.propertyId,
      propertyName: enq.propertyName,
      sharing: room?.sharing ?? enq.sharingPreference,
      moveInDate: moveInDate || enq.visitDate || new Date().toISOString().slice(0, 10),
      monthlyRent: room ? room.monthlyRent + room.foodCharge : enq.budget ?? 7000,
      securityDeposit: room?.securityDeposit ?? 8000,
      studentName: enq.studentName,
      studentPhone: enq.studentPhone,
      status: 'Owner Review',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setBookings((prev) => [newBooking, ...prev]);
    updateEnquiryOwnerState(enquiryId, { status: 'Closed' });
  };

  const addRoommateProfile = (profile: Omit<RoommateProfile, 'id'>) => {
    setRoommates((prev) => [{ ...profile, id: `rmp-${Date.now()}` }, ...prev]);
  };

  const addReport = (propertyId: string, propertyName: string, reason: string) => {
    setReports((prev) => [
      {
        id: `rep-${Date.now()}`,
        propertyId,
        propertyName,
        reason,
        reportedBy: 'Student User',
        status: 'Open',
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  };

  const resolveReport = (id: string, status: 'Resolved' | 'Dismissed') => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addRecentSearch = (query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 6)
    );
  };

  const saveSearch = (label: string, query: string) => {
    setSavedSearches((prev) => [
      { id: `srch-${Date.now()}`, label, query },
      ...prev,
    ]);
    pushNotification(
      'Search Alert Saved',
      `We will notify you when stays matching "${label}" are updated.`,
      'saved'
    );
  };

  const removeSavedSearch = (id: string) => {
    setSavedSearches((prev) => prev.filter((s) => s.id !== id));
  };

  const addProperty = (
    prop: Omit<Property, 'id' | 'viewCount' | 'reviews' | 'lastAvailabilityUpdate'>
  ) => {
    const newProp: Property = {
      ...prop,
      id: `pg-${Date.now()}`,
      listingStatus: prop.listingStatus ?? 'Active',
      viewCount: 1,
      reviews: [],
      lastAvailabilityUpdate: 'Just now',
    };
    setProperties((prev) => [newProp, ...prev]);
  };

  const updateProperty = (id: string, updates: Partial<Property>) => {
    setProperties((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, ...updates, lastAvailabilityUpdate: 'Just now' } : p
      )
    );
  };

  const setListingStatus = (id: string, status: ListingStatus) => {
    setProperties((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              listingStatus: status,
              roomTypes:
                status === 'Full'
                  ? p.roomTypes.map((r) => ({ ...r, availableBeds: 0 }))
                  : p.roomTypes,
              lastAvailabilityUpdate: 'Just now',
            }
          : p
      )
    );
  };

  const duplicateProperty = (id: string) => {
    setProperties((prev) => {
      const source = prev.find((p) => p.id === id);
      if (!source) return prev;
      const copy: Property = {
        ...source,
        id: `pg-${Date.now()}`,
        name: `${source.name} (Copy)`,
        listingStatus: 'Draft',
        verificationStatus: 'Pending',
        viewCount: 0,
        reviews: [],
        lastAvailabilityUpdate: 'Just now',
      };
      return [copy, ...prev];
    });
  };

  const removeProperty = (id: string) => {
    // Safe removal: removes listing from active properties while keeping historical bookings & enquiries intact
    setProperties((prev) => prev.filter((p) => p.id !== id));
  };

  const addRoomToProperty = (
    propertyId: string,
    room: Omit<RoomTypeOption, 'id'>
  ) => {
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id !== propertyId) return p;
        const safeMaint = Math.max(0, Math.min(room.totalBeds, room.maintenanceBeds ?? 0));
        const safeAvail = Math.max(0, Math.min(room.totalBeds - safeMaint, room.availableBeds));
        return {
          ...p,
          lastAvailabilityUpdate: 'Just now',
          roomTypes: [
            ...p.roomTypes,
            { ...room, id: `rm-${Date.now()}`, maintenanceBeds: safeMaint, availableBeds: safeAvail },
          ],
        };
      })
    );
  };

  const updateRoomInProperty = (
    propertyId: string,
    roomId: string,
    updates: Partial<RoomTypeOption>
  ) => {
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id !== propertyId) return p;
        return {
          ...p,
          lastAvailabilityUpdate: 'Just now',
          roomTypes: p.roomTypes.map((r) => {
            if (r.id !== roomId) return r;
            const merged = { ...r, ...updates };
            const total = Math.max(1, merged.totalBeds);
            const maint = Math.max(0, Math.min(total, merged.maintenanceBeds ?? 0));
            const avail = Math.max(0, Math.min(total - maint, merged.availableBeds));
            return { ...merged, totalBeds: total, maintenanceBeds: maint, availableBeds: avail };
          }),
        };
      })
    );
  };

  const deleteRoomFromProperty = (propertyId: string, roomId: string) => {
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              lastAvailabilityUpdate: 'Just now',
              roomTypes: p.roomTypes.filter((r) => r.id !== roomId),
            }
          : p
      )
    );
  };

  const updateBedAvailability = (
    propertyId: string,
    roomId: string,
    availableBeds: number
  ) => {
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id !== propertyId) return p;
        return {
          ...p,
          lastAvailabilityUpdate: 'Just now',
          roomTypes: p.roomTypes.map((r) =>
            r.id === roomId
              ? { ...r, availableBeds: Math.max(0, Math.min(r.totalBeds, availableBeds)) }
              : r
          ),
        };
      })
    );
    pushNotification(
      'Availability Updated',
      'Bed availability was just updated by the property owner.',
      'availability'
    );
  };

  const setVerificationStatus = (
    propertyId: string,
    status: VerificationStatus,
    notes?: string
  ) => {
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId
          ? { ...p, verificationStatus: status, verificationNotes: notes ?? p.verificationNotes }
          : p
      )
    );
    if (isFirebaseConfigured && db) {
      updateDoc(doc(db, 'properties', propertyId), {
        verificationStatus: status,
        ...(notes ? { verificationNotes: notes } : {}),
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }
    pushNotification(
      'Trust & Verification Update',
      `Property verification status changed to ${status}.`,
      'verification'
    );
  };

  const addReview = (
    propertyId: string,
    review: Omit<PropertyReview, 'id' | 'createdAt' | 'status'>
  ) => {
    const newRev: PropertyReview = {
      ...review,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Approved',
    };
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId ? { ...p, reviews: [newRev, ...p.reviews] } : p
      )
    );
  };

  const replyToReview = (propertyId: string, reviewId: string, reply: string) => {
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              reviews: p.reviews.map((r) =>
                r.id === reviewId ? { ...r, ownerReply: reply } : r
              ),
            }
          : p
      )
    );
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        colleges: SEED_COLLEGES,
        properties,
        savedIds,
        toggleSaved,
        recentlyViewedIds,
        recordView,
        compareIds,
        toggleCompare,
        clearCompare,
        enquiries,
        addEnquiry,
        cancelEnquiry,
        replyEnquiry,
        updateEnquiryOwnerState,
        convertEnquiryToBooking,
        bookings,
        addBookingRequest,
        cancelBookingRequest,
        processBookingAllocation,
        roommates,
        addRoommateProfile,
        reports,
        addReport,
        resolveReport,
        notifications,
        markAllNotificationsRead,
        recentSearches,
        addRecentSearch,
        savedSearches,
        saveSearch,
        removeSavedSearch,
        addProperty,
        updateProperty,
        setListingStatus,
        duplicateProperty,
        removeProperty,
        addRoomToProperty,
        updateRoomInProperty,
        deleteRoomFromProperty,
        updateBedAvailability,
        setVerificationStatus,
        addReview,
        replyToReview,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
