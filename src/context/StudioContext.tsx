import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { createDemoDataset, createDemoUsers, STUDIO_AVATARS } from '../data/demoSeed';
import {
  KeyMode,
  LyricSection,
  PersonaMapping,
  ShareAccess,
  Song,
  SongLanguage,
  SongRevision,
  SongShare,
  SongStatus,
  UserProfile,
  UserRole,
  UserStatus,
} from '../types';

const BOOTSTRAPPED_ADMIN_EMAIL = 'allyssya.harith@gmail.com';
const LOCAL_SESSION_KEY = 'lirikku_local_session_v1';

interface ToastState {
  message: string;
  tone: 'success' | 'info' | 'error';
}

export interface NewSongPayload {
  title: string;
  genre: string;
  keyRoot: string;
  keyMode: KeyMode;
  bpm: number | null;
  timeSignature: string;
  language: SongLanguage;
  tags: string[];
  description: string;
}

export interface UpdateSongPayload {
  title: string;
  genre: string;
  keyRoot: string;
  keyMode: KeyMode;
  bpm: number | null;
  timeSignature: string;
  language: SongLanguage;
  status: SongStatus;
  description: string;
  tags: string[];
  sections: LyricSection[];
}

interface StudioContextValue {
  authReady: boolean;
  authMode: 'none' | 'firebase' | 'local';
  currentUser: UserProfile | null;
  isAdmin: boolean;
  songs: Song[];
  users: UserProfile[];
  shares: SongShare[];
  revisionsBySong: Record<string, SongRevision[]>;
  personaMappings: Record<string, PersonaMapping>;
  loadingData: boolean;
  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
  signInWithGoogle: () => Promise<void>;
  signInWithTestAccount: (email: string) => void;
  switchDemoPersona: (uid: string) => void;
  signOut: () => Promise<void>;
  createSong: (payload: NewSongPayload) => Promise<Song>;
  updateSong: (songId: string, payload: UpdateSongPayload, revisionSummary?: string) => Promise<void>;
  duplicateSong: (songId: string) => Promise<Song | null>;
  deleteSong: (songId: string) => Promise<void>;
  loadSongRevisions: (songId: string) => Promise<SongRevision[]>;
  shareSong: (songId: string, targetEmail: string, targetName: string, access: ShareAccess) => Promise<void>;
  revokeShare: (shareId: string, songId: string, targetUid: string) => Promise<void>;
  updateUserRole: (uid: string, role: UserRole) => Promise<void>;
  toggleUserStatus: (uid: string, nextStatus: UserStatus) => Promise<void>;
  loadDemoData: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  mapPersona: (personaId: string, personaName: string, role: UserRole, target: string) => Promise<void>;
  updateMyProfile: (displayName: string, location: string) => Promise<void>;
}

const StudioContext = createContext<StudioContextValue | null>(null);

function tsToMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  return cleaned.length > 0 ? cleaned : `id_${Date.now()}`;
}

function makeUniqueId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return sanitizeId(`${prefix}_${Date.now()}_${rand}`);
}

function clampString(val: string | undefined | null, max: number): string {
  return (val || '').trim().slice(0, max);
}

function sanitizeSections(sections: LyricSection[]): LyricSection[] {
  return sections.slice(0, 30).map((s, idx) => ({
    id: sanitizeId(s.id || `sec_${idx + 1}`).slice(0, 64),
    type: (s.type || 'Verse').slice(0, 40) as LyricSection['type'],
    label: clampString(s.label || `Section ${idx + 1}`, 60) || `Section ${idx + 1}`,
    lyrics: (s.lyrics || '').slice(0, 20000),
    notes: clampString(s.notes, 500),
    collapsed: Boolean(s.collapsed),
  }));
}

function sanitizeTags(tags: string[]): string[] {
  return tags
    .map((t) => clampString(t, 40))
    .filter((t) => t.length > 0)
    .slice(0, 10);
}

function docToSong(id: string, data: Record<string, unknown>): Song {
  return {
    id,
    title: String(data.title || 'Untitled Song'),
    genre: String(data.genre || 'Pop'),
    keyRoot: String(data.keyRoot || ''),
    keyMode: (data.keyMode as KeyMode) || '',
    bpm: typeof data.bpm === 'number' ? data.bpm : null,
    timeSignature: String(data.timeSignature || '4/4'),
    language: (data.language as SongLanguage) || 'English',
    status: (data.status as SongStatus) || 'Draft',
    description: String(data.description || ''),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    sections: Array.isArray(data.sections) ? (data.sections as LyricSection[]) : [],
    ownerId: String(data.ownerId || ''),
    ownerName: String(data.ownerName || 'Songwriter'),
    sharedWithUids: Array.isArray(data.sharedWithUids) ? data.sharedWithUids.map(String) : [],
    editorUids: Array.isArray(data.editorUids) ? data.editorUids.map(String) : [],
    isDemo: Boolean(data.isDemo),
    createdAt: tsToMillis(data.createdAt),
    updatedAt: tsToMillis(data.updatedAt),
  };
}

function docToUser(id: string, data: Record<string, unknown>): UserProfile {
  return {
    uid: id,
    displayName: String(data.displayName || 'Songwriter'),
    email: String(data.email || ''),
    photoURL: data.photoURL ? String(data.photoURL) : '',
    role: (data.role as UserRole) || 'Songwriter',
    status: (data.status as UserStatus) || 'Active',
    pdpaAccepted: Boolean(data.pdpaAccepted),
    location: data.location ? String(data.location) : 'Kuala Lumpur',
    isDemo: Boolean(data.isDemo),
    createdAt: tsToMillis(data.createdAt),
    updatedAt: tsToMillis(data.updatedAt),
  };
}

function docToShare(id: string, data: Record<string, unknown>): SongShare {
  return {
    id,
    songId: String(data.songId || ''),
    songTitle: String(data.songTitle || ''),
    ownerId: String(data.ownerId || ''),
    ownerName: String(data.ownerName || ''),
    targetUid: String(data.targetUid || ''),
    targetEmail: String(data.targetEmail || ''),
    targetName: String(data.targetName || ''),
    access: (data.access as ShareAccess) || 'Viewer',
    isDemo: Boolean(data.isDemo),
    createdAt: tsToMillis(data.createdAt),
    updatedAt: tsToMillis(data.updatedAt),
  };
}

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState<'none' | 'firebase' | 'local'>('none');
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [shares, setShares] = useState<SongShare[]>([]);
  const [revisionsBySong, setRevisionsBySong] = useState<Record<string, SongRevision[]>>({});
  const [personaMappings, setPersonaMappings] = useState<Record<string, PersonaMapping>>({});
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const isAdmin =
    currentUser?.role === 'Admin' ||
    (authMode === 'firebase' &&
      firebaseUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL &&
      Boolean(firebaseUser?.emailVerified));

  // Restore local test session if previously signed in locally
  const hydrateLocalSession = useCallback((email: string) => {
    const normalized = email.trim().toLowerCase();
    const demoUsers = createDemoUsers();
    const matched =
      demoUsers.find((u) => u.email.toLowerCase() === normalized) || {
        ...demoUsers[0],
        email: normalized || 'aisyah@lirikku.my',
      };
    const dataset = createDemoDataset(matched.uid, matched.displayName);
    setAuthMode('local');
    setCurrentUser(matched);
    setUsers(dataset.users);
    setSongs(dataset.songs);
    setShares(dataset.shares);
    setRevisionsBySong(dataset.revisions);
    setPersonaMappings({
      demo_aisyah: {
        personaId: 'demo_aisyah',
        personaName: 'Aisyah Rahman',
        role: 'Admin',
        mappedTarget: 'aisyah@lirikku.my',
        mappedBy: matched.uid,
        updatedAt: Date.now(),
      },
    });
    try {
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({ email: matched.email }));
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setFirebaseUser(fbUser);
        setAuthMode('firebase');
        try {
          localStorage.removeItem(LOCAL_SESSION_KEY);
        } catch {
          // ignore
        }

        const uid = sanitizeId(fbUser.uid);
        const userRef = doc(db, 'users', uid);
        const isBootAdmin =
          fbUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL && fbUser.emailVerified;

        try {
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const loaded = docToUser(snap.id, snap.data() as Record<string, unknown>);
            if (isBootAdmin && loaded.role !== 'Admin') {
              loaded.role = 'Admin';
            }
            setCurrentUser(loaded);
          } else {
            const newProfilePayload = {
              uid,
              displayName: clampString(fbUser.displayName || 'Songwriter', 100) || 'Songwriter',
              email: clampString(fbUser.email || 'user@lirikku.my', 200),
              photoURL: clampString(fbUser.photoURL || STUDIO_AVATARS.aisyah, 1000),
              role: (isBootAdmin ? 'Admin' : 'Songwriter') as UserRole,
              status: 'Active' as UserStatus,
              pdpaAccepted: true,
              location: 'Kuala Lumpur',
              isDemo: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, newProfilePayload);
            setCurrentUser({
              ...newProfilePayload,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${uid}`);
        }
        setAuthReady(true);
      } else {
        setFirebaseUser(null);
        // Check if local test session exists
        let savedEmail = '';
        try {
          const raw = localStorage.getItem(LOCAL_SESSION_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.email) savedEmail = parsed.email;
          }
        } catch {
          // ignore
        }
        if (savedEmail) {
          hydrateLocalSession(savedEmail);
        } else {
          setAuthMode('none');
          setCurrentUser(null);
          setSongs([]);
          setUsers([]);
          setShares([]);
        }
        setAuthReady(true);
      }
    });
    return unsub;
  }, [hydrateLocalSession]);

  // Firestore real-time subscriptions when signed in with Firebase
  const activeUid = currentUser?.uid || '';
  useEffect(() => {
    if (!authReady || authMode !== 'firebase' || !activeUid) return;
    setLoadingData(true);

    const unsubscribers: Array<() => void> = [];

    if (isAdmin) {
      // Admin can list all songs, users, shares, and personaMappings
      const songsQ = query(collection(db, 'songs'), limit(100));
      unsubscribers.push(
        onSnapshot(
          songsQ,
          (snap) => {
            const list = snap.docs
              .map((d) => docToSong(d.id, d.data() as Record<string, unknown>))
              .sort((a, b) => b.updatedAt - a.updatedAt);
            setSongs(list);
            setLoadingData(false);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'songs')
        )
      );

      const usersQ = query(collection(db, 'users'), limit(100));
      unsubscribers.push(
        onSnapshot(
          usersQ,
          (snap) => {
            const list = snap.docs.map((d) => docToUser(d.id, d.data() as Record<string, unknown>));
            setUsers(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'users')
        )
      );

      const sharesQ = query(collection(db, 'shares'), limit(100));
      unsubscribers.push(
        onSnapshot(
          sharesQ,
          (snap) => {
            const list = snap.docs.map((d) => docToShare(d.id, d.data() as Record<string, unknown>));
            setShares(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'shares')
        )
      );

      const mappingsQ = query(collection(db, 'personaMappings'), limit(50));
      unsubscribers.push(
        onSnapshot(
          mappingsQ,
          (snap) => {
            const map: Record<string, PersonaMapping> = {};
            snap.docs.forEach((d) => {
              const data = d.data() as Record<string, unknown>;
              map[d.id] = {
                personaId: String(data.personaId || d.id),
                personaName: String(data.personaName || ''),
                role: (data.role as UserRole) || 'Songwriter',
                mappedTarget: String(data.mappedTarget || ''),
                mappedBy: String(data.mappedBy || ''),
                updatedAt: tsToMillis(data.updatedAt),
              };
            });
            setPersonaMappings(map);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'personaMappings')
        )
      );
    } else {
      // Standard user: merge owned songs + shared songs strictly matching security rules
      let ownedSongs: Song[] = [];
      let sharedSongs: Song[] = [];

      const syncMergedSongs = () => {
        const merged = new Map<string, Song>();
        [...ownedSongs, ...sharedSongs].forEach((s) => merged.set(s.id, s));
        setSongs(Array.from(merged.values()).sort((a, b) => b.updatedAt - a.updatedAt));
        setLoadingData(false);
      };

      const ownedQ = query(
        collection(db, 'songs'),
        where('ownerId', '==', activeUid),
        limit(50)
      );
      unsubscribers.push(
        onSnapshot(
          ownedQ,
          (snap) => {
            ownedSongs = snap.docs.map((d) => docToSong(d.id, d.data() as Record<string, unknown>));
            syncMergedSongs();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'songs')
        )
      );

      const sharedQ = query(
        collection(db, 'songs'),
        where('sharedWithUids', 'array-contains', activeUid),
        limit(50)
      );
      unsubscribers.push(
        onSnapshot(
          sharedQ,
          (snap) => {
            sharedSongs = snap.docs.map((d) => docToSong(d.id, d.data() as Record<string, unknown>));
            syncMergedSongs();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'songs')
        )
      );

      let ownedShares: SongShare[] = [];
      let incomingShares: SongShare[] = [];
      const syncShares = () => {
        const merged = new Map<string, SongShare>();
        [...ownedShares, ...incomingShares].forEach((sh) => merged.set(sh.id, sh));
        setShares(Array.from(merged.values()));
      };

      const ownedSharesQ = query(
        collection(db, 'shares'),
        where('ownerId', '==', activeUid),
        limit(50)
      );
      unsubscribers.push(
        onSnapshot(
          ownedSharesQ,
          (snap) => {
            ownedShares = snap.docs.map((d) => docToShare(d.id, d.data() as Record<string, unknown>));
            syncShares();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'shares')
        )
      );

      const targetSharesQ = query(
        collection(db, 'shares'),
        where('targetUid', '==', activeUid),
        limit(50)
      );
      unsubscribers.push(
        onSnapshot(
          targetSharesQ,
          (snap) => {
            incomingShares = snap.docs.map((d) =>
              docToShare(d.id, d.data() as Record<string, unknown>)
            );
            syncShares();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'shares')
        )
      );

      if (currentUser) {
        setUsers([currentUser]);
      }
    }

    return () => {
      unsubscribers.forEach((u) => u());
    };
  }, [authReady, authMode, activeUid, isAdmin, currentUser]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google Studio Account.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In cancelled.';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const signInWithTestAccount = useCallback(
    (email: string) => {
      hydrateLocalSession(email);
      showToast(`Signed in to LirikKu Studio as ${email}`);
    },
    [hydrateLocalSession, showToast]
  );

  const switchDemoPersona = useCallback(
    (uid: string) => {
      const target = users.find((u) => u.uid === uid);
      if (!target) return;
      setCurrentUser(target);
      if (authMode === 'local') {
        const dataset = createDemoDataset(target.uid, target.displayName);
        setSongs(dataset.songs);
        setShares(dataset.shares);
        setRevisionsBySong(dataset.revisions);
      }
      showToast(`Switched active studio persona to ${target.displayName} (${target.role})`);
    },
    [users, authMode, showToast]
  );

  const signOut = useCallback(async () => {
    if (authMode === 'firebase') {
      await firebaseSignOut(auth);
    }
    try {
      localStorage.removeItem(LOCAL_SESSION_KEY);
    } catch {
      // ignore
    }
    setAuthMode('none');
    setCurrentUser(null);
    setSongs([]);
    setUsers([]);
    setShares([]);
    setRevisionsBySong({});
  }, [authMode]);

  const createSong = useCallback(
    async (payload: NewSongPayload): Promise<Song> => {
      if (!currentUser) throw new Error('Not signed in');
      const songId = makeUniqueId('song');
      const now = Date.now();
      const defaultSections: LyricSection[] = [
        {
          id: makeUniqueId('sec'),
          type: 'Verse',
          label: 'Verse 1',
          lyrics: '',
          notes: '',
          collapsed: false,
        },
        {
          id: makeUniqueId('sec'),
          type: 'Chorus',
          label: 'Chorus',
          lyrics: '',
          notes: '',
          collapsed: false,
        },
      ];

      const newSong: Song = {
        id: songId,
        title: clampString(payload.title, 120) || 'Untitled Song',
        genre: clampString(payload.genre, 60) || 'Pop',
        keyRoot: clampString(payload.keyRoot, 10),
        keyMode: payload.keyMode || '',
        bpm:
          payload.bpm !== null && !Number.isNaN(payload.bpm)
            ? Math.min(300, Math.max(20, Math.round(payload.bpm)))
            : null,
        timeSignature: clampString(payload.timeSignature || '4/4', 10),
        language: payload.language || 'English',
        status: 'Draft',
        description: clampString(payload.description, 500),
        tags: sanitizeTags(payload.tags),
        sections: sanitizeSections(defaultSections),
        ownerId: currentUser.uid,
        ownerName: clampString(currentUser.displayName, 100),
        sharedWithUids: [],
        editorUids: [],
        isDemo: false,
        createdAt: now,
        updatedAt: now,
      };

      if (authMode === 'firebase') {
        const songPath = `songs/${songId}`;
        try {
          await setDoc(doc(db, 'songs', songId), {
            title: newSong.title,
            genre: newSong.genre,
            keyRoot: newSong.keyRoot,
            keyMode: newSong.keyMode,
            bpm: newSong.bpm,
            timeSignature: newSong.timeSignature,
            language: newSong.language,
            status: newSong.status,
            description: newSong.description,
            tags: newSong.tags,
            sections: newSong.sections,
            ownerId: newSong.ownerId,
            ownerName: newSong.ownerName,
            sharedWithUids: [],
            editorUids: [],
            isDemo: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          const revId = makeUniqueId('rev');
          await setDoc(doc(db, 'songs', songId, 'revisions', revId), {
            songId,
            summary: `Created song "${newSong.title}" with Verse 1 & Chorus`,
            authorId: currentUser.uid,
            authorName: newSong.ownerName,
            isDemo: false,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, songPath);
        }
      } else {
        setSongs((prev) => [newSong, ...prev]);
        const rev: SongRevision = {
          id: makeUniqueId('rev'),
          songId,
          summary: `Created song "${newSong.title}" with Verse 1 & Chorus`,
          authorId: currentUser.uid,
          authorName: newSong.ownerName,
          isDemo: false,
          createdAt: now,
        };
        setRevisionsBySong((prev) => ({ ...prev, [songId]: [rev] }));
      }

      showToast(`Created "${newSong.title}" — ready in studio editor.`);
      return newSong;
    },
    [authMode, currentUser, showToast]
  );

  const updateSong = useCallback(
    async (songId: string, payload: UpdateSongPayload, revisionSummary?: string) => {
      if (!currentUser) return;
      const now = Date.now();
      const sanitizedUpdate = {
        title: clampString(payload.title, 120) || 'Untitled Song',
        genre: clampString(payload.genre, 60) || 'Pop',
        keyRoot: clampString(payload.keyRoot, 10),
        keyMode: (payload.keyMode || '') as KeyMode,
        bpm:
          payload.bpm !== null && !Number.isNaN(payload.bpm)
            ? Math.min(300, Math.max(20, Math.round(payload.bpm)))
            : null,
        timeSignature: clampString(payload.timeSignature || '4/4', 10),
        language: payload.language || 'English',
        status: payload.status || 'Draft',
        description: clampString(payload.description, 500),
        tags: sanitizeTags(payload.tags),
        sections: sanitizeSections(payload.sections),
      };

      const summary = clampString(
        revisionSummary || `Saved draft (${sanitizedUpdate.sections.length} sections)`,
        240
      );

      if (authMode === 'firebase') {
        const songPath = `songs/${songId}`;
        try {
          await updateDoc(doc(db, 'songs', songId), {
            ...sanitizedUpdate,
            updatedAt: serverTimestamp(),
          });
          const revId = makeUniqueId('rev');
          await setDoc(doc(db, 'songs', songId, 'revisions', revId), {
            songId,
            summary,
            authorId: currentUser.uid,
            authorName: clampString(currentUser.displayName, 100),
            isDemo: false,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, songPath);
        }
      } else {
        setSongs((prev) =>
          prev
            .map((s) => (s.id === songId ? { ...s, ...sanitizedUpdate, updatedAt: now } : s))
            .sort((a, b) => b.updatedAt - a.updatedAt)
        );
        const rev: SongRevision = {
          id: makeUniqueId('rev'),
          songId,
          summary,
          authorId: currentUser.uid,
          authorName: currentUser.displayName,
          isDemo: false,
          createdAt: now,
        };
        setRevisionsBySong((prev) => ({
          ...prev,
          [songId]: [rev, ...(prev[songId] || [])],
        }));
      }
    },
    [authMode, currentUser]
  );

  const duplicateSong = useCallback(
    async (songId: string): Promise<Song | null> => {
      const source = songs.find((s) => s.id === songId);
      if (!source || !currentUser) return null;

      const copyId = makeUniqueId('song');
      const now = Date.now();
      const copyTitle = clampString(`${source.title} (Copy)`, 120);
      const copySong: Song = {
        ...source,
        id: copyId,
        title: copyTitle,
        status: 'Draft',
        ownerId: currentUser.uid,
        ownerName: currentUser.displayName,
        sharedWithUids: [],
        editorUids: [],
        isDemo: false,
        createdAt: now,
        updatedAt: now,
        sections: sanitizeSections(
          source.sections.map((sec) => ({ ...sec, id: makeUniqueId('sec') }))
        ),
      };

      if (authMode === 'firebase') {
        try {
          await setDoc(doc(db, 'songs', copyId), {
            title: copySong.title,
            genre: copySong.genre,
            keyRoot: copySong.keyRoot,
            keyMode: copySong.keyMode,
            bpm: copySong.bpm,
            timeSignature: copySong.timeSignature,
            language: copySong.language,
            status: copySong.status,
            description: copySong.description,
            tags: copySong.tags,
            sections: copySong.sections,
            ownerId: copySong.ownerId,
            ownerName: copySong.ownerName,
            sharedWithUids: [],
            editorUids: [],
            isDemo: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `songs/${copyId}`);
        }
      } else {
        setSongs((prev) => [copySong, ...prev]);
      }
      showToast(`Duplicated as "${copyTitle}".`);
      return copySong;
    },
    [authMode, currentUser, songs, showToast]
  );

  const deleteSong = useCallback(
    async (songId: string) => {
      if (authMode === 'firebase') {
        try {
          await deleteDoc(doc(db, 'songs', songId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `songs/${songId}`);
        }
      } else {
        setSongs((prev) => prev.filter((s) => s.id !== songId));
        setShares((prev) => prev.filter((sh) => sh.songId !== songId));
      }
      showToast('Song removed from your studio.');
    },
    [authMode, showToast]
  );

  const loadSongRevisions = useCallback(
    async (songId: string): Promise<SongRevision[]> => {
      if (authMode !== 'firebase') {
        return revisionsBySong[songId] || [];
      }
      const path = `songs/${songId}/revisions`;
      try {
        const snap = await getDocs(query(collection(db, 'songs', songId, 'revisions'), limit(30)));
        const list = snap.docs
          .map((d) => {
            const data = d.data() as Record<string, unknown>;
            return {
              id: d.id,
              songId: String(data.songId || songId),
              summary: String(data.summary || ''),
              authorId: String(data.authorId || ''),
              authorName: String(data.authorName || 'Songwriter'),
              isDemo: Boolean(data.isDemo),
              createdAt: tsToMillis(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAt - a.createdAt);
        setRevisionsBySong((prev) => ({ ...prev, [songId]: list }));
        return list;
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    },
    [authMode, revisionsBySong]
  );

  const shareSong = useCallback(
    async (songId: string, targetEmail: string, targetName: string, access: ShareAccess) => {
      if (!currentUser) return;
      const song = songs.find((s) => s.id === songId);
      if (!song) return;

      const cleanEmail = clampString(targetEmail.toLowerCase(), 200);
      const matchedUser = users.find((u) => u.email.toLowerCase() === cleanEmail);
      const targetUid = matchedUser
        ? matchedUser.uid
        : sanitizeId(`invite_${cleanEmail.replace(/[^a-z0-9]/g, '_')}`);
      const resolvedName = clampString(targetName || matchedUser?.displayName || cleanEmail.split('@')[0], 100);

      const nextShared = Array.from(new Set([...song.sharedWithUids, targetUid])).slice(0, 20);
      const nextEditors =
        access === 'Editor'
          ? Array.from(new Set([...song.editorUids, targetUid])).slice(0, 20)
          : song.editorUids.filter((id) => id !== targetUid);

      const shareId = sanitizeId(`share_${songId}_${targetUid}`);
      const now = Date.now();

      if (authMode === 'firebase') {
        try {
          await updateDoc(doc(db, 'songs', songId), {
            sharedWithUids: nextShared,
            editorUids: nextEditors,
            updatedAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'shares', shareId), {
            songId,
            songTitle: clampString(song.title, 120),
            ownerId: song.ownerId,
            ownerName: clampString(song.ownerName, 100),
            targetUid,
            targetEmail: cleanEmail,
            targetName: resolvedName,
            access,
            isDemo: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `shares/${shareId}`);
        }
      } else {
        setSongs((prev) =>
          prev.map((s) =>
            s.id === songId
              ? { ...s, sharedWithUids: nextShared, editorUids: nextEditors, updatedAt: now }
              : s
          )
        );
        const newShare: SongShare = {
          id: shareId,
          songId,
          songTitle: song.title,
          ownerId: song.ownerId,
          ownerName: song.ownerName,
          targetUid,
          targetEmail: cleanEmail,
          targetName: resolvedName,
          access,
          isDemo: false,
          createdAt: now,
          updatedAt: now,
        };
        setShares((prev) => [...prev.filter((sh) => sh.id !== shareId), newShare]);
      }

      showToast(`Shared "${song.title}" with ${resolvedName} as ${access}.`);
    },
    [authMode, currentUser, songs, users, showToast]
  );

  const revokeShare = useCallback(
    async (shareId: string, songId: string, targetUid: string) => {
      const song = songs.find((s) => s.id === songId);
      const nextShared = (song?.sharedWithUids || []).filter((id) => id !== targetUid);
      const nextEditors = (song?.editorUids || []).filter((id) => id !== targetUid);

      if (authMode === 'firebase') {
        try {
          await deleteDoc(doc(db, 'shares', shareId));
          if (song) {
            await updateDoc(doc(db, 'songs', songId), {
              sharedWithUids: nextShared,
              editorUids: nextEditors,
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `shares/${shareId}`);
        }
      } else {
        setShares((prev) => prev.filter((sh) => sh.id !== shareId));
        setSongs((prev) =>
          prev.map((s) =>
            s.id === songId
              ? { ...s, sharedWithUids: nextShared, editorUids: nextEditors }
              : s
          )
        );
      }
      showToast('Collaborator access removed.');
    },
    [authMode, songs, showToast]
  );

  const updateUserRole = useCallback(
    async (uid: string, role: UserRole) => {
      const target = users.find((u) => u.uid === uid);
      if (authMode === 'firebase') {
        try {
          await updateDoc(doc(db, 'users', uid), {
            role,
            updatedAt: serverTimestamp(),
          });
          if (role === 'Admin' && currentUser) {
            await setDoc(doc(db, 'admins', uid), {
              uid,
              grantedBy: currentUser.uid,
              createdAt: serverTimestamp(),
            });
          } else {
            await deleteDoc(doc(db, 'admins', uid)).catch(() => undefined);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        }
      } else {
        setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u)));
        if (currentUser?.uid === uid) {
          setCurrentUser((prev) => (prev ? { ...prev, role } : prev));
        }
      }
      showToast(`${target?.displayName || 'Member'} role updated to ${role}`);
    },
    [authMode, currentUser, users, showToast]
  );

  const toggleUserStatus = useCallback(
    async (uid: string, nextStatus: UserStatus) => {
      const target = users.find((u) => u.uid === uid);
      if (authMode === 'firebase') {
        try {
          await updateDoc(doc(db, 'users', uid), {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        }
      } else {
        setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, status: nextStatus } : u)));
      }
      showToast(`${target?.displayName || 'Member'} is now ${nextStatus}`);
    },
    [authMode, users, showToast]
  );

  const loadDemoData = useCallback(async () => {
    if (!currentUser) return;
    const dataset = createDemoDataset(currentUser.uid, currentUser.displayName);

    if (authMode === 'firebase') {
      try {
        const batch = writeBatch(db);
        for (const u of dataset.users) {
          batch.set(doc(db, 'users', u.uid), {
            uid: u.uid,
            displayName: u.displayName,
            email: u.email,
            photoURL: u.photoURL || '',
            role: u.role,
            status: u.status,
            pdpaAccepted: u.pdpaAccepted,
            location: u.location || 'Kuala Lumpur',
            isDemo: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        for (const s of dataset.songs) {
          batch.set(doc(db, 'songs', s.id), {
            title: s.title,
            genre: s.genre,
            keyRoot: s.keyRoot,
            keyMode: s.keyMode,
            bpm: s.bpm,
            timeSignature: s.timeSignature,
            language: s.language,
            status: s.status,
            description: s.description,
            tags: sanitizeTags(s.tags),
            sections: sanitizeSections(s.sections),
            ownerId: s.ownerId,
            ownerName: s.ownerName,
            sharedWithUids: s.sharedWithUids,
            editorUids: s.editorUids,
            isDemo: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        for (const sh of dataset.shares) {
          batch.set(doc(db, 'shares', sh.id), {
            songId: sh.songId,
            songTitle: sh.songTitle,
            ownerId: sh.ownerId,
            ownerName: sh.ownerName,
            targetUid: sh.targetUid,
            targetEmail: sh.targetEmail,
            targetName: sh.targetName,
            access: sh.access,
            isDemo: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();

        // Seed initial revisions for featured songs
        const revBatch = writeBatch(db);
        Object.values(dataset.revisions)
          .flat()
          .forEach((r) => {
            revBatch.set(doc(db, 'songs', r.songId, 'revisions', r.id), {
              songId: r.songId,
              summary: r.summary,
              authorId: r.authorId,
              authorName: r.authorName,
              isDemo: true,
              createdAt: serverTimestamp(),
            });
          });
        await revBatch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'demo_seed_batch');
      }
    } else {
      setUsers((prev) => {
        const nonDemo = prev.filter((u) => !u.isDemo);
        return [...nonDemo, ...dataset.users];
      });
      setSongs((prev) => {
        const nonDemo = prev.filter((s) => !s.isDemo);
        return [...nonDemo, ...dataset.songs];
      });
      setShares((prev) => {
        const nonDemo = prev.filter((sh) => !sh.isDemo);
        return [...nonDemo, ...dataset.shares];
      });
      setRevisionsBySong((prev) => ({ ...prev, ...dataset.revisions }));
    }

    showToast('Demo dataset loaded: 5 personas, 10 songs, and 6 shares.');
  }, [authMode, currentUser, showToast]);

  const resetDemoData = useCallback(async () => {
    if (authMode === 'firebase') {
      try {
        const batch = writeBatch(db);
        const demoSongsSnap = await getDocs(
          query(collection(db, 'songs'), where('isDemo', '==', true), limit(50))
        );
        demoSongsSnap.docs.forEach((d) => batch.delete(d.ref));

        const demoUsersSnap = await getDocs(
          query(collection(db, 'users'), where('isDemo', '==', true), limit(50))
        );
        demoUsersSnap.docs.forEach((d) => batch.delete(d.ref));

        const demoSharesSnap = await getDocs(
          query(collection(db, 'shares'), where('isDemo', '==', true), limit(50))
        );
        demoSharesSnap.docs.forEach((d) => batch.delete(d.ref));

        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, 'demo_reset_batch');
      }
    } else {
      setSongs((prev) => prev.filter((s) => !s.isDemo));
      setShares((prev) => prev.filter((sh) => !sh.isDemo));
      setUsers((prev) => prev.filter((u) => !u.isDemo));
    }

    showToast('Reset complete: all isDemo: true records removed.');
  }, [authMode, showToast]);

  const mapPersona = useCallback(
    async (personaId: string, personaName: string, role: UserRole, target: string) => {
      if (!currentUser) return;
      const cleanTarget = clampString(target, 200);
      if (!cleanTarget) {
        showToast(`Enter an email or UID to map ${personaName}.`, 'error');
        return;
      }
      const mapping: PersonaMapping = {
        personaId: sanitizeId(personaId),
        personaName: clampString(personaName, 100),
        role,
        mappedTarget: cleanTarget,
        mappedBy: currentUser.uid,
        updatedAt: Date.now(),
      };

      if (authMode === 'firebase') {
        try {
          await setDoc(doc(db, 'personaMappings', mapping.personaId), {
            personaId: mapping.personaId,
            personaName: mapping.personaName,
            role: mapping.role,
            mappedTarget: mapping.mappedTarget,
            mappedBy: mapping.mappedBy,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `personaMappings/${mapping.personaId}`);
        }
      } else {
        setPersonaMappings((prev) => ({ ...prev, [mapping.personaId]: mapping }));
      }
      showToast(`${personaName} mapped to ${cleanTarget}`);
    },
    [authMode, currentUser, showToast]
  );

  const updateMyProfile = useCallback(
    async (displayName: string, location: string) => {
      if (!currentUser) return;
      const cleanName = clampString(displayName, 100) || currentUser.displayName;
      const cleanLocation = clampString(location, 100);
      if (authMode === 'firebase') {
        try {
          await updateDoc(doc(db, 'users', currentUser.uid), {
            displayName: cleanName,
            location: cleanLocation,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
        }
      }
      setCurrentUser((prev) =>
        prev ? { ...prev, displayName: cleanName, location: cleanLocation } : prev
      );
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === currentUser.uid
            ? { ...u, displayName: cleanName, location: cleanLocation }
            : u
        )
      );
      showToast('Studio profile updated.');
    },
    [authMode, currentUser, showToast]
  );

  return (
    <StudioContext.Provider
      value={{
        authReady,
        authMode,
        currentUser,
        isAdmin,
        songs,
        users,
        shares,
        revisionsBySong,
        personaMappings,
        loadingData,
        toast,
        showToast,
        signInWithGoogle,
        signInWithTestAccount,
        switchDemoPersona,
        signOut,
        createSong,
        updateSong,
        duplicateSong,
        deleteSong,
        loadSongRevisions,
        shareSong,
        revokeShare,
        updateUserRole,
        toggleUserStatus,
        loadDemoData,
        resetDemoData,
        mapPersona,
        updateMyProfile,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
};

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
