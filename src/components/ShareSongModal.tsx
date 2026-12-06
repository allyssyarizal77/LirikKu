import React, { useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { ShareAccess, Song } from '../types';
import { Avatar } from './Avatar';

interface ShareSongModalProps {
  song: Song;
  onClose: () => void;
}

export const ShareSongModal: React.FC<ShareSongModalProps> = ({ song, onClose }) => {
  const { users, shares, shareSong, revokeShare, currentUser } = useStudio();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [access, setAccess] = useState<ShareAccess>('Editor');
  const [saving, setSaving] = useState(false);

  const songShares = shares.filter((sh) => sh.songId === song.id);
  const selectableUsers = users.filter(
    (u) => u.uid !== song.ownerId && u.uid !== currentUser?.uid
  );

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSaving(true);
    try {
      await shareSong(song.id, email.trim(), name.trim(), access);
      setEmail('');
      setName('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-container-lowest/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div className="glass-panel-elevated rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-outline-variant/30 pb-3">
          <div>
            <h2 id="share-modal-title" className="font-headline-sm text-headline-sm text-on-surface">
              Share "{song.title}"
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              Invite fellow songwriters as Editors or read-only Viewers.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={(e) => void handleInvite(e)} className="space-y-3">
          {selectableUsers.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectableUsers.slice(0, 4).map((member) => (
                <button
                  key={member.uid}
                  type="button"
                  onClick={() => {
                    setEmail(member.email);
                    setName(member.displayName);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container-low/80 border border-outline-variant/30 hover:border-primary/40 text-label-sm text-on-surface transition-colors cursor-pointer"
                >
                  <Avatar src={member.photoURL} name={member.displayName} size="xs" />
                  <span>{member.displayName}</span>
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="collaborator@lirikku.studio"
              className="sm:col-span-6 px-3 py-2 rounded-lg bg-surface-container-lowest/80 border border-outline-variant/40 text-body-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary-container"
            />
            <select
              aria-label="Collaborator access level"
              value={access}
              onChange={(e) => setAccess(e.target.value as ShareAccess)}
              className="sm:col-span-3 px-3 py-2 rounded-lg bg-surface-container-lowest/80 border border-outline-variant/40 text-body-sm text-on-surface focus:outline-none focus:border-primary-container cursor-pointer"
            >
              <option value="Editor">Editor</option>
              <option value="Viewer">Viewer</option>
            </select>
            <button
              type="submit"
              disabled={saving}
              className="sm:col-span-3 px-4 py-2 rounded-lg bg-primary-container text-on-primary-fixed font-label-md text-label-md hover:bg-primary transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Adding...' : 'Invite'}
            </button>
          </div>
        </form>

        {/* Active Collaborators */}
        <div className="space-y-2.5 pt-2 border-t border-outline-variant/20">
          <p className="font-label-md text-label-md text-on-surface-variant">
            People with access ({songShares.length + 1})
          </p>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low/60">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar name={song.ownerName} size="sm" tone="primary" />
                <div className="min-w-0">
                  <p className="font-label-md text-label-md text-on-surface truncate">
                    {song.ownerName}
                  </p>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Song Owner</p>
                </div>
              </div>
              <span className="font-label-sm text-label-sm text-primary">Owner</span>
            </div>

            {songShares.map((sh) => (
              <div
                key={sh.id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low/60 gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar name={sh.targetName} size="sm" tone="secondary" />
                  <div className="min-w-0">
                    <p className="font-label-md text-label-md text-on-surface truncate">
                      {sh.targetName}
                    </p>
                    <p className="font-label-sm text-label-sm text-on-surface-variant truncate">
                      {sh.targetEmail}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {sh.access}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${sh.targetName}`}
                    onClick={() => void revokeShare(sh.id, song.id, sh.targetUid)}
                    className="p-1 rounded text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
