import React, { useEffect, useState } from 'react';
import { useStudio } from '../context/StudioContext';
import {
  formatKeyDisplay,
  formatStudioDate,
  getTempoLabel,
} from '../data/demoSeed';
import { Song } from '../types';
import { ShareSongModal } from './ShareSongModal';
import { StatusBadge } from './StatusBadge';

interface SongDetailsViewProps {
  song: Song;
  onBack: () => void;
  onEdit: (songId: string) => void;
  onDeleted: () => void;
  onDuplicated: (newSongId: string) => void;
}

type DetailTab = 'overview' | 'lyrics' | 'history';

export const SongDetailsView: React.FC<SongDetailsViewProps> = ({
  song,
  onBack,
  onEdit,
  onDeleted,
  onDuplicated,
}) => {
  const {
    currentUser,
    isAdmin,
    shares,
    revisionsBySong,
    loadSongRevisions,
    duplicateSong,
    deleteSong,
    showToast,
  } = useStudio();

  const [activeTab, setActiveTab] = useState<DetailTab>('lyrics');
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const myUid = currentUser?.uid || '';
  const isOwner = song.ownerId === myUid || isAdmin;
  const canEdit = isOwner || (song.editorUids.includes(myUid) && song.status !== 'Completed');
  const songShares = shares.filter((sh) => sh.songId === song.id);
  const revisions = revisionsBySong[song.id] || [];

  useEffect(() => {
    void loadSongRevisions(song.id);
  }, [song.id, loadSongRevisions]);

  const buildPlainText = () => {
    const header = [
      song.title.toUpperCase(),
      `${song.genre} | Key: ${formatKeyDisplay(song.keyRoot, song.keyMode)} | BPM: ${song.bpm ?? 'Free'} | Time: ${song.timeSignature} | Language: ${song.language}`,
      `Owner: ${song.ownerName} | Status: ${song.status}`,
      '='.repeat(48),
      '',
    ].join('\n');

    const body = song.sections
      .map((sec) => `[${sec.label.toUpperCase()}]\n${sec.lyrics || '(empty)'}`)
      .join('\n\n');

    return `${header}${body}\n`;
  };

  const handleCopyLyrics = async () => {
    const text = song.sections
      .map((sec) => `${sec.label.toUpperCase()}\n${sec.lyrics}`)
      .join('\n\n')
      .trim();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored
    }
    setCopied(true);
    showToast('Lyrics copied to clipboard.');
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleExportTxt = () => {
    const content = buildPlainText();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${song.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'song'}-lyrics.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported "${song.title}" as .TXT`);
  };

  const handleDuplicate = async () => {
    setMoreOpen(false);
    const copy = await duplicateSong(song.id);
    if (copy) onDuplicated(copy.id);
  };

  const handleDelete = async () => {
    setMoreOpen(false);
    await deleteSong(song.id);
    onDeleted();
  };

  const getSectionBadgeStyle = (type: string) => {
    if (type === 'Chorus') {
      return 'bg-primary-container/15 border-primary/30 text-primary';
    }
    if (type === 'Pre-Chorus' || type === 'Bridge') {
      return 'bg-surface-container-high/80 border-outline-variant/30 text-secondary';
    }
    return 'bg-surface-container-high/80 border-outline-variant/30 text-primary';
  };

  return (
    <div className="px-4 sm:px-6 py-6 md:px-10 md:py-8 max-w-6xl w-full mx-auto space-y-space-xl">
      {/* Song Header */}
      <section className="space-y-space-md">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-200 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Back to Songs</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-space-lg">
          <div className="space-y-space-sm">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                {song.title}
              </h1>
              <StatusBadge status={song.status} pill />
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
              {song.genre} · Language: {song.language} · Owner: {song.ownerName} · Updated{' '}
              {formatStudioDate(song.updatedAt)}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 relative">
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(song.id)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-fixed font-label-lg text-label-lg hover:bg-primary transition-all duration-200 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">edit</span>
                <span>Edit</span>
              </button>
            )}

            {isOwner && (
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg glass-panel glass-panel-hover text-on-surface font-label-lg text-label-lg transition-all duration-200 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">share</span>
                <span>Share</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportTxt}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg glass-panel glass-panel-hover text-on-surface font-label-lg text-label-lg transition-all duration-200 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>Export .TXT</span>
            </button>

            <div className="relative">
              <button
                type="button"
                aria-label="More options"
                onClick={() => {
                  setMoreOpen((prev) => !prev);
                  setConfirmDelete(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg glass-panel glass-panel-hover text-on-surface font-label-lg text-label-lg transition-all duration-200 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">more_horiz</span>
                <span>More</span>
              </button>

              {moreOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setMoreOpen(false)} />
                  <div className="absolute right-0 mt-2 w-52 rounded-xl glass-panel-elevated shadow-2xl py-1.5 z-30">
                    <button
                      type="button"
                      onClick={() => void handleDuplicate()}
                      className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-body-sm text-on-surface hover:bg-surface-bright/60 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">content_copy</span>
                      <span>Duplicate song</span>
                    </button>

                    {isOwner &&
                      (!confirmDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-body-sm text-error hover:bg-error-container/30 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                          <span>Delete song</span>
                        </button>
                      ) : (
                        <div className="px-3.5 py-2 space-y-2 border-t border-outline-variant/20 mt-1">
                          <p className="font-label-sm text-label-sm text-error">
                            Delete this song permanently?
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleDelete()}
                              className="flex-1 px-2.5 py-1 rounded bg-error-container text-on-error-container font-label-sm cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(false)}
                              className="flex-1 px-2.5 py-1 rounded bg-surface-container-high text-on-surface font-label-sm cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Five Frosted-Glass Musical Metadata Stat Cards */}
      <section
        aria-label="Musical Metadata"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter"
      >
        <div className="glass-panel glass-panel-hover rounded-xl p-space-md transition-all duration-200">
          <p className="font-label-md text-label-md text-on-surface-variant tracking-wider">KEY</p>
          <p className="font-title-lg text-title-lg text-on-surface mt-1">
            {formatKeyDisplay(song.keyRoot, song.keyMode)}
          </p>
        </div>
        <div className="glass-panel glass-panel-hover rounded-xl p-space-md transition-all duration-200">
          <p className="font-label-md text-label-md text-on-surface-variant tracking-wider">BPM</p>
          <p className="font-title-lg text-title-lg text-on-surface mt-1 tabular-nums">
            {song.bpm ?? '—'}
          </p>
        </div>
        <div className="glass-panel glass-panel-hover rounded-xl p-space-md transition-all duration-200">
          <p className="font-label-md text-label-md text-on-surface-variant tracking-wider">
            TIME SIG
          </p>
          <p className="font-title-lg text-title-lg text-on-surface mt-1 tabular-nums">
            {song.timeSignature}
          </p>
        </div>
        <div className="glass-panel glass-panel-hover rounded-xl p-space-md transition-all duration-200">
          <p className="font-label-md text-label-md text-on-surface-variant tracking-wider">
            TEMPO
          </p>
          <p className="font-title-lg text-title-lg text-on-surface mt-1">
            {getTempoLabel(song.bpm)}
          </p>
        </div>
        <div className="glass-panel glass-panel-hover rounded-xl p-space-md col-span-2 sm:col-span-1 transition-all duration-200">
          <p className="font-label-md text-label-md text-on-surface-variant tracking-wider">
            SECTIONS
          </p>
          <p className="font-title-lg text-title-lg text-on-surface mt-1 tabular-nums">
            {song.sections.length}
          </p>
        </div>
      </section>

      {/* Tabs & Content */}
      <section className="space-y-space-lg">
        {/* Tab Bar */}
        <div className="flex items-center justify-between border-b border-outline-variant/30">
          <div aria-label="Song Details Tabs" className="flex items-center gap-6" role="tablist">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'lyrics', label: 'Lyrics' },
                { id: 'history', label: 'History' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 font-label-lg text-label-lg border-b-2 transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-primary border-primary-container'
                    : 'text-on-surface-variant hover:text-on-surface border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lyrics Tab Panel */}
        {activeTab === 'lyrics' && (
          <div
            role="tabpanel"
            className="glass-panel rounded-xl p-space-lg md:p-space-xl space-y-space-xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/30">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Lyrics Preview
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 tabular-nums">
                  Read-only studio sheet · {song.sections.length}{' '}
                  {song.sections.length === 1 ? 'section' : 'sections'} shown
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyLyrics()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg glass-panel glass-panel-hover text-on-surface font-label-lg text-label-lg transition-all duration-200 self-start sm:self-auto cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Copied!' : 'Copy Lyrics'}</span>
              </button>
            </div>

            {song.sections.length === 0 ? (
              <p className="font-body-md text-body-md text-on-surface-variant">
                No lyric sections added yet. Open the studio editor to start writing.
              </p>
            ) : (
              <div className="space-y-space-xl max-w-2xl">
                {song.sections.map((section) => (
                  <div key={section.id} className="space-y-space-sm">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-lg border font-label-md text-label-md tracking-wider ${getSectionBadgeStyle(
                        section.type
                      )}`}
                    >
                      {section.label.toUpperCase()}
                    </span>
                    <p className="font-body-lg text-body-lg text-on-surface whitespace-pre-line">
                      {section.lyrics || '—'}
                    </p>
                    {section.notes && (
                      <p className="font-label-sm text-label-sm text-on-surface-variant/80 flex items-center gap-1.5 pt-1">
                        <span className="material-symbols-outlined text-[14px] text-primary">
                          sticky_note_2
                        </span>
                        <span>{section.notes}</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Overview Tab Panel */}
        {activeTab === 'overview' && (
          <div
            role="tabpanel"
            className="glass-panel rounded-xl p-space-lg md:p-space-xl space-y-6"
          >
            <div className="space-y-2">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Song Overview</h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
                {song.description ||
                  'No song description added yet. Add a creative brief or mood note inside the studio editor.'}
              </p>
            </div>

            {song.tags.length > 0 && (
              <div className="space-y-2 pt-4 border-t border-outline-variant/20">
                <h3 className="font-label-md text-label-md text-on-surface-variant">Tags</h3>
                <p className="font-body-sm text-body-sm text-on-surface">
                  {song.tags.join(' · ')}
                </p>
              </div>
            )}

            <div className="space-y-2 pt-4 border-t border-outline-variant/20">
              <h3 className="font-label-md text-label-md text-on-surface-variant">
                Collaborators ({songShares.length})
              </h3>
              {songShares.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Only the song owner currently has access.
                </p>
              ) : (
                <div className="space-y-2 max-w-md">
                  {songShares.map((sh) => (
                    <div
                      key={sh.id}
                      className="flex items-center justify-between py-2 border-b border-outline-variant/15 last:border-b-0"
                    >
                      <span className="font-body-sm text-body-sm text-on-surface">
                        {sh.targetName}{' '}
                        <span className="text-on-surface-variant">({sh.targetEmail})</span>
                      </span>
                      <span className="font-label-sm text-label-sm text-primary">{sh.access}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* History Tab Panel */}
        {activeTab === 'history' && (
          <div
            role="tabpanel"
            className="glass-panel rounded-xl p-space-lg md:p-space-xl space-y-space-md"
          >
            <h2 className="font-headline-sm text-headline-sm text-on-surface">Revision History</h2>
            {revisions.length === 0 ? (
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Revision entries appear here each time you save a draft in the editor.
              </p>
            ) : (
              <div className="space-y-3">
                {revisions.map((rev, idx) => (
                  <div
                    key={rev.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2.5 ${
                      idx < revisions.length - 1 ? 'border-b border-outline-variant/20' : ''
                    }`}
                  >
                    <span className="font-body-sm text-body-sm text-on-surface">{rev.summary}</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums shrink-0">
                      {formatStudioDate(rev.createdAt)} · {rev.authorName}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {shareOpen && <ShareSongModal song={song} onClose={() => setShareOpen(false)} />}
    </div>
  );
};
