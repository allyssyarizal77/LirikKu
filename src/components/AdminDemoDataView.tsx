import React, { useMemo, useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { UserRole } from '../types';
import { StatusBadge } from './StatusBadge';

interface AdminDemoDataViewProps {
  globalSearch: string;
  onViewAllSongs: () => void;
  onOpenSong: (songId: string) => void;
}

const DEMO_PERSONAS: Array<{
  id: string;
  initials: string;
  name: string;
  role: UserRole;
  summary: string;
  defaultTarget: string;
  tone: string;
  badgeTone: string;
}> = [
  {
    id: 'demo_aisyah',
    initials: 'AR',
    name: 'Aisyah Rahman',
    role: 'Admin',
    summary: 'Full studio & demo data access',
    defaultTarget: 'aisyah@lirikku.my',
    tone: 'bg-primary-container/20 text-primary',
    badgeTone: 'bg-primary-container/20 text-primary border-primary/30',
  },
  {
    id: 'demo_daniel',
    initials: 'DL',
    name: 'Daniel Lim',
    role: 'Songwriter',
    summary: 'Creates & owns personal songbooks',
    defaultTarget: '',
    tone: 'bg-secondary-container/30 text-secondary',
    badgeTone: 'bg-secondary-container/30 text-secondary border-secondary/30',
  },
  {
    id: 'demo_priya',
    initials: 'PN',
    name: 'Priya Nair',
    role: 'Songwriter',
    summary: 'Creates & shares lyric drafts',
    defaultTarget: '',
    tone: 'bg-secondary-container/30 text-secondary',
    badgeTone: 'bg-secondary-container/30 text-secondary border-secondary/30',
  },
  {
    id: 'demo_farid',
    initials: 'FI',
    name: 'Farid Ismail',
    role: 'Collaborator',
    summary: 'Edits shared lyric sections',
    defaultTarget: '',
    tone: 'bg-tertiary-container/20 text-tertiary',
    badgeTone: 'bg-tertiary-container/20 text-tertiary border-tertiary/30',
  },
  {
    id: 'demo_meiling',
    initials: 'ML',
    name: 'Mei Ling Tan',
    role: 'Viewer',
    summary: 'Read-only access to shared songs',
    defaultTarget: '',
    tone: 'bg-surface-container-highest text-on-surface-variant',
    badgeTone: 'bg-surface-container-highest text-on-surface-variant border-outline-variant/30',
  },
];

export const AdminDemoDataView: React.FC<AdminDemoDataViewProps> = ({
  globalSearch,
  onViewAllSongs,
  onOpenSong,
}) => {
  const { users, songs, shares, personaMappings, loadDemoData, resetDemoData, mapPersona } =
    useStudio();

  const [inputs, setInputs] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    DEMO_PERSONAS.forEach((p) => {
      initial[p.id] = personaMappings[p.id]?.mappedTarget || p.defaultTarget;
    });
    return initial;
  });
  const [mappedFlash, setMappedFlash] = useState<Record<string, boolean>>({});
  const [busyAction, setBusyAction] = useState<'load' | 'reset' | null>(null);

  const demoUsers = useMemo(() => users.filter((u) => u.isDemo), [users]);
  const demoSongs = useMemo(() => songs.filter((s) => s.isDemo), [songs]);
  const demoShares = useMemo(() => shares.filter((sh) => sh.isDemo), [shares]);

  const songBreakdown = useMemo(
    () => ({
      completed: demoSongs.filter((s) => s.status === 'Completed').length,
      inProgress: demoSongs.filter((s) => s.status === 'In Progress').length,
      draft: demoSongs.filter((s) => s.status === 'Draft').length,
    }),
    [demoSongs]
  );

  const filteredPreviewSongs = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const list = q
      ? demoSongs.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.ownerName.toLowerCase().includes(q) ||
            s.genre.toLowerCase().includes(q)
        )
      : demoSongs;
    return list.slice(0, 4);
  }, [demoSongs, globalSearch]);

  const handleLoad = async () => {
    setBusyAction('load');
    try {
      await loadDemoData();
    } finally {
      setBusyAction(null);
    }
  };

  const handleReset = async () => {
    setBusyAction('reset');
    try {
      await resetDemoData();
    } finally {
      setBusyAction(null);
    }
  };

  const handleMap = async (persona: (typeof DEMO_PERSONAS)[number]) => {
    const val = (inputs[persona.id] || '').trim();
    await mapPersona(persona.id, persona.name, persona.role, val);
    if (val) {
      setMappedFlash((prev) => ({ ...prev, [persona.id]: true }));
      window.setTimeout(() => {
        setMappedFlash((prev) => ({ ...prev, [persona.id]: false }));
      }, 2400);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* 1) Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high/80 border border-outline-variant/30 text-primary text-label-sm font-label-sm">
            <span className="material-symbols-outlined text-[14px]">verified_user</span>
            <span>Studio Administration</span>
          </div>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface tracking-tight">
            Admin Demo Data
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            Seed, inspect, and reset demo personas and songwriting datasets for end-to-end role
            testing.
          </p>
        </div>
        <div className="flex items-center gap-2 text-label-sm font-label-sm text-on-surface-variant bg-surface-container-low/80 px-3 py-2 rounded-lg border border-outline-variant/20 self-start sm:self-auto">
          <span className="material-symbols-outlined text-[16px] text-status-completed">shield</span>
          <span>
            Environment: <strong className="text-on-surface">Staging / Sandbox</strong>
          </span>
        </div>
      </section>

      {/* 2) Demo Dataset Overview Cards (Bento Grid) */}
      <section
        aria-label="Demo Dataset Overview"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* Card 1: Demo Personas */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5 transition-all duration-200 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-label-md font-label-md text-on-surface-variant">
              Demo Personas
            </span>
            <div className="w-9 h-9 rounded-lg bg-secondary-container/30 text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">group</span>
            </div>
          </div>
          <div>
            <div className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
              {demoUsers.length}
            </div>
            <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
              Admin, Songwriters, Collaborator, Viewer
            </p>
          </div>
        </div>

        {/* Card 2: Demo Songs */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5 transition-all duration-200 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-label-md font-label-md text-on-surface-variant">Demo Songs</span>
            <div className="w-9 h-9 rounded-lg bg-primary-container/20 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">library_music</span>
            </div>
          </div>
          <div>
            <div className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
              {demoSongs.length}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-2 tabular-nums">
              <span className="text-label-sm font-label-sm text-status-completed bg-status-completed/10 px-2 py-0.5 rounded-md">
                {songBreakdown.completed} Completed
              </span>
              <span className="text-label-sm font-label-sm text-status-in-progress bg-status-in-progress/10 px-2 py-0.5 rounded-md">
                {songBreakdown.inProgress} In Progress
              </span>
              <span className="text-label-sm font-label-sm text-status-draft bg-status-draft/10 px-2 py-0.5 rounded-md">
                {songBreakdown.draft} Draft
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Active Shares */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5 transition-all duration-200 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-label-md font-label-md text-on-surface-variant">
              Active Shares
            </span>
            <div className="w-9 h-9 rounded-lg bg-tertiary-container/20 text-tertiary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">share</span>
            </div>
          </div>
          <div>
            <div className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
              {demoShares.length}
            </div>
            <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">
              Cross-persona view &amp; edit permissions
            </p>
          </div>
        </div>

        {/* Card 4: Isolation Status */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5 transition-all duration-200 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-label-md font-label-md text-on-surface-variant">
              Isolation Status
            </span>
            <div className="w-9 h-9 rounded-lg bg-status-completed/15 text-status-completed flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">verified</span>
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface-container-highest/80 border border-status-completed/30 text-status-completed font-label-lg text-label-lg font-mono">
              <span>isDemo: true</span>
            </div>
            <p className="text-body-sm font-body-sm text-on-surface-variant mt-2">
              Production user records remain untouched
            </p>
          </div>
        </div>
      </section>

      {/* 3) Demo Data Seeder Control Card */}
      <section className="glass-panel rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary text-[22px]">bolt</span>
            <h2 className="font-headline-sm text-headline-sm text-on-surface">Demo Data Seeder</h2>
          </div>
          <p className="text-body-sm font-body-sm text-on-surface-variant">
            Populate the studio database with realistic Malaysian songwriting sessions, multi-role
            shares, and persona profiles.
          </p>
          <div className="flex items-start gap-2 pt-1 text-label-sm font-label-sm text-on-surface-variant/90">
            <span className="material-symbols-outlined text-[16px] text-tertiary shrink-0 mt-0.5">
              info
            </span>
            <span>
              Safe Reset Guarantee: Resetting demo data only deletes records tagged with{' '}
              <code className="px-1.5 py-0.5 rounded bg-surface-container-highest text-primary font-mono">
                isDemo: true
              </code>
              .
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void handleReset()}
            className="px-4 py-2.5 rounded-lg bg-surface-container-high/60 hover:bg-surface-container-highest border border-outline-variant/40 text-on-surface font-label-lg text-label-lg flex items-center gap-2 transition-all duration-200 cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]">restart_alt</span>
            <span>{busyAction === 'reset' ? 'Resetting...' : 'Reset demo data'}</span>
          </button>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void handleLoad()}
            className="px-5 py-2.5 rounded-lg bg-primary-container hover:brightness-110 text-on-primary-fixed font-label-lg text-label-lg flex items-center gap-2 shadow-sm transition-all duration-200 cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>{busyAction === 'load' ? 'Loading...' : 'Load demo data'}</span>
          </button>
        </div>
      </section>

      {/* Two-Column Lower Section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 4) Map Persona to Real Account */}
        <section className="xl:col-span-7 glass-panel rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-outline-variant/20">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                Map Persona to Real Account
              </h2>
              <p className="text-body-sm font-body-sm text-on-surface-variant mt-0.5">
                Bind demo personas to your test email or Firebase UID to validate every role.
              </p>
            </div>
            <span className="text-label-sm font-label-sm text-on-surface-variant bg-surface-container-low px-2.5 py-1 rounded-md border border-outline-variant/20 self-start sm:self-auto">
              5 Personas
            </span>
          </div>

          <div className="space-y-3">
            {DEMO_PERSONAS.map((persona) => {
              const isMapped = Boolean(mappedFlash[persona.id]);
              return (
                <div
                  key={persona.id}
                  className="p-4 rounded-xl bg-surface-container-low/70 border border-outline-variant/20 hover:border-outline-variant/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-label-lg text-label-lg shrink-0 ${persona.tone}`}
                    >
                      {persona.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-label-lg text-label-lg text-on-surface truncate">
                          {persona.name}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-label-sm font-label-sm border ${persona.badgeTone}`}
                        >
                          {persona.role}
                        </span>
                      </div>
                      <p className="text-label-sm font-label-sm text-on-surface-variant truncate">
                        {persona.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      aria-label={`Email or UID for ${persona.name}`}
                      value={inputs[persona.id] ?? ''}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [persona.id]: e.target.value }))
                      }
                      placeholder="Email or UID..."
                      className="flex-1 sm:w-48 px-3 py-2 rounded-lg bg-surface-container-lowest/80 border border-outline-variant/30 text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                    <button
                      type="button"
                      onClick={() => void handleMap(persona)}
                      className={`px-3.5 py-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest border font-label-md text-label-md whitespace-nowrap transition-all cursor-pointer ${
                        isMapped
                          ? 'text-status-completed border-status-completed/40'
                          : 'border-outline-variant/40 text-on-surface'
                      }`}
                    >
                      {isMapped ? 'Mapped' : 'Map Account'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5) Compact Seeded Songs Preview List */}
        <section className="xl:col-span-5 glass-panel rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                Seeded Songs Preview
              </h2>
              <p className="text-body-sm font-body-sm text-on-surface-variant mt-0.5">
                Sample tracks tagged with <code className="text-primary font-mono">isDemo: true</code>
              </p>
            </div>
            <button
              type="button"
              onClick={onViewAllSongs}
              className="text-label-md font-label-md text-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              View all {demoSongs.length}
            </button>
          </div>

          {filteredPreviewSongs.length === 0 ? (
            <div className="p-6 rounded-xl bg-surface-container-low/60 border border-outline-variant/20 text-center space-y-2">
              <p className="font-label-lg text-label-lg text-on-surface">No demo songs seeded</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Click "Load demo data" above to populate 10 realistic demo tracks.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPreviewSongs.map((song) => (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => onOpenSong(song.id)}
                  className="w-full text-left p-4 rounded-xl bg-surface-container-low/70 border border-outline-variant/20 hover:border-outline-variant/50 transition-all space-y-2.5 cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-title-lg text-title-lg text-on-surface group-hover:text-primary transition-colors leading-snug truncate">
                        {song.title}
                      </h3>
                      <p className="text-label-sm font-label-sm text-on-surface-variant mt-0.5">
                        By {song.ownerName} · {song.genre}
                      </p>
                    </div>
                    <StatusBadge status={song.status} compact pill />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="px-2 py-0.5 rounded bg-surface-container-highest text-primary text-label-sm font-label-sm font-mono">
                      isDemo: true
                    </span>
                    <span className="text-label-sm font-label-sm text-on-surface-variant tabular-nums">
                      {song.sections.length} sections · {song.bpm ?? 'Free'} BPM
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
