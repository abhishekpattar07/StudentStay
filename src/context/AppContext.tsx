'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { canManageProperty, isSafeHttpsUrl } from '@/lib/intelligence';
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
  ChatMessage,
  ChatThread,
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
  propertiesLoading: boolean;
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
  chatThreads: ChatThread[];
  chatMessages: Record<string, ChatMessage[]>;
  startOrGetChatThread: (propertyId: string) => Promise<ChatThread | null>;
  sendChatMessage: (
    threadId: string,
    text: string,
    senderRole: 'student' | 'owner'
  ) => Promise<void>;
  markChatThreadRead: (threadId: string, viewerRole: 'student' | 'owner') => void;
  subscribeToThreadMessages: (threadId: string) => () => void;
}

const STORAGE_KEYS = {
  customProperties: 'studentstay_custom_properties',
  chatThreads: 'studentstay_chat_threads',
  chatMessages: 'studentstay_chat_messages',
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

function createLocalId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeFirestoreProperty(
  id: string,
  raw: Partial<Property>
): Property {
  const defaultPhoto =
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80';
  return {
    ...(raw as Property),
    id,
    nearbyCollegeIds: Array.isArray(raw.nearbyCollegeIds)
      ? raw.nearbyCollegeIds
      : [],
    mealTypes: Array.isArray(raw.mealTypes) ? raw.mealTypes : [],
    facilities: Array.isArray(raw.facilities) ? raw.facilities : [],
    rules: Array.isArray(raw.rules) ? raw.rules : [],
    photos:
      Array.isArray(raw.photos) && raw.photos.length > 0
        ? raw.photos
        : [defaultPhoto],
    roomTypes: Array.isArray(raw.roomTypes) ? raw.roomTypes : [],
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
    viewCount: typeof raw.viewCount === 'number' ? raw.viewCount : 0,
    lastAvailabilityUpdate: raw.lastAvailabilityUpdate || 'Just now',
  };
}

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
  const [propertiesLoading, setPropertiesLoading] = useState<boolean>(
    Boolean(isFirebaseConfigured && db)
  );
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
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([]);
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>(
    {}
  );
  const prevUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const hydrateLocal = async () => {
      await Promise.resolve();
      if (!mounted) return;
      setLanguageState(readStorage<Language>(STORAGE_KEYS.language, 'en'));
      const savedCustomProps = readStorage<Property[]>(
        STORAGE_KEYS.customProperties,
        []
      );
      if (savedCustomProps.length > 0) {
        setProperties((prev) => {
          const customIds = new Set(savedCustomProps.map((p) => p.id));
          return [
            ...savedCustomProps,
            ...prev.filter((p) => !customIds.has(p.id)),
          ];
        });
      }
      setChatThreads(readStorage<ChatThread[]>(STORAGE_KEYS.chatThreads, []));
      setChatMessages(
        readStorage<Record<string, ChatMessage[]>>(STORAGE_KEYS.chatMessages, {})
      );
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
    const currentUid = user?.uid ?? null;
    if (prevUserIdRef.current && prevUserIdRef.current !== currentUid) {
      // Clear previous signed-in user's in-memory private state when logging out or switching accounts
      setSavedIds([]);
      setRecentlyViewedIds([]);
      setCompareIds([]);
      setEnquiries([]);
      setBookings([]);
      setNotifications([]);
      setSavedSearches([]);
      setSupportTickets([]);
      setChatThreads([]);
      setChatMessages({});
      setProperties(SEED_PROPERTIES);
    }
    prevUserIdRef.current = currentUid;
  }, [user?.uid]);

  // Real-time Firestore listener for public, owner, and admin property listings
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    let active = true;
    const buckets: Record<
      'verified' | 'pending' | 'owner' | 'admin',
      Map<string, Property>
    > = {
      verified: new Map(),
      pending: new Map(),
      owner: new Map(),
      admin: new Map(),
    };

    const syncBuckets = () => {
      if (!active) return;
      const combined = new Map<string, Property>();
      for (const bucket of [
        buckets.verified,
        buckets.pending,
        buckets.owner,
        buckets.admin,
      ]) {
        bucket.forEach((prop, id) => {
          combined.set(id, prop);
        });
      }
      const liveProps = Array.from(combined.values()).sort((a, b) =>
        (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
      );
      setProperties((prev) => {
        const liveIds = new Set(liveProps.map((p) => p.id));
        const localUnsynced = prev.filter(
          (p) => !p.isDemo && p.id.startsWith('pg-') && !p.id.startsWith('pg-vij-') && p.id !== 'pg-2' && !liveIds.has(p.id)
        );
        const seedFiltered = SEED_PROPERTIES.filter((p) => !liveIds.has(p.id));
        return [...liveProps, ...localUnsynced, ...seedFiltered];
      });
      setPropertiesLoading(false);
    };

    const unsubs: Array<() => void> = [];

    const verifiedPropsQuery = query(
      collection(db, 'properties'),
      where('listingStatus', 'in', ['Active', 'Full']),
      where('verificationStatus', '==', 'Verified')
    );
    const pendingPropsQuery = query(
      collection(db, 'properties'),
      where('listingStatus', 'in', ['Active', 'Full']),
      where('verificationStatus', '==', 'Pending')
    );

    unsubs.push(
      onSnapshot(
        verifiedPropsQuery,
        (snap) => {
          buckets.verified = new Map(
            snap.docs.map((d) => [
              d.id,
              normalizeFirestoreProperty(d.id, d.data() as Partial<Property>),
            ])
          );
          syncBuckets();
        },
        () => {
          if (active) setPropertiesLoading(false);
        }
      )
    );
    unsubs.push(
      onSnapshot(
        pendingPropsQuery,
        (snap) => {
          buckets.pending = new Map(
            snap.docs.map((d) => [
              d.id,
              normalizeFirestoreProperty(d.id, d.data() as Partial<Property>),
            ])
          );
          syncBuckets();
        },
        () => {
          if (active) setPropertiesLoading(false);
        }
      )
    );

    if (user) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'properties'), where('ownerId', '==', user.uid)),
          (snap) => {
            buckets.owner = new Map(
              snap.docs.map((d) => [
                d.id,
                normalizeFirestoreProperty(d.id, d.data() as Partial<Property>),
              ])
            );
            syncBuckets();
          },
          () => {}
        )
      );
      if (profile?.role === 'admin') {
        unsubs.push(
          onSnapshot(
            collection(db, 'properties'),
            (snap) => {
              buckets.admin = new Map(
                snap.docs.map((d) => [
                  d.id,
                  normalizeFirestoreProperty(
                    d.id,
                    d.data() as Partial<Property>
                  ),
                ])
              );
              syncBuckets();
            },
            () => {}
          )
        );
      }
    }

    return () => {
      active = false;
      unsubs.forEach((u) => u());
    };
  }, [user, profile?.role]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user) return;
    let active = true;

    async function hydrateUserCollections() {
      if (!db || !user) return;
      try {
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

        if (enqSnap) {
          const liveEnqs = enqSnap.docs.map(
            (d) => ({ ...(d.data() as Enquiry), id: d.id, persistedToFirestore: true })
          );
          setEnquiries(liveEnqs);
          writeStorage(STORAGE_KEYS.enquiries, liveEnqs);
        }

        if (bkSnap) {
          const liveBookings = bkSnap.docs.map(
            (d) => ({
              ...(d.data() as BookingRequest),
              id: d.id,
              persistedToFirestore: true,
            })
          );
          setBookings(liveBookings);
          writeStorage(STORAGE_KEYS.bookings, liveBookings);
        }

        if (notifSnap) {
          const liveNotifs = notifSnap.docs.map(
            (d) => ({ ...(d.data() as NotificationItem), id: d.id })
          );
          setNotifications(liveNotifs);
          writeStorage(STORAGE_KEYS.notifications, liveNotifs);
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

    hydrateUserCollections();
    return () => {
      active = false;
    };
  }, [user, profile?.role]);

  // Real-time Firestore listener for Student <-> Owner chat threads
  useEffect(() => {
    if (!user || !isFirebaseConfigured || !db) return;
    const roleFilterField = profile?.role === 'owner' ? 'ownerId' : 'studentId';
    const q = query(
      collection(db, 'chats'),
      where(roleFilterField, '==', user.uid)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const liveThreads: ChatThread[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<ChatThread, 'id'>),
          id: d.id,
          persistedToFirestore: true,
        }));
        setChatThreads((prev) => {
          const liveIds = new Set(liveThreads.map((t) => t.id));
          const merged = [
            ...liveThreads,
            ...prev.filter((t) => !liveIds.has(t.id) && !t.persistedToFirestore),
          ].sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
          writeStorage(STORAGE_KEYS.chatThreads, merged);
          return merged;
        });
      },
      () => {
        // Ignore if rules do not yet include chats collection
      }
    );
    return () => unsub();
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
    if (!isOwnedProperty(target.propertyId) && target.ownerId !== user?.uid) {
      return { ok: false, error: 'Only the property owner can manage this booking.' };
    }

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
    const existing = enquiries.find((e) => e.id === id);
    if (!existing || (!isOwnedProperty(existing.propertyId) && existing.ownerId !== user?.uid)) {
      return;
    }
    const nextStatus = scheduleVisit ? 'Visit Scheduled' : 'Responded';
    setEnquiries((prev) => {
      const next = prev.map((e) =>
        e.id === id ? { ...e, ownerReply: reply, status: nextStatus as Enquiry['status'] } : e
      );
      writeStorage(STORAGE_KEYS.enquiries, next);
      return next;
    });
    if (user && isFirebaseConfigured && db && existing.persistedToFirestore) {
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
    const existing = enquiries.find((e) => e.id === id);
    if (!existing || (!isOwnedProperty(existing.propertyId) && existing.ownerId !== user?.uid)) {
      return;
    }
    setEnquiries((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...updates } : e));
      writeStorage(STORAGE_KEYS.enquiries, next);
      return next;
    });
    if (user && isFirebaseConfigured && db && existing.persistedToFirestore) {
      updateDoc(doc(db, 'enquiries', id), {
        ...updates,
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }
  };

  const convertEnquiryToBooking = (enquiryId: string, moveInDate: string) => {
    const enq = enquiries.find((e) => e.id === enquiryId);
    if (!enq || (!isOwnedProperty(enq.propertyId) && enq.ownerId !== user?.uid)) {
      return;
    }
    const prop = properties.find((p) => p.id === enq.propertyId);
    const room =
      prop?.roomTypes.find((r) => r.sharing === enq.sharingPreference) ??
      prop?.roomTypes[0];

    const newBooking: BookingRequest = {
      id: createLocalId('bk'),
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
    if (!user || profile?.role !== 'admin') return;
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    if (isFirebaseConfigured && db && !id.startsWith('rep-')) {
      updateDoc(doc(db, 'reports', id), {
        status,
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }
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

  const isOwnedProperty = (propertyId: string) => {
    const target = properties.find((p) => p.id === propertyId);
    return target && canManageProperty(target, user?.uid) ? target : undefined;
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
          const httpsPhotos = v.filter(
            (u): u is string => typeof u === 'string' && isSafeHttpsUrl(u)
          );
          if (httpsPhotos.length > 0) clean[k] = httpsPhotos;
        } else if (k === 'videoUrl') {
          if (typeof v === 'string' && isSafeHttpsUrl(v)) {
            clean[k] = v.trim();
          }
        } else {
          clean[k] = v;
        }
      }
    }
    clean.updatedAt = new Date().toISOString();
    updateDoc(doc(db, 'properties', id), clean).catch(() => {});
  };

  const persistCustomProperties = (list: Property[]) => {
    writeStorage(
      STORAGE_KEYS.customProperties,
      list.filter((p) => !p.isDemo)
    );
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
    setProperties((prev) => {
      const next = [newProp, ...prev];
      persistCustomProperties(next);
      return next;
    });
  };

  const updateProperty = (id: string, updates: Partial<Property>) => {
    if (!isOwnedProperty(id)) return;
    setProperties((prev) => {
      const next = prev.map((p) =>
        p.id === id
          ? { ...p, ...updates, lastAvailabilityUpdate: 'Just now' }
          : p
      );
      persistCustomProperties(next);
      return next;
    });
    syncPropertyToFirestore(id, {
      ...updates,
      lastAvailabilityUpdate: new Date().toISOString().slice(0, 10),
    });
  };

  const setListingStatus = (id: string, status: ListingStatus) => {
    const target = isOwnedProperty(id);
    if (!target) return;
    const updatedRooms =
      status === 'Full'
        ? target.roomTypes.map((r) => ({ ...r, availableBeds: 0 }))
        : target.roomTypes;

    setProperties((prev) => {
      const next = prev.map((p) =>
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
      );
      persistCustomProperties(next);
      return next;
    });
    syncPropertyToFirestore(id, {
      listingStatus: status,
      ...(updatedRooms ? { roomTypes: updatedRooms } : {}),
      lastAvailabilityUpdate: new Date().toISOString().slice(0, 10),
    });
  };

  const duplicateProperty = (id: string) => {
    if (!user || !isOwnedProperty(id)) return;
    const source = properties.find((p) => p.id === id);
    if (!source || !canManageProperty(source, user.uid)) return;

    const now = new Date().toISOString();
    const copyPayload = {
      name: `${source.name} (Copy)`.slice(0, 120),
      ownerId: user.uid,
      ownerName: source.ownerName,
      ownerPhone: source.ownerPhone,
      type: source.type,
      gender: source.gender,
      city: source.city,
      state: source.state ?? '',
      locality: source.locality,
      address: source.address,
      pincode: source.pincode,
      lat: source.lat,
      lng: source.lng,
      nearbyCollegeIds: source.nearbyCollegeIds,
      description: source.description,
      foodAvailable: source.foodAvailable,
      mealTypes: source.mealTypes,
      facilities: source.facilities,
      rules: source.rules,
      photos: source.photos.filter((u) => isSafeHttpsUrl(u)).length > 0
        ? source.photos.filter((u) => isSafeHttpsUrl(u))
        : ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80'],
      ...(source.videoUrl && isSafeHttpsUrl(source.videoUrl) ? { videoUrl: source.videoUrl } : {}),
      roomTypes: source.roomTypes,
      listingStatus: 'Draft' as const,
      verificationStatus: 'Pending' as const,
      isDemo: false,
      viewCount: 0,
      reviews: [] as PropertyReview[],
      lastAvailabilityUpdate: now.slice(0, 10),
      createdAt: now,
    };

    if (isFirebaseConfigured && db) {
      addDoc(collection(db, 'properties'), copyPayload)
        .then((ref) => {
          setProperties((prev) => {
            if (prev.some((p) => p.id === ref.id)) return prev;
            const next: Property[] = [{ ...copyPayload, id: ref.id }, ...prev];
            persistCustomProperties(next);
            return next;
          });
        })
        .catch(() => {});
      return;
    }

    const tempId = `pg-${Date.now()}`;
    setProperties((prev) => {
      const next: Property[] = [{ ...copyPayload, id: tempId }, ...prev];
      persistCustomProperties(next);
      return next;
    });
  };

  const removeProperty = (id: string) => {
    if (!isOwnedProperty(id)) return;
    setProperties((prev) => {
      const next = prev.filter((p) => p.id !== id);
      persistCustomProperties(next);
      return next;
    });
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
    const target = isOwnedProperty(propertyId);
    if (!target) return;

    setProperties((prev) => {
      const next = prev.map((p) => {
        if (p.id !== propertyId) return p;
        return {
          ...p,
          lastAvailabilityUpdate: 'Just now',
          roomTypes: [...p.roomTypes, newRoom],
        };
      });
      persistCustomProperties(next);
      return next;
    });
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

    const target = isOwnedProperty(propertyId);
    if (!target) return;
    setProperties((prev) => {
      const next = prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              lastAvailabilityUpdate: 'Just now',
              roomTypes: computeUpdatedRooms(p.roomTypes),
            }
          : p
      );
      persistCustomProperties(next);
      return next;
    });
    syncPropertyToFirestore(propertyId, {
      roomTypes: computeUpdatedRooms(target.roomTypes),
      lastAvailabilityUpdate: new Date().toISOString().slice(0, 10),
    });
  };

  const deleteRoomFromProperty = (propertyId: string, roomId: string) => {
    const target = isOwnedProperty(propertyId);
    if (!target) return;
    setProperties((prev) => {
      const next = prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              lastAvailabilityUpdate: 'Just now',
              roomTypes: p.roomTypes.filter((r) => r.id !== roomId),
            }
          : p
      );
      persistCustomProperties(next);
      return next;
    });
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
    const target = isOwnedProperty(propertyId);
    if (!target) return;
    setProperties((prev) => {
      const next = prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              lastAvailabilityUpdate: 'Just now',
              roomTypes: computeRooms(p.roomTypes),
            }
          : p
      );
      persistCustomProperties(next);
      return next;
    });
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
    if (!user || profile?.role !== 'admin') return;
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
      status: 'Pending',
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
        status: 'Pending',
        createdAt,
      }).catch(() => {});
    }
  };

  const replyToReview = (
    propertyId: string,
    reviewId: string,
    reply: string
  ) => {
    if (!isOwnedProperty(propertyId)) return;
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

  const startOrGetChatThread = async (
    propertyId: string
  ): Promise<ChatThread | null> => {
    const prop = properties.find((p) => p.id === propertyId);
    if (!prop) return null;

    const studentUid = user?.uid || 'guest-student';
    const existing = chatThreads.find(
      (t) => t.propertyId === propertyId && t.studentId === studentUid
    );
    if (existing) return existing;

    const threadId = `${propertyId}__${studentUid}`.replace(/[^a-zA-Z0-9_-]/g, '_');
    const now = new Date().toISOString();
    const newThread: ChatThread = {
      id: threadId,
      propertyId: prop.id,
      propertyName: prop.name,
      propertyLocality: `${prop.locality}, ${prop.city}`,
      studentId: studentUid,
      studentName: profile?.name || user?.displayName || 'Student',
      ...(profile?.phone ? { studentPhone: profile.phone } : {}),
      ownerId: prop.ownerId || 'own-local',
      ownerName: prop.ownerName || 'Property Owner',
      lastMessage: 'Started conversation',
      lastSenderRole: 'student',
      lastMessageAt: now,
      unreadByStudent: 0,
      unreadByOwner: 0,
      createdAt: now,
      persistedToFirestore: false,
    };

    if (user && isFirebaseConfigured && db && !prop.isDemo) {
      try {
        const threadRef = doc(db, 'chats', threadId);
        const existingSnap = await getDoc(threadRef);
        if (existingSnap.exists()) {
          const data = existingSnap.data() as Omit<ChatThread, 'id'>;
          const hydratedThread: ChatThread = {
            ...data,
            id: existingSnap.id,
            persistedToFirestore: true,
          };
          setChatThreads((prev) => {
            if (prev.some((t) => t.id === hydratedThread.id)) return prev;
            const next = [hydratedThread, ...prev];
            writeStorage(STORAGE_KEYS.chatThreads, next);
            return next;
          });
          return hydratedThread;
        }

        const firestorePayload = {
          id: threadId,
          propertyId: newThread.propertyId,
          propertyName: newThread.propertyName,
          propertyLocality: newThread.propertyLocality,
          studentId: newThread.studentId,
          studentName: newThread.studentName,
          ...(newThread.studentPhone ? { studentPhone: newThread.studentPhone } : {}),
          ownerId: newThread.ownerId,
          ownerName: newThread.ownerName,
          lastMessage: newThread.lastMessage,
          lastSenderRole: newThread.lastSenderRole,
          lastMessageAt: newThread.lastMessageAt,
          unreadByStudent: 0,
          unreadByOwner: 0,
          createdAt: now,
          updatedAt: now,
        };
        await setDoc(threadRef, firestorePayload);
        newThread.persistedToFirestore = true;
      } catch {
        newThread.persistedToFirestore = false;
      }
    }

    setChatThreads((prev) => {
      if (prev.some((t) => t.id === threadId)) return prev;
      const next = [newThread, ...prev];
      writeStorage(STORAGE_KEYS.chatThreads, next);
      return next;
    });

    return newThread;
  };

  const sendChatMessage = async (
    threadId: string,
    text: string,
    senderRole: 'student' | 'owner'
  ) => {
    const cleanText = text.trim();
    if (!cleanText) return;

    const thread = chatThreads.find((t) => t.id === threadId);
    const now = new Date().toISOString();
    const senderId =
      user?.uid || (senderRole === 'owner' ? thread?.ownerId || 'own-local' : 'guest-student');
    const senderName =
      senderRole === 'owner'
        ? profile?.role === 'owner'
          ? profile.name
          : thread?.ownerName || 'Property Owner'
        : profile?.name || user?.displayName || thread?.studentName || 'Student';

    const localMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      threadId,
      senderId,
      senderRole,
      senderName,
      text: cleanText,
      createdAt: now,
    };

    setChatMessages((prev) => {
      const existingList = prev[threadId] ?? [];
      const next = { ...prev, [threadId]: [...existingList, localMsg] };
      writeStorage(STORAGE_KEYS.chatMessages, next);
      return next;
    });

    setChatThreads((prev) => {
      const next = prev
        .map((t) =>
          t.id === threadId
            ? {
                ...t,
                lastMessage: cleanText,
                lastSenderRole: senderRole,
                lastMessageAt: now,
                unreadByOwner:
                  senderRole === 'student' ? t.unreadByOwner + 1 : t.unreadByOwner,
                unreadByStudent:
                  senderRole === 'owner' ? t.unreadByStudent + 1 : t.unreadByStudent,
              }
            : t
        )
        .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
      writeStorage(STORAGE_KEYS.chatThreads, next);
      return next;
    });

    if (user && isFirebaseConfigured && db) {
      try {
        if (thread && !thread.persistedToFirestore) {
          await setDoc(
            doc(db, 'chats', threadId),
            {
              id: threadId,
              propertyId: thread.propertyId,
              propertyName: thread.propertyName,
              ...(thread.propertyLocality
                ? { propertyLocality: thread.propertyLocality }
                : {}),
              studentId: thread.studentId,
              studentName: thread.studentName,
              ...(thread.studentPhone ? { studentPhone: thread.studentPhone } : {}),
              ownerId: thread.ownerId,
              ownerName: thread.ownerName,
              lastMessage: cleanText,
              lastSenderRole: senderRole,
              lastMessageAt: now,
              unreadByOwner: senderRole === 'student' ? 1 : 0,
              unreadByStudent: senderRole === 'owner' ? 1 : 0,
              createdAt: thread.createdAt,
              updatedAt: now,
            },
            { merge: true }
          );
        } else {
          await updateDoc(doc(db, 'chats', threadId), {
            lastMessage: cleanText,
            lastSenderRole: senderRole,
            lastMessageAt: now,
            unreadByOwner:
              senderRole === 'student' ? (thread?.unreadByOwner ?? 0) + 1 : 0,
            unreadByStudent:
              senderRole === 'owner' ? (thread?.unreadByStudent ?? 0) + 1 : 0,
            updatedAt: now,
          });
        }

        await addDoc(collection(db, 'chats', threadId, 'messages'), {
          threadId,
          senderId: user.uid,
          senderRole,
          senderName,
          text: cleanText,
          createdAt: now,
        });
      } catch {
        // Keep optimistic local chat message on Firestore failure
      }
    }
  };

  const markChatThreadRead = (
    threadId: string,
    viewerRole: 'student' | 'owner'
  ) => {
    const existing = chatThreads.find((t) => t.id === threadId);
    if (!existing) return;
    if (
      (viewerRole === 'student' && existing.unreadByStudent === 0) ||
      (viewerRole === 'owner' && existing.unreadByOwner === 0)
    ) {
      return;
    }

    setChatThreads((prev) => {
      const next = prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadByStudent: viewerRole === 'student' ? 0 : t.unreadByStudent,
              unreadByOwner: viewerRole === 'owner' ? 0 : t.unreadByOwner,
            }
          : t
      );
      writeStorage(STORAGE_KEYS.chatThreads, next);
      return next;
    });

    if (user && isFirebaseConfigured && db && existing.persistedToFirestore) {
      updateDoc(doc(db, 'chats', threadId), {
        ...(viewerRole === 'student'
          ? { unreadByStudent: 0 }
          : { unreadByOwner: 0 }),
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }
  };

  const subscribeToThreadMessages = (threadId: string) => {
    if (!user || !isFirebaseConfigured || !db || !threadId) {
      return () => {};
    }
    const q = query(
      collection(db, 'chats', threadId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) return;
        const msgs: ChatMessage[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<ChatMessage, 'id'>),
          id: d.id,
        }));
        setChatMessages((prev) => {
          const next = { ...prev, [threadId]: msgs };
          writeStorage(STORAGE_KEYS.chatMessages, next);
          return next;
        });
      },
      () => {
        // Ignore snapshot errors on unpersisted/demo threads
      }
    );
    return () => unsub();
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        colleges: SEED_COLLEGES,
        properties,
        propertiesLoading,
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
        chatThreads,
        chatMessages,
        startOrGetChatThread,
        sendChatMessage,
        markChatThreadRead,
        subscribeToThreadMessages,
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
