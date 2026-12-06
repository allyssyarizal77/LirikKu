import React, { useMemo, useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { formatKeyDisplay, formatStudioDate } from '../data/demoSeed';
import { ShareAccess, Song } from '../types';
import { StatusBadge } from './StatusBadge';

interface SharedWithMeViewProps {
  globalSearch: string;
  onOpenDetails: (songId: string) => void;
  onOpenEditor: (songId: string) => void;
}

export const SharedWithMeView: React.FC<SharedWithMeViewProps> = ({
  globalSearch,
  onOpenDetails,
  onOpenEditor,
}) => {
  const { songs, shares, currentUser } = useStudio();
  const [localSearch, setLocalSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [accessFilter, setAccessFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'recent' | 'title' | 'bpm'>('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const myUid = currentUser?.uid || '';

  const sharedEntries = useMemo(() => {
    const sharedSongs = songs.filter(
      (s) => s.ownerId !== myUid && s.sharedWithUids.includes(myUid)
    );
    return sharedSongs.map((song) => {
      const shareRecord = shares.find((sh) => sh.songId === song.id && sh.targetUid === myUid);
      const access: ShareAccess =
        shareRecord?.access || (song.editorUids.includes(myUid) ? 'Editor' : 'Viewer');
      return { song, access };
    });
  }, [songs, shares, myUid]);

  const genreOptions = useMemo(() => {
    const set = new Set(['Pop', 'Indie R&B', 'Ballad', 'R&B']);
    sharedEntries.forEach((e) => set.add(e.song.genre));
    return Array.from(set).sort();
  }, [sharedEntries]);

  const filteredEntries = useMemo(() => {
    const query = (localSearch || globalSearch).trim().toLowerCase();
    const list = sharedEntries.filter(({ song, access }) => {
      const matchesSearch =
        !query ||
        song.title.toLowerCase().includes(query) ||
        song.genre.toLowerCase().includes(query) ||
        song.ownerName.toLowerCase().includes(query);
      const matchesGenre = genreFilter === 'all' || song.genre === genreFilter;
      const matchesStatus = statusFilter === 'all' || song.status === statusFilter;
      const matchesAccess = accessFilter === 'all' || access === accessFilter;
      return matchesSearch && matchesGenre && matchesStatus && matchesAccess;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.song.title.localeCompare(b.song.title);
      if (sortBy === 'bpm') return (a.song.bpm ?? 999) - (b.song.bpm ?? 999);
      return b.song.updatedAt - a.song.updatedAt;
    });
  }, [sharedEntries, localSearch, globalSearch, genreFilter, statusFilter, accessFilter, sortBy]);

  const renderMeta = (song: Song) =>
    [
      song.genre,
      song.keyRoot ? formatKeyDisplay(song.keyRoot, song.keyMode) : null,
      song.bpm ? `${song.bpm} BPM` : null,
    ]
      .filter(Boolean)
      .join(' · ');

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-space-lg">
      {/* 1) Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface tracking-tight">
            Shared with me
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Songs shared with you by fellow songwriters for collaboration or review.
          </p>
        </div>
        <div className="flex items-center gap-2 text-label-md font-label-md text-on-surface-variant tabular-nums">
          <span className="material-symbols-outlined text-[18px] text-primary">group</span>
          <span>
            {filteredEntries.length} shared {filteredEntries.length === 1 ? 'song' : 'songs'}
          </span>
        </div>
      </section>

      {/* 2) Search and Filter Bar */}
      <section className="glass-panel rounded-xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px]">
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search title or genre..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/30 text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by Genre"
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/30 text-body-sm font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
          >
            <option value="all">All Genres</option>
            {genreOptions.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/30 text-body-sm font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
          >
            <option value="all">Status: All</option>
            <option value="Draft">Draft</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            aria-label="Filter by Access Level"
            value={accessFilter}
            onChange={(e) => setAccessFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/30 text-body-sm font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
          >
            <option value="all">Access: All</option>
            <option value="Editor">Editor</option>
            <option value="Viewer">Viewer</option>
          </select>

          <select
            aria-label="Sort songs"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'title' | 'bpm')}
            className="px-3 py-2 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/30 text-body-sm font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
          >
            <option value="recent">Recently updated</option>
            <option value="title">Title (A–Z)</option>
            <option value="bpm">Tempo (BPM)</option>
          </select>

          {/* Grid / List View Toggle */}
          <div
            aria-label="View mode"
            role="group"
            className="flex items-center p-1 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/30"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              title="Grid view"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded transition-all duration-200 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-surface-container-high text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">grid_view</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'list'}
              title="List view"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded transition-all duration-200 cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-surface-container-high text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">view_list</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3) 2-Column Grid of Glassmorphic Shared Song Cards */}
      {filteredEntries.length === 0 ? (
        <div className="glass-panel rounded-xl p-10 text-center flex flex-col items-center justify-center gap-3">
          <span className="material-symbols-outlined text-[36px] text-on-surface-variant">
            search_off
          </span>
          <p className="font-headline-sm text-headline-sm text-on-surface">
            No matching shared songs
          </p>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Try adjusting your search query or clearing the active filters.
          </p>
        </div>
      ) : (
        <section
          className={`grid grid-cols-1 gap-space-md ${viewMode === 'grid' ? 'md:grid-cols-2' : ''}`}
        >
          {filteredEntries.map(({ song, access }) => (
            <article
              key={song.id}
              className="glass-panel glass-panel-hover rounded-xl p-space-lg flex flex-col justify-between gap-4 transition-all duration-200 shadow-lg"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenDetails(song.id)}
                      className="font-headline-sm text-headline-sm text-on-surface hover:text-primary transition-colors text-left cursor-pointer truncate block max-w-full"
                    >
                      {song.title}
                    </button>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 tabular-nums">
                      {renderMeta(song)}
                    </p>
                  </div>
                  <StatusBadge status={song.status} />
                </div>

                {/* Owner & Access Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant/20">
                  <div className="flex items-center gap-2 text-body-sm font-body-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                      person
                    </span>
                    <span>
                      Owner:{' '}
                      <strong className="text-on-surface font-semibold">{song.ownerName}</strong>
                    </span>
                  </div>

                  {access === 'Editor' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-primary/15 border border-primary/30 text-primary text-label-sm font-label-sm">
                      <span className="material-symbols-outlined text-[14px]">edit</span>
                      <span>Editor</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-surface-container-high/80 border border-outline-variant/40 text-on-surface-variant text-label-sm font-label-sm">
                      <span className="material-symbols-outlined text-[14px]">visibility</span>
                      <span>Viewer</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <span className="text-label-sm font-label-sm text-on-surface-variant tabular-nums">
                  Updated {formatStudioDate(song.updatedAt)}
                </span>
                {access === 'Editor' ? (
                  <button
                    type="button"
                    onClick={() => onOpenEditor(song.id)}
                    className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-fixed font-label-md text-label-md hover:bg-primary transition-all duration-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit_note</span>
                    <span>Edit Song</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenDetails(song.id)}
                    className="px-4 py-2 rounded-lg bg-surface-container-high/70 border border-outline-variant/40 text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-all duration-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                    <span>View Details</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
};
