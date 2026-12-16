'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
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
  NotificationPreferences,
  Property,
  PropertyReview,
  RoommateProfile,
  RoomTypeOption,
  SupportTicket,
  SuspiciousReport,
  VerificationStatus,
} from '@/types/studentstay';

interface SavedSearchAlert {
  id: string;
  label: string;
  query: string;
}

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
  addEnquiry: (
    enq: Omit<Enquiry, 'id' | 'status' | 'createdAt' | 'persistedToFirestore'>
  ) => Promise<Enquiry>;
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
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  notificationPrefs: NotificationPreferences;
  updateNotificationPrefs: (prefs: NotificationPreferences) => void;
  supportTickets: SupportTicket[];
  submitSupportTicket: (subject: string, details: string) => Promise<SupportTicket>;
  recentSearches: string[];
  addRecentSearch: (query: string) => void;
  savedSearches: SavedSearchAlert[];
  saveSearch: (label: string, query: string) => void;
  removeSavedSearch: (id: string) => void;
  addProperty: (
    prop: Omit<Property, 'id' | 'viewCount' | 'reviews' | 'lastAvailabilityUpdate'>,
    customId?: string
  ) => void;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  setListingStatus: (id: string, status: ListingStatus) => void;
  duplicateProperty: (id: string) => void;
  removeProperty: (id: string) => void;
  addRoomToProperty: (propertyId: string, room: Omit<RoomTypeOption, 'id'>) => void;
  updateRoomInProperty: (
    propertyId: string,
    roomId: string,
    updates: Partial<RoomTypeOption>
  ) => void;
  deleteRoomFromProperty: (propertyId: string, roomId: string) => void;
  updateBedAvailability: (
    propertyId: string,
    roomId: string,
    availableBeds: number
  ) => void;
  setVerificationStatus: (
    propertyId: string,
    status: VerificationStatus,
    notes?: string
  ) => void;
  addReview: (
    propertyId: string,
    review: Omit<PropertyReview, 'id' | 'createdAt' | 'status'>
  ) => void;
  replyToReview: (propertyId: string, reviewId: string, reply: string) => void;
}

const STORAGE_KEYS = {
  savedIds: 'studentstay_saved_ids',
  recentIds: 'studentstay_recent_ids',
  compareIds: 'studentstay_compare_ids',
  enquiries: 'studentstay_enquiries',
  bookings: 'studentstay_bookings',
  notifications: 'studentstay_notifications',
  recentSearches: 'studentstay_recent_searches',
  savedSearches: 'studentstay_saved_searches',
  notificationPrefs: 'studentstay_notification_prefs',
  supportTickets: 'studentstay_support_tickets',
  language: 'studentstay_language',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user, profile } = useAuth();

  const [language, setLanguageState] = useState<Language>('en');
  const [properties, setProperties] = useState<Property[]>(SEED_PROPERTIES);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(SEED_ENQUIRIES);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [roommates, setRoommates] = useState<RoommateProfile[]>(SEED_ROOMMATES);
  const [reports, setReports] = useState<SuspiciousReport[]>(SEED_REPORTS);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationPreferences>({
      enquiryAlerts: true,
      availabilityAlerts: true,
    });
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Vijayapura',
    'Bengaluru',
    'Pune',
  ]);
  const [savedSearches, setSavedSearches] = useState<SavedSearchAlert[]>([]);

  useEffect(() => {
    let mounted = true;
    const hydrateLocal = async () => {
      await Promise.resolve();
      if (!mounted) return;
      setLanguageState(readStorage<Language>(STORAGE_KEYS.language, 'en'));
      setSavedIds(readStorage<string[]>(STORAGE_KEYS.savedIds, []));
      setRecentlyViewedIds(readStorage<string[]>(STORAGE_KEYS.recentIds, []));
      setCompareIds(readStorage<string[]>(STORAGE_KEYS.compareIds, []));
      setEnquiries(readStorage<Enquiry[]>(STORAGE_KEYS.enquiries, SEED_ENQUIRIES));
      setBookings(readStorage<BookingRequest[]>(STORAGE_KEYS.bookings, []));
      setNotifications(
        readStorage<NotificationItem[]>(
          STORAGE_KEYS.notifications,
          SEED_NOTIFICATIONS
        )
      );
      setNotificationPrefs(
        readStorage<NotificationPreferences>(STORAGE_KEYS.notificationPrefs, {
          enquiryAlerts: true,
          availabilityAlerts: true,
        })
      );
      setSupportTickets(
        readStorage<SupportTicket[]>(STORAGE_KEYS.supportTickets, [])
      );
      setRecentSearches(
        readStorage<string[]>(STORAGE_KEYS.recentSearches, [
          'Vijayapura',
          'Bengaluru',
          'Pune',
        ])
      );
      setSavedSearches(
        readStorage<SavedSearchAlert[]>(STORAGE_KEYS.savedSearches, [])
      );
    };
    void hydrateLocal();
    return () => {
      mounted = false;
    };
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    writeStorage(STORAGE_KEYS.language, lang);
  };

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    let active = true;

    async function hydrateFromFirestore() {
      if (!db) return;
      try {
        // Rule-compliant public read: Verified & Active/Full properties only
        const publicPropsQuery = query(
          collection(db, 'properties'),
          where('verificationStatus', '==', 'Verified'),
          where('listingStatus', 'in', ['Active', 'Full'])
        );
        const [publicSnap, ownerSnap, adminSnap] = await Promise.all([
          getDocs(publicPropsQuery).catch(() => null),
          user
            ? getDocs(
                query(collection(db, 'properties'), where('ownerId', '==', user.uid))
              ).catch(() => null)
            : Promise.resolve(null),
          user && profile?.role === 'admin'
            ? getDocs(collection(db, 'properties')).catch(() => null)
            : Promise.resolve(null),
        ]);
        if (!active) return;

        const propMap = new Map<string, Property>();
        for (const snap of [publicSnap, ownerSnap, adminSnap]) {
          if (snap && !snap.empty) {
            for (const d of snap.docs) {
              propMap.set(d.id, { ...(d.data() as Property), id: d.id });
            }
          }
        }
        const liveProps = Array.from(propMap.values());
        if (liveProps.length > 0) {
          setProperties((prev) => {
            const liveIds = new Set(liveProps.map((p) => p.id));
            return [...liveProps, ...prev.filter((p) => !liveIds.has(p.id))];
          });
        }

        if (!user) return;

        // Scoped authenticated queries compliant with firestore.rules
        const roleFilterField = profile?.role === 'owner' ? 'ownerId' : 'studentId';
        const [enqSnap, bkSnap, notifSnap, userSnap] = await Promise.all([
          getDocs(
            query(collection(db, 'enquiries'), where(roleFilterField, '==', user.uid))
          ).catch(() => null),
          getDocs(
            query(collection(db, 'bookings'), where(roleFilterField, '==', user.uid))
          ).catch(() => null),
          getDocs(
            query(collection(db, 'notifications'), where('userId', '==', user.uid))
          ).catch(() => null),
          getDoc(doc(db, 'users', user.uid)).catch(() => null),
        ]);

        if (!active) return;

        if (enqSnap && !enqSnap.empty) {
          const liveEnqs = enqSnap.docs.map(
            (d) => ({ ...(d.data() as Enquiry), id: d.id, persistedToFirestore: true })
          );
          setEnquiries((prev) => {
            const liveIds = new Set(liveEnqs.map((e) => e.id));
            const merged = [...liveEnqs, ...prev.filter((e) => !liveIds.has(e.id))];
            writeStorage(STORAGE_KEYS.enquiries, merged);
            return merged;
          });
        }

        if (bkSnap && !bkSnap.empty) {
          const liveBookings = bkSnap.docs.map(
            (d) => ({
              ...(d.data() as BookingRequest),
              id: d.id,
              persistedToFirestore: true,
            })
          );
          setBookings((prev) => {
            const liveIds = new Set(liveBookings.map((b) => b.id));
            const merged = [
              ...liveBookings,
              ...prev.filter((b) => !liveIds.has(b.id) && !b.persistedToFirestore),
            ];
            writeStorage(STORAGE_KEYS.bookings, merged);
            return merged;
          });
        }

        if (notifSnap && !notifSnap.empty) {
          const liveNotifs = notifSnap.docs.map(
            (d) => ({ ...(d.data() as NotificationItem), id: d.id })
          );
          setNotifications((prev) => {
            const liveIds = new Set(liveNotifs.map((n) => n.id));
            const merged = [...liveNotifs, ...prev.filter((n) => !liveIds.has(n.id))];
            writeStorage(STORAGE_KEYS.notifications, merged);
            return merged;
          });
        }

        if (userSnap?.exists()) {
          const data = userSnap.data();
          if (Array.isArray(data.favourites)) {
            const favs = data.favourites as string[];
            setSavedIds(favs);
            writeStorage(STORAGE_KEYS.savedIds, favs);
          }
          if (Array.isArray(data.recentlyViewed)) {
            const rv = data.recentlyViewed as string[];
            setRecentlyViewedIds(rv);
            writeStorage(STORAGE_KEYS.recentIds, rv);
          }
          if (Array.isArray(data.recentSearches)) {
            const rs = data.recentSearches as string[];
            setRecentSearches(rs);
            writeStorage(STORAGE_KEYS.recentSearches, rs);
          }
          if (Array.isArray(data.savedSearches)) {
            const ss = data.savedSearches as SavedSearchAlert[];
            setSavedSearches(ss);
            writeStorage(STORAGE_KEYS.savedSearches, ss);
          }
          if (
            data.notificationPrefs &&
            typeof data.notificationPrefs === 'object'
          ) {
            const np = data.notificationPrefs as NotificationPreferences;
            setNotificationPrefs(np);
            writeStorage(STORAGE_KEYS.notificationPrefs, np);
          }
        }
      } catch {
        // Keep seeded & localStorage fallback cleanly
      }
    }

    hydrateFromFirestore();
    return () => {
      active = false;
    };
  }, [user, profile?.role]);

  const syncUserField = (fields: Record<string, unknown>) => {
    if (user && isFirebaseConfigured && db) {
      setDoc(
        doc(db, 'users', user.uid),
        { ...fields, updatedAt: new Date().toISOString() },
        { merge: true }
      ).catch(() => {});
    }
  };

  const pushNotification = (
    title: string,
    message: string,
    type: NotificationItem['type']
  ) => {
    if (type === 'enquiry' && !notificationPrefs.enquiryAlerts) return;
    if (type === 'availability' && !notificationPrefs.availabilityAlerts) return;

    const createdAt = new Date().toISOString().slice(0, 10);
    const localItem: NotificationItem = {
      id: `not-${Date.now()}`,
      ...(user ? { userId: user.uid } : {}),
      title,
      message,
      type,
      read: false,
      createdAt,
    };

    setNotifications((prev) => {
      const next = [localItem, ...prev];
      writeStorage(STORAGE_KEYS.notifications, next);
      return next;
    });

    if (user && isFirebaseConfigured && db) {
      addDoc(collection(db, 'notifications'), {
        userId: user.uid,
        title: title.slice(0, 120),
        message: message.slice(0, 500),
        type,
        read: false,
        createdAt,
      }).catch(() => {});
    }
  };

  const toggleSaved = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      writeStorage(STORAGE_KEYS.savedIds, next);
      syncUserField({ favourites: next.slice(0, 100) });
      return next;
    });
  };

  const recordView = (id: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 10);
      writeStorage(STORAGE_KEYS.recentIds, next);
      syncUserField({ recentlyViewed: next.slice(0, 20) });
      return next;
    });
    setProperties((prev) =>
      prev.map((p) => (p.id === id ? { ...p, viewCount: p.viewCount + 1 } : p))
    );
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      let next = prev;
      if (prev.includes(id)) next = prev.filter((x) => x !== id);
      else if (prev.length < 4) next = [...prev, id];
      writeStorage(STORAGE_KEYS.compareIds, next);
      return next;
    });
  };

  const clearCompare = () => {
    setCompareIds([]);
    writeStorage(STORAGE_KEYS.compareIds, []);
  };

  const addEnquiry = async (
    enq: Omit<Enquiry, 'id' | 'status' | 'createdAt' | 'persistedToFirestore'>
  ): Promise<Enquiry> => {
    const prop = properties.find((p) => p.id === enq.propertyId);
    const createdAt = new Date().toISOString().slice(0, 10);
    const status = enq.visitDate ? 'Visit Scheduled' : 'Pending';
    let docId = `enq-${Date.now()}`;
    let persisted = false;

    if (user && isFirebaseConfigured && db && prop && !prop.isDemo) {
      try {
        const firestorePayload: Record<string, unknown> = {
          propertyId: enq.propertyId,
          propertyName: enq.propertyName,
          studentId: user.uid,
          ownerId: prop.ownerId,
          studentName: enq.studentName,
          studentPhone: enq.studentPhone,
          collegeName: enq.collegeName || 'Independent Student',
          sharingPreference: enq.sharingPreference,
          message: enq.message,
          status,
          createdAt,
          ...(enq.budget !== undefined ? { budget: enq.budget } : {}),
          ...(enq.moveInDate ? { moveInDate: enq.moveInDate } : {}),
          ...(enq.visitDate ? { visitDate: enq.visitDate } : {}),
        };
        const ref = await addDoc(collection(db, 'enquiries'), firestorePayload);
        docId = ref.id;
        persisted = true;
      } catch {
        persisted = false;
      }
    }

    const newEnq: Enquiry = {
      ...enq,
      id: docId,
      studentId: user?.uid || 'guest-student',
      ...(prop ? { ownerId: prop.ownerId } : {}),
      status,
      createdAt,
      persistedToFirestore: persisted,
    };

    setEnquiries((prev) => {
      const next = [newEnq, ...prev];
      writeStorage(STORAGE_KEYS.enquiries, next);
      return next;
    });

    pushNotification(
      enq.visitDate ? 'Visit Request Recorded' : 'Enquiry Recorded',
      `Your ${enq.visitDate ? 'visit request' : 'enquiry'} for ${enq.propertyName} is saved in My Enquiries.`,
      'enquiry'
    );

    return newEnq;
  };

  const cancelEnquiry = (id: string) => {
    const existing = enquiries.find((e) => e.id === id);
    setEnquiries((prev) => {
      const next = prev.map((e) =>
        e.id === id ? { ...e, status: 'Cancelled' as const } : e
      );
      writeStorage(STORAGE_KEYS.enquiries, next);
      return next;
    });

    if (user && isFirebaseConfigured && db && existing?.persistedToFirestore) {
      updateDoc(doc(db, 'enquiries', id), {
        status: 'Cancelled',
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }
  };

  const addBookingRequest = async (
    req: Omit<BookingRequest, 'id' | 'status' | 'createdAt' | 'persistedToFirestore'>
  ): Promise<BookingRequest> => {
    const prop = properties.find((p) => p.id === req.propertyId);
    const createdAt = new Date().toISOString().slice(0, 10);
    let persisted = false;
    let docId = `bk-${Date.now()}`;

    if (user && isFirebaseConfigured && db && prop && !prop.isDemo) {
      try {
        const firestorePayload: Record<string, unknown> = {
          propertyId: req.propertyId,
          propertyName: req.propertyName,
          studentId: user.uid,
          ownerId: prop.ownerId,
          sharing: req.sharing,
          moveInDate: req.moveInDate,
          monthlyRent: req.monthlyRent,
          securityDeposit: req.securityDeposit,
          studentName: req.studentName,
          studentPhone: req.studentPhone,
          status: 'Requested',
          createdAt,
        };
        const ref = await addDoc(collection(db, 'bookings'), firestorePayload);
        docId = ref.id;
        persisted = true;
      } catch {
        persisted = false;
      }
    }

    const created: BookingRequest = {
      ...req,
      id: docId,
      studentId: user?.uid || 'guest-student',
      ...(prop ? { ownerId: prop.ownerId } : {}),
      status: 'Requested',
      createdAt,
      persistedToFirestore: persisted,
    };

    setBookings((prev) => {
      const next = [created, ...prev];
      writeStorage(STORAGE_KEYS.bookings, next);
      return next;
    });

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

    setBookings((prev) => {
      const next = prev.map((b) =>
        b.id === id ? { ...b, status: 'Cancelled' as const } : b
      );
      writeStorage(STORAGE_KEYS.bookings, next);
      return next;
    });

    if (user && isFirebaseConfigured && db && existing?.persistedToFirestore) {
      updateDoc(doc(db, 'bookings', id), {
        status: 'Cancelled',
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }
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
      setBookings((prev) => {
        const next = prev.map((b) =>
          b.id === bookingId ? { ...b, status: 'Rejected' as const } : b
        );
        writeStorage(STORAGE_KEYS.bookings, next);
        return next;
      });
      if (user && isFirebaseConfigured && db && target.persistedToFirestore) {
        updateDoc(doc(db, 'bookings', bookingId), {
          status: 'Rejected',
          updatedAt: new Date().toISOString(),
        }).catch(() => {});
      }
      pushNotification(
        'Booking Update',
        `Stay request for ${target.propertyName} was declined.`,
        'enquiry'
      );
      return { ok: true };
    }

    if (action === 'cancel') {
      cancelBookingRequest(bookingId);
      return { ok: true };
    }

    const prop = properties.find((p) => p.id === target.propertyId);
    const room =
      prop?.roomTypes.find((r) => r.id === opts?.roomId) ?? prop?.roomTypes[0];
    if (!prop || !room) {
      return { ok: false, error: 'No room type found for this property.' };
    }
    if (room.availableBeds <= 0) {
      return {
        ok: false,
        error: `No vacant beds left in ${room.sharing} sharing.`,
      };
    }

    const cleanBed =
      opts?.bedLabel?.trim() || `${room.sharing}-Bed-${room.availableBeds}`;
    const duplicateBed = bookings.some(
      (b) =>
        b.id !== bookingId &&
        b.propertyId === target.propertyId &&
        b.status === 'Confirmed' &&
        b.allocatedBedLabel?.toLowerCase() === cleanBed.toLowerCase()
    );
    if (duplicateBed) {
      return {
        ok: false,
        error: `Bed "${cleanBed}" is already allocated to an active booking.`,
      };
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

    const checkInDate = opts?.checkInDate || target.moveInDate;
    setBookings((prev) => {
      const next = prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Confirmed' as const,
              allocatedRoomId: room.id,
              allocatedBedLabel: cleanBed,
              checkInDate,
              checkOutDate: opts?.checkOutDate,
            }
          : b
      );
      writeStorage(STORAGE_KEYS.bookings, next);
      return next;
    });

    if (user && isFirebaseConfigured && db && target.persistedToFirestore) {
      updateDoc(doc(db, 'bookings', bookingId), {
        status: 'Confirmed',
        allocatedRoomId: room.id,
        allocatedBedLabel: cleanBed,
        checkInDate,
        ...(opts?.checkOutDate ? { checkOutDate: opts.checkOutDate } : {}),
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }

    pushNotification(
      'Booking Confirmed',
      `Your bed (${cleanBed}) at ${target.propertyName} is confirmed!`,
      'enquiry'
    );
    return { ok: true };
  };

  const replyEnquiry = (id: string, reply: string, scheduleVisit?: boolean) => {
    const nextStatus = scheduleVisit ? 'Visit Scheduled' : 'Responded';
    setEnquiries((prev) => {
      const next = prev.map((e) =>
        e.id === id ? { ...e, ownerReply: reply, status: nextStatus as Enquiry['status'] } : e
      );
      writeStorage(STORAGE_KEYS.enquiries, next);
      return next;
    });
    const existing = enquiries.find((e) => e.id === id);
    if (user && isFirebaseConfigured && db && existing?.persistedToFirestore) {
      updateDoc(doc(db, 'enquiries', id), {
        ownerReply: reply,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }
    pushNotification(
      'Owner Responded',
      `An owner replied to your enquiry: "${reply}"`,
      'enquiry'
    );
  };

  const updateEnquiryOwnerState = (
    id: string,
    updates: Partial<Pick<Enquiry, 'status' | 'ownerReply' | 'ownerNotes'>>
  ) => {
    setEnquiries((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...updates } : e));
      writeStorage(STORAGE_KEYS.enquiries, next);
      return next;
    });
    const existing = enquiries.find((e) => e.id === id);
    if (user && isFirebaseConfigured && db && existing?.persistedToFirestore) {
      updateDoc(doc(db, 'enquiries', id), {
        ...updates,
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }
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
      moveInDate:
        moveInDate || enq.visitDate || new Date().toISOString().slice(0, 10),
      monthlyRent: room ? room.monthlyRent + room.foodCharge : enq.budget ?? 7000,
      securityDeposit: room?.securityDeposit ?? 8000,
      studentName: enq.studentName,
      studentPhone: enq.studentPhone,
      status: 'Owner Review',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setBookings((prev) => {
      const next = [newBooking, ...prev];
      writeStorage(STORAGE_KEYS.bookings, next);
      return next;
    });
    updateEnquiryOwnerState(enquiryId, { status: 'Closed' });
  };

  const addRoommateProfile = (rmProfile: Omit<RoommateProfile, 'id'>) => {
    setRoommates((prev) => [{ ...rmProfile, id: `rmp-${Date.now()}` }, ...prev]);
  };

  const addReport = (propertyId: string, propertyName: string, reason: string) => {
    const createdAt = new Date().toISOString().slice(0, 10);
    const newRep: SuspiciousReport = {
      id: `rep-${Date.now()}`,
      propertyId,
      propertyName,
      reason,
      reportedBy: profile?.name || 'Student User',
      ...(user ? { reporterId: user.uid } : {}),
      status: 'Open',
      createdAt,
    };
    setReports((prev) => [newRep, ...prev]);

    const prop = properties.find((p) => p.id === propertyId);
    if (user && isFirebaseConfigured && db && prop && !prop.isDemo) {
      addDoc(collection(db, 'reports'), {
        propertyId,
        propertyName,
        reason,
        reportedBy: newRep.reportedBy,
        reporterId: user.uid,
        status: 'Open',
        createdAt,
      }).catch(() => {});
    }
  };

  const resolveReport = (id: string, status: 'Resolved' | 'Dismissed') => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      writeStorage(STORAGE_KEYS.notifications, next);
      return next;
    });
    if (user && isFirebaseConfigured && db && !id.startsWith('not-')) {
      updateDoc(doc(db, 'notifications', id), {
        read: true,
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      writeStorage(STORAGE_KEYS.notifications, next);
      return next;
    });
    if (user && isFirebaseConfigured && db) {
      const firestore = db;
      notifications.forEach((n) => {
        if (!n.read && !n.id.startsWith('not-')) {
          updateDoc(doc(firestore, 'notifications', n.id), {
            read: true,
            updatedAt: new Date().toISOString(),
          }).catch(() => {});
        }
      });
    }
  };

  const updateNotificationPrefs = (prefs: NotificationPreferences) => {
    setNotificationPrefs(prefs);
    writeStorage(STORAGE_KEYS.notificationPrefs, prefs);
    syncUserField({ notificationPrefs: prefs });
  };

  const submitSupportTicket = async (
    subject: string,
    details: string
  ): Promise<SupportTicket> => {
    const createdAt = new Date().toISOString().slice(0, 10);
    let docId = `sup-${Date.now()}`;
    let persisted = false;

    if (user && isFirebaseConfigured && db) {
      try {
        const ref = await addDoc(collection(db, 'support_tickets'), {
          userId: user.uid,
          subject: subject.trim(),
          details: details.trim(),
          status: 'Open',
          createdAt,
        });
        docId = ref.id;
        persisted = true;
      } catch {
        persisted = false;
      }
    }

    const ticket: SupportTicket = {
      id: docId,
      ...(user ? { userId: user.uid } : {}),
      subject: subject.trim(),
      details: details.trim(),
      status: 'Open',
      createdAt,
      persistedToFirestore: persisted,
    };

    setSupportTickets((prev) => {
      const next = [ticket, ...prev];
      writeStorage(STORAGE_KEYS.supportTickets, next);
      return next;
    });

    return ticket;
  };

  const addRecentSearch = (searchQuery: string) => {
    const clean = searchQuery.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [
        clean,
        ...prev.filter((q) => q.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 6);
      writeStorage(STORAGE_KEYS.recentSearches, next);
      syncUserField({ recentSearches: next.slice(0, 20) });
      return next;
    });
  };

  const saveSearch = (label: string, searchQuery: string) => {
    const entry: SavedSearchAlert = {
      id: `srch-${Date.now()}`,
      label,
      query: searchQuery,
    };
    setSavedSearches((prev) => {
      const next = [entry, ...prev].slice(0, 20);
      writeStorage(STORAGE_KEYS.savedSearches, next);
      syncUserField({ savedSearches: next });
      return next;
    });
    pushNotification(
      'Search Alert Saved',
      `We will notify you when stays matching "${label}" are updated.`,
      'saved'
    );
  };

  const removeSavedSearch = (id: string) => {
    setSavedSearches((prev) => {
      const next = prev.filter((s) => s.id !== id);
      writeStorage(STORAGE_KEYS.savedSearches, next);
      syncUserField({ savedSearches: next });
      return next;
    });
  };

  const canPersistProperty = (id: string) =>
    Boolean(
      user &&
        isFirebaseConfigured &&
        db &&
        !id.startsWith('demo-') &&
        !id.startsWith('pg-')
    );

  const syncPropertyToFirestore = (
    id: string,
    updates: Record<string, unknown>
  ) => {
    if (!canPersistProperty(id) || !db) return;
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(updates)) {
      if (
        v !== undefined &&
        k !== 'id' &&
        k !== 'ownerId' &&
        k !== 'verificationStatus' &&
        k !== 'verificationNotes' &&
        k !== 'createdAt'
      ) {
        if (k === 'photos' && Array.isArray(v)) {
          const httpPhotos = v.filter(
            (u): u is string => typeof u === 'string' && /^https?:\/\//i.test(u)
          );
          if (httpPhotos.length > 0) clean[k] = httpPhotos;
        } else {
          clean[k] = v;
        }
      }
    }
    clean.updatedAt = new Date().toISOString();
    updateDoc(doc(db, 'properties', id), clean).catch(() => {});
  };

  const addProperty = (
    prop: Omit<Property, 'id' | 'viewCount' | 'reviews' | 'lastAvailabilityUpdate'>,
    customId?: string
  ) => {
    const newProp: Property = {
      ...prop,
      id: customId || `pg-${Date.now()}`,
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
        p.id === id
          ? { ...p, ...updates, lastAvailabilityUpdate: 'Just now' }
          : p
      )
    );
    syncPropertyToFirestore(id, {
      ...updates,
      lastAvailabilityUpdate: new Date().toISOString().slice(0, 10),
    });
  };

  const setListingStatus = (id: string, status: ListingStatus) => {
    const target = properties.find((p) => p.id === id);
    const updatedRooms =
      target && status === 'Full'
        ? target.roomTypes.map((r) => ({ ...r, availableBeds: 0 }))
        : target?.roomTypes;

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
    syncPropertyToFirestore(id, {
      listingStatus: status,
      ...(updatedRooms ? { roomTypes: updatedRooms } : {}),
      lastAvailabilityUpdate: new Date().toISOString().slice(0, 10),
    });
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
    setProperties((prev) => prev.filter((p) => p.id !== id));
    if (canPersistProperty(id) && db) {
      deleteDoc(doc(db, 'properties', id)).catch(() => {});
    }
  };

  const addRoomToProperty = (
    propertyId: string,
    room: Omit<RoomTypeOption, 'id'>
  ) => {
    const safeMaint = Math.max(
      0,
      Math.min(room.totalBeds, room.maintenanceBeds ?? 0)
    );
    const safeAvail = Math.max(
      0,
      Math.min(room.totalBeds - safeMaint, room.availableBeds)
    );
    const newRoom: RoomTypeOption = {
      ...room,
      id: `rm-${Date.now()}`,
      maintenanceBeds: safeMaint,
      availableBeds: safeAvail,
    };
    const target = properties.find((p) => p.id === propertyId);

    setProperties((prev) =>
      prev.map((p) => {
        if (p.id !== propertyId) return p;
        return {
          ...p,
          lastAvailabilityUpdate: 'Just now',
          roomTypes: [...p.roomTypes, newRoom],
        };
      })
    );
    if (target) {
      syncPropertyToFirestore(propertyId, {
        roomTypes: [...target.roomTypes, newRoom],
        lastAvailabilityUpdate: new Date().toISOString().slice(0, 10),
      });
    }
  };

  const updateRoomInProperty = (
    propertyId: string,
    roomId: string,
    updates: Partial<RoomTypeOption>
  ) => {
    const computeUpdatedRooms = (rooms: RoomTypeOption[]) =>
      rooms.map((r) => {
        if (r.id !== roomId) return r;
        const merged = { ...r, ...updates };
        const total = Math.max(1, merged.totalBeds);
        const maint = Math.max(
          0,
          Math.min(total, merged.maintenanceBeds ?? 0)
        );
        const avail = Math.max(
          0,
          Math.min(total - maint, merged.availableBeds)
        );
        return {
          ...merged,
          totalBeds: total,
          maintenanceBeds: maint,
          availableBeds: avail,
        };
      });

    const target = properties.find((p) => p.id === propertyId);
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              lastAvailabilityUpdate: 'Just now',
              roomTypes: computeUpdatedRooms(p.roomTypes),
            }
          : p
      )
    );
    if (target) {
      syncPropertyToFirestore(propertyId, {
        roomTypes: computeUpdatedRooms(target.roomTypes),
        lastAvailabilityUpdate: new Date().toISOString().slice(0, 10),
      });
    }
  };

  const deleteRoomFromProperty = (propertyId: string, roomId: string) => {
    const target = properties.find((p) => p.id === propertyId);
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
    if (target) {
      const remaining = target.roomTypes.filter((r) => r.id !== roomId);
      if (remaining.length > 0) {
        syncPropertyToFirestore(propertyId, {
          roomTypes: remaining,
          lastAvailabilityUpdate: new Date().toISOString().slice(0, 10),
        });
      }
    }
  };

  const updateBedAvailability = (
    propertyId: string,
    roomId: string,
    availableBeds: number
  ) => {
    const computeRooms = (rooms: RoomTypeOption[]) =>
      rooms.map((r) =>
        r.id === roomId
          ? {
              ...r,
              availableBeds: Math.max(
                0,
                Math.min(r.totalBeds, availableBeds)
              ),
            }
          : r
      );
    const target = properties.find((p) => p.id === propertyId);
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              lastAvailabilityUpdate: 'Just now',
              roomTypes: computeRooms(p.roomTypes),
            }
          : p
      )
    );
    if (target) {
      syncPropertyToFirestore(propertyId, {
        roomTypes: computeRooms(target.roomTypes),
        lastAvailabilityUpdate: new Date().toISOString().slice(0, 10),
      });
    }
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
          ? {
              ...p,
              verificationStatus: status,
              verificationNotes: notes ?? p.verificationNotes,
            }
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
    const createdAt = new Date().toISOString().slice(0, 10);
    const newRev: PropertyReview = {
      ...review,
      propertyId,
      ...(user ? { studentId: user.uid } : {}),
      id: `rev-${Date.now()}`,
      createdAt,
      status: 'Approved',
    };
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId ? { ...p, reviews: [newRev, ...p.reviews] } : p
      )
    );

    const prop = properties.find((p) => p.id === propertyId);
    if (user && isFirebaseConfigured && db && prop && !prop.isDemo) {
      addDoc(collection(db, 'reviews'), {
        propertyId,
        studentId: user.uid,
        studentName: review.studentName,
        collegeName: review.collegeName,
        stayDuration: review.stayDuration,
        cleanliness: review.cleanliness,
        food: review.food,
        internet: review.internet,
        facilities: review.facilities,
        ownerResponsiveness: review.ownerResponsiveness,
        comment: review.comment,
        status: 'Approved',
        createdAt,
      }).catch(() => {});
    }
  };

  const replyToReview = (
    propertyId: string,
    reviewId: string,
    reply: string
  ) => {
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
        markNotificationRead,
        markAllNotificationsRead,
        notificationPrefs,
        updateNotificationPrefs,
        supportTickets,
        submitSupportTicket,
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
