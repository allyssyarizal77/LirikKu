import React, { useMemo, useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { formatKeyDisplay, formatStudioDate, STUDIO_AVATARS } from '../data/demoSeed';
import { Song } from '../types';
import { Avatar } from './Avatar';
import { StatusBadge } from './StatusBadge';

interface DashboardViewProps {
  globalSearch: string;
  onOpenSong: (songId: string) => void;
  onNewSong: () => void;
}

type ScopeTab = 'mine' | 'shared' | 'all';
type SortKey = 'recent' | 'title' | 'bpm';

export const DashboardView: React.FC<DashboardViewProps> = ({
  globalSearch,
  onOpenSong,
  onNewSong,
}) => {
  const { songs, currentUser, users, isAdmin, loadDemoData, loadingData } = useStudio();
  const [scope, setScope] = useState<ScopeTab>('all');
  const [genreFilter, setGenreFilter] = useState<string>('All Genres');
  const [statusFilter, setStatusFilter] = useState<string>('All Statuses');
  const [sortBy, setSortBy] = useState<SortKey>('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const myUid = currentUser?.uid || '';

  const scopedSongs = useMemo(() => {
    if (scope === 'mine') {
      return songs.filter((s) => s.ownerId === myUid);
    }
    if (scope === 'shared') {
      return songs.filter((s) => s.ownerId !== myUid && s.sharedWithUids.includes(myUid));
    }
    return songs;
  }, [songs, scope, myUid]);

  const statusCounts = useMemo(() => {
    return {
      draft: songs.filter((s) => s.status === 'Draft').length,
      inProgress: songs.filter((s) => s.status === 'In Progress').length,
      completed: songs.filter((s) => s.status === 'Completed').length,
    };
  }, [songs]);

  const availableGenres = useMemo(() => {
    const base = new Set(['Ballad', 'Pop', 'Indie Folk', 'R&B', 'Indie R&B']);
    songs.forEach((s) => {
      if (s.genre) base.add(s.genre);
    });
    return ['All Genres', ...Array.from(base).sort()];
  }, [songs]);

  const filteredSongs = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const list = scopedSongs.filter((song) => {
      const matchesSearch =
        !q ||
        song.title.toLowerCase().includes(q) ||
        song.genre.toLowerCase().includes(q) ||
        song.tags.some((t) => t.toLowerCase().includes(q)) ||
        song.ownerName.toLowerCase().includes(q);
      const matchesGenre = genreFilter === 'All Genres' || song.genre === genreFilter;
      const matchesStatus = statusFilter === 'All Statuses' || song.status === statusFilter;
      return matchesSearch && matchesGenre && matchesStatus;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'bpm') return (a.bpm ?? 999) - (b.bpm ?? 999);
      return b.updatedAt - a.updatedAt;
    });
  }, [scopedSongs, globalSearch, genreFilter, statusFilter, sortBy]);

  const handleTileClick = (targetStatus: string) => {
    setStatusFilter((prev) => (prev === targetStatus ? 'All Statuses' : targetStatus));
  };

  const getCollaboratorAvatars = (song: Song) => {
    if (song.sharedWithUids.length === 0) return [];
    return song.sharedWithUids.slice(0, 3).map((uid, idx) => {
      const found = users.find((u) => u.uid === uid);
      const fallbackAvatar =
        idx === 0 ? STUDIO_AVATARS.producer : idx === 1 ? STUDIO_AVATARS.vocalist : undefined;
      return {
        uid,
        name: found?.displayName || 'Collaborator',
        src: found?.photoURL || fallbackAvatar,
      };
    });
  };

  return (
    <div className="p-margin max-w-7xl w-full mx-auto flex flex-col gap-space-lg">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-sm">
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
            Songwriting Dashboard
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Capture, structure, and refine your lyrics in one focused studio space.
          </p>
        </div>
        {isAdmin && songs.length === 0 && !loadingData && (
          <button
            type="button"
            onClick={() => void loadDemoData()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-high border border-primary/30 text-primary font-label-lg text-label-lg hover:bg-surface-bright transition-colors self-start sm:self-auto cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Load 10 Demo Songs</span>
          </button>
        )}
      </div>

      {/* 1) Three Frosted-Glass Status Summary Tiles */}
      <section aria-label="Song Status Summary" className="grid grid-cols-1 sm:grid-cols-3 gap-gutter">
        {/* Draft Tile */}
        <button
          type="button"
          onClick={() => handleTileClick('Draft')}
          className={`glass-panel glass-panel-hover rounded-xl p-space-lg flex items-center justify-between transition-all duration-200 text-left cursor-pointer ${
            statusFilter === 'Draft' ? 'ring-1 ring-status-draft border-status-draft/50' : ''
          }`}
        >
          <div className="flex flex-col gap-1">
            <span className="font-label-md text-label-md text-on-surface-variant">Draft</span>
            <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
              {statusCounts.draft}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-status-draft/15 border border-status-draft/30 flex items-center justify-center text-status-draft">
            <span className="material-symbols-outlined">edit_note</span>
          </div>
        </button>

        {/* In Progress Tile */}
        <button
          type="button"
          onClick={() => handleTileClick('In Progress')}
          className={`glass-panel glass-panel-hover rounded-xl p-space-lg flex items-center justify-between transition-all duration-200 text-left cursor-pointer ${
            statusFilter === 'In Progress'
              ? 'ring-1 ring-status-in-progress border-status-in-progress/50'
              : ''
          }`}
        >
          <div className="flex flex-col gap-1">
            <span className="font-label-md text-label-md text-on-surface-variant">In Progress</span>
            <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
              {statusCounts.inProgress}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-status-in-progress/15 border border-status-in-progress/30 flex items-center justify-center text-status-in-progress">
            <span className="material-symbols-outlined">schedule</span>
          </div>
        </button>

        {/* Completed Tile */}
        <button
          type="button"
          onClick={() => handleTileClick('Completed')}
          className={`glass-panel glass-panel-hover rounded-xl p-space-lg flex items-center justify-between transition-all duration-200 text-left cursor-pointer ${
            statusFilter === 'Completed'
              ? 'ring-1 ring-status-completed border-status-completed/50'
              : ''
          }`}
        >
          <div className="flex flex-col gap-1">
            <span className="font-label-md text-label-md text-on-surface-variant">Completed</span>
            <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
              {statusCounts.completed}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-status-completed/15 border border-status-completed/30 flex items-center justify-center text-status-completed">
            <span className="material-symbols-outlined">check_circle</span>
          </div>
        </button>
      </section>

      {/* 2) Filter & Scope Bar */}
      <section
        aria-label="Filter and Scope Controls"
        className="glass-panel rounded-xl p-space-md flex flex-col lg:flex-row lg:items-center justify-between gap-space-md"
      >
        {/* Scope Tabs */}
        <div className="flex items-center gap-1 bg-surface-container-low/80 p-1 rounded-lg self-start">
          {(
            [
              { id: 'mine', label: 'My songs' },
              { id: 'shared', label: 'Shared with me' },
              { id: 'all', label: 'All songs' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScope(tab.id)}
              className={`px-3.5 py-1.5 rounded-md font-label-lg text-label-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
                scope === tab.id
                  ? 'bg-surface-container-high text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dropdowns & View Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by Genre"
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="rounded-lg bg-surface-container-low/80 border border-outline-variant/40 text-on-surface font-label-lg text-label-lg py-2 pl-3 pr-8 focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container cursor-pointer"
          >
            {availableGenres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg bg-surface-container-low/80 border border-outline-variant/40 text-on-surface font-label-lg text-label-lg py-2 pl-3 pr-8 focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container cursor-pointer"
          >
            <option value="All Statuses">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            aria-label="Sort songs"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="rounded-lg bg-surface-container-low/80 border border-outline-variant/40 text-on-surface font-label-lg text-label-lg py-2 pl-3 pr-8 focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container cursor-pointer"
          >
            <option value="recent">Recently updated</option>
            <option value="title">Title (A–Z)</option>
            <option value="bpm">BPM (Low–High)</option>
          </select>

          {/* List/Grid View Toggle */}
          <div className="flex items-center gap-1 bg-surface-container-low/80 p-1 rounded-lg border border-outline-variant/30 ml-auto lg:ml-0">
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all duration-200 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-surface-container-high text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">grid_view</span>
            </button>
            <button
              type="button"
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all duration-200 cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-surface-container-high text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">view_list</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3) Song Cards Grid / List */}
      {loadingData ? (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="glass-panel rounded-xl p-space-lg h-40 animate-pulse" />
          ))}
        </section>
      ) : filteredSongs.length === 0 ? (
        <section className="glass-panel rounded-xl p-10 text-center flex flex-col items-center justify-center gap-3">
          <span className="material-symbols-outlined text-[40px] text-on-surface-variant">
            music_off
          </span>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">
            No songs match your current view
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md">
            Start a fresh lyric sheet or adjust your scope, genre, or status filters.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            {(genreFilter !== 'All Genres' || statusFilter !== 'All Statuses' || scope !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setGenreFilter('All Genres');
                  setStatusFilter('All Statuses');
                  setScope('all');
                }}
                className="px-4 py-2 rounded-lg bg-surface-container-high border border-outline-variant/40 text-on-surface font-label-lg text-label-lg hover:bg-surface-bright transition-colors cursor-pointer"
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              onClick={onNewSong}
              className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-fixed font-label-lg text-label-lg hover:bg-primary transition-colors cursor-pointer"
            >
              + New Song
            </button>
          </div>
        </section>
      ) : (
        <section
          aria-label="Songs List"
          className={`grid grid-cols-1 gap-gutter ${viewMode === 'grid' ? 'md:grid-cols-2' : ''}`}
        >
          {filteredSongs.map((song) => {
            const collabs = getCollaboratorAvatars(song);
            const metaLine = [
              song.genre,
              song.keyRoot ? formatKeyDisplay(song.keyRoot, song.keyMode) : null,
              song.bpm ? `${song.bpm} BPM` : null,
            ]
              .filter(Boolean)
              .join(' · ');

            return (
              <article
                key={song.id}
                onClick={() => onOpenSong(song.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenSong(song.id);
                  }
                }}
                className="glass-panel glass-panel-hover rounded-xl p-space-lg flex flex-col justify-between gap-space-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-title-lg text-title-lg text-on-surface group-hover:text-primary transition-colors truncate">
                      {song.title}
                    </h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 tabular-nums">
                      {metaLine}
                    </p>
                  </div>
                  <StatusBadge status={song.status} />
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-outline-variant/20 gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {collabs.length > 0 && (
                      <div className="flex -space-x-2 shrink-0">
                        {collabs.map((c) => (
                          <Avatar
                            key={c.uid}
                            src={c.src}
                            name={c.name}
                            size="xs"
                            className="border-2 border-surface-container"
                          />
                        ))}
                      </div>
                    )}
                    <span className="font-label-sm text-label-sm text-on-surface-variant truncate tabular-nums">
                      Updated {formatStudioDate(song.updatedAt)}
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary text-[20px] transition-colors shrink-0">
                    arrow_forward
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
