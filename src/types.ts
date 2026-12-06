export type UserRole = 'Admin' | 'Songwriter' | 'Collaborator' | 'Viewer';
export type UserStatus = 'Active' | 'Disabled';
export type SongStatus = 'Draft' | 'In Progress' | 'Completed';
export type ShareAccess = 'Editor' | 'Viewer';
export type SongLanguage = 'English' | 'Bahasa Malaysia' | 'Bahasa Melayu' | 'Mixed' | 'Bilingual';
export type KeyMode = '' | 'major' | 'minor';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  status: UserStatus;
  pdpaAccepted: boolean;
  location?: string;
  isDemo: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface LyricSection {
  id: string;
  type: 'Verse' | 'Pre-Chorus' | 'Chorus' | 'Bridge' | 'Outro' | 'Intro';
  label: string;
  lyrics: string;
  notes: string;
  collapsed: boolean;
}

export interface SongRevision {
  id: string;
  songId: string;
  summary: string;
  authorId: string;
  authorName: string;
  isDemo: boolean;
  createdAt: number;
}

export interface Song {
  id: string;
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
  ownerId: string;
  ownerName: string;
  sharedWithUids: string[];
  editorUids: string[];
  isDemo: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface SongShare {
  id: string;
  songId: string;
  songTitle: string;
  ownerId: string;
  ownerName: string;
  targetUid: string;
  targetEmail: string;
  targetName: string;
  access: ShareAccess;
  isDemo: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface PersonaMapping {
  personaId: string;
  personaName: string;
  role: UserRole;
  mappedTarget: string;
  mappedBy: string;
  updatedAt: number;
}

export type AppView =
  | 'dashboard'
  | 'shared'
  | 'new-song'
  | 'song-details'
  | 'song-editor'
  | 'admin-users'
  | 'admin-demo'
  | 'profile';
