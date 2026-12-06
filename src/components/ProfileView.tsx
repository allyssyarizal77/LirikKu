import React, { useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { STUDIO_AVATARS } from '../data/demoSeed';
import { Avatar } from './Avatar';

export const ProfileView: React.FC = () => {
  const {
    currentUser,
    authMode,
    users,
    songs,
    updateMyProfile,
    signInWithGoogle,
    switchDemoPersona,
    signOut,
  } = useStudio();

  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [location, setLocation] = useState(currentUser?.location || 'Kuala Lumpur');
  const [saving, setSaving] = useState(false);

  if (!currentUser) return null;

  const mySongsCount = songs.filter((s) => s.ownerId === currentUser.uid).length;
  const sharedCount = songs.filter(
    (s) => s.ownerId !== currentUser.uid && s.sharedWithUids.includes(currentUser.uid)
  ).length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMyProfile(displayName, location);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-4 sm:px-6 py-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
          Studio Profile
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Manage your songwriter identity, privacy consent, and studio session.
        </p>
      </div>

      {/* Profile Header Card */}
      <section className="glass-panel rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Avatar
            src={currentUser.photoURL || STUDIO_AVATARS.aisyah}
            name={currentUser.displayName}
            size="lg"
            className="border-primary/40"
          />
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              {currentUser.displayName}
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{currentUser.email}</p>
            <p className="font-label-sm text-label-sm text-primary mt-1">
              {currentUser.role} · {currentUser.location || 'Kuala Lumpur'} ·{' '}
              {authMode === 'firebase' ? 'Cloud Sync (Firestore)' : 'Local Test Session'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 border-t sm:border-t-0 border-outline-variant/20 pt-4 sm:pt-0">
          <div className="text-center">
            <div className="font-headline-md text-headline-md text-on-surface tabular-nums">
              {mySongsCount}
            </div>
            <div className="font-label-sm text-label-sm text-on-surface-variant">My Songs</div>
          </div>
          <div className="text-center">
            <div className="font-headline-md text-headline-md text-on-surface tabular-nums">
              {sharedCount}
            </div>
            <div className="font-label-sm text-label-sm text-on-surface-variant">Shared</div>
          </div>
        </div>
      </section>

      {/* Edit Details Form */}
      <form onSubmit={(e) => void handleSave(e)} className="glass-panel rounded-xl p-6 space-y-5">
        <h3 className="font-headline-sm text-headline-sm text-on-surface">Account Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="prof-name">
              Display Name
            </label>
            <input
              id="prof-name"
              type="text"
              maxLength={100}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40 text-on-surface font-body-md focus:outline-none focus:border-primary-container"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="prof-loc">
              Studio Location
            </label>
            <input
              id="prof-loc"
              type="text"
              maxLength={100}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40 text-on-surface font-body-md focus:outline-none focus:border-primary-container"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-outline-variant/20">
          <div className="flex items-center gap-2 text-status-completed text-label-md font-label-md">
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
            <span>Malaysia PDPA 2010 consent active</span>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-primary-container text-on-primary-fixed font-label-lg text-label-lg hover:bg-primary transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>

      {/* Local Test Persona Switcher / Google Cloud Upgrade */}
      {authMode === 'local' && (
        <section className="glass-panel rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Switch Test Persona or Sync to Cloud
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                Test different studio roles locally, or connect your Google account for live
                Firestore cloud persistence.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-fixed font-label-lg text-label-lg hover:bg-primary transition-colors whitespace-nowrap cursor-pointer shrink-0"
            >
              Sign in with Google
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-outline-variant/20">
            {users.map((u) => (
              <button
                key={u.uid}
                type="button"
                onClick={() => switchDemoPersona(u.uid)}
                className={`px-3 py-1.5 rounded-lg border text-label-md font-label-md transition-colors cursor-pointer ${
                  u.uid === currentUser.uid
                    ? 'bg-primary/15 border-primary/40 text-primary'
                    : 'bg-surface-container-low/70 border-outline-variant/30 text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {u.displayName} ({u.role})
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Sign Out */}
      <section className="flex justify-end">
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-transparent border border-error/60 text-error font-label-lg text-label-lg hover:bg-error-container/30 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>Sign out</span>
        </button>
      </section>
    </div>
  );
};
