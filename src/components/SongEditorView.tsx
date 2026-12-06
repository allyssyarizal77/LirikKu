import React, { useEffect, useMemo, useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { countSectionStats, formatStudioDate } from '../data/demoSeed';
import { KeyMode, LyricSection, Song, SongLanguage, SongStatus } from '../types';

interface SongEditorViewProps {
  song: Song;
  onBack: () => void;
}

const SECTION_TYPES: Array<LyricSection['type']> = [
  'Verse',
  'Pre-Chorus',
  'Chorus',
  'Bridge',
  'Outro',
];

const GENRES = [
  'Pop',
  'Synthwave',
  'Indie Rock',
  'Indie R&B',
  'Ballad',
  'R&B',
  'Acoustic',
  'Indie Folk',
  'Hip-Hop',
  'Rock',
];

const KEY_ROOTS = ['', 'A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#'];

export const SongEditorView: React.FC<SongEditorViewProps> = ({ song, onBack }) => {
  const { updateSong, revisionsBySong, loadSongRevisions, showToast, toast } = useStudio();

  const [title, setTitle] = useState(song.title);
  const [genre, setGenre] = useState(song.genre);
  const [keyRoot, setKeyRoot] = useState(song.keyRoot);
  const [keyMode, setKeyMode] = useState<KeyMode>(song.keyMode);
  const [bpmRaw, setBpmRaw] = useState(song.bpm !== null ? String(song.bpm) : '');
  const [timeSignature, setTimeSignature] = useState(song.timeSignature);
  const [language, setLanguage] = useState<SongLanguage>(song.language);
  const [status, setStatus] = useState<SongStatus>(song.status);
  const [description, setDescription] = useState(song.description);
  const [tags, setTags] = useState<string[]>(song.tags);
  const [sections, setSections] = useState<LyricSection[]>(song.sections);

  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [addingTag, setAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [lastSavedLabel, setLastSavedLabel] = useState(() => {
    const d = new Date(song.updatedAt);
    return `Saved at ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });

  useEffect(() => {
    void loadSongRevisions(song.id);
  }, [song.id, loadSongRevisions]);

  const totalWords = useMemo(() => {
    return sections.reduce((sum, sec) => sum + countSectionStats(sec.lyrics).words, 0);
  }, [sections]);

  const revisions = revisionsBySong[song.id] || [];

  const markDirty = () => setDirty(true);

  const handleSave = async (summaryOverride?: string) => {
    const parsedBpm = bpmRaw.trim() ? Number(bpmRaw) : null;
    if (parsedBpm !== null && (Number.isNaN(parsedBpm) || parsedBpm < 20 || parsedBpm > 300)) {
      showToast('BPM must be between 20 and 300.', 'error');
      return;
    }

    setSaving(true);
    try {
      await updateSong(
        song.id,
        {
          title: title.trim() || 'Untitled Song',
          genre,
          keyRoot,
          keyMode,
          bpm: parsedBpm,
          timeSignature,
          language,
          status,
          description,
          tags,
          sections,
        },
        summaryOverride || `Saved draft (${totalWords} words · ${sections.length} sections)`
      );
      const now = new Date();
      setLastSavedLabel(
        `Saved at ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
      setDirty(false);
      showToast('Draft saved to studio.');
      void loadSongRevisions(song.id);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSection = (type: LyricSection['type']) => {
    setAddMenuOpen(false);
    if (sections.length >= 30) {
      showToast('Maximum 30 sections reached.', 'error');
      return;
    }
    const existingOfType = sections.filter((s) => s.type === type).length;
    const label = type === 'Verse' ? `Verse ${existingOfType + 1}` : existingOfType > 0 ? `${type} ${existingOfType + 1}` : type;
    const newSec: LyricSection = {
      id: `sec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      label,
      lyrics: '',
      notes: '',
      collapsed: false,
    };
    setSections((prev) => [...prev, newSec]);
    markDirty();
  };

  const updateSectionField = <K extends keyof LyricSection>(
    id: string,
    field: K,
    value: LyricSection[K]
  ) => {
    setSections((prev) => prev.map((sec) => (sec.id === id ? { ...sec, [field]: value } : sec)));
    markDirty();
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    setSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
    markDirty();
  };

  const duplicateSection = (index: number) => {
    if (sections.length >= 30) return;
    const src = sections[index];
    const copy: LyricSection = {
      ...src,
      id: `sec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      label: `${src.label} (Copy)`.slice(0, 60),
      collapsed: false,
    };
    setSections((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
    markDirty();
  };

  const deleteSection = (id: string) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
    markDirty();
  };

  const handleDropOnSection = (targetIndex: number) => {
    if (dragIndex === null || dragIndex === targetIndex) return;
    setSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragIndex(null);
    markDirty();
  };

  const handleAddTag = () => {
    const clean = newTagInput.trim().slice(0, 40);
    if (!clean || tags.length >= 10) return;
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
      markDirty();
    }
    setNewTagInput('');
    setAddingTag(false);
  };

  const statusMeta = {
    Draft: {
      icon: 'edit_note',
      pill: 'bg-status-draft/15 border-status-draft/30 text-status-draft hover:bg-status-draft/20',
    },
    'In Progress': {
      icon: 'schedule',
      pill: 'bg-status-in-progress/15 border-status-in-progress/30 text-status-in-progress hover:bg-status-in-progress/20',
    },
    Completed: {
      icon: 'check_circle',
      pill: 'bg-status-completed/15 border-status-completed/30 text-status-completed hover:bg-status-completed/20',
    },
  }[status];

  return (
    <div className="min-h-screen studio-ambient text-on-surface font-body-md text-body-md antialiased selection:bg-primary-container/30 selection:text-on-surface">
      {/* Top Action Bar */}
      <header className="sticky top-0 z-40 w-full bg-surface-container/75 backdrop-blur-md shadow-sm border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back + Song Title + Status */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high/50 hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface border border-outline-variant/30 transition-all duration-200 font-label-lg text-label-lg shrink-0 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              <span className="hidden sm:inline">Back to Songs</span>
            </button>

            <div className="h-5 w-px bg-outline-variant/30 hidden sm:block" />

            <h1 className="font-headline-md text-headline-md text-on-surface truncate max-w-[180px] sm:max-w-xs">
              {title || 'Untitled Song'}
            </h1>

            {/* Status Dropdown Badge */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={statusMenuOpen}
                aria-haspopup="listbox"
                onClick={() => setStatusMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-label-md text-label-md transition-all duration-200 cursor-pointer whitespace-nowrap ${statusMeta.pill}`}
              >
                <span className="material-symbols-outlined text-[15px]">{statusMeta.icon}</span>
                <span>{status}</span>
                <span className="material-symbols-outlined text-[15px]">expand_more</span>
              </button>

              {statusMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setStatusMenuOpen(false)} />
                  <div className="absolute left-0 mt-2 w-44 rounded-xl bg-surface-container-high/95 backdrop-blur-xl border border-outline-variant/40 shadow-xl py-1.5 z-50">
                    {(
                      [
                        { val: 'Draft', icon: 'edit_note', color: 'text-status-draft' },
                        { val: 'In Progress', icon: 'schedule', color: 'text-status-in-progress' },
                        { val: 'Completed', icon: 'check_circle', color: 'text-status-completed' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => {
                          setStatus(opt.val);
                          setStatusMenuOpen(false);
                          markDirty();
                        }}
                        className={`w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-surface-bright/60 font-label-md text-label-md transition-colors cursor-pointer ${opt.color}`}
                      >
                        <span className="material-symbols-outlined text-[16px]">{opt.icon}</span>
                        <span>{opt.val}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right: Save Indicator + History + Primary Save Draft */}
          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-on-surface-variant font-label-md text-label-md tabular-nums whitespace-nowrap">
              <span
                className={`material-symbols-outlined text-[16px] ${
                  dirty ? 'text-status-in-progress' : 'text-status-completed'
                }`}
              >
                {dirty ? 'edit' : 'check_circle'}
              </span>
              <span>{dirty ? 'Unsaved changes' : lastSavedLabel}</span>
            </div>

            <button
              type="button"
              onClick={() => setHistoryDrawerOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-high/50 hover:bg-surface-container-high text-on-surface border border-outline-variant/30 transition-all duration-200 font-label-lg text-label-lg cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">history</span>
              <span className="hidden sm:inline">History</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-container hover:bg-primary text-on-primary-fixed font-label-lg text-label-lg shadow-sm transition-all duration-200 cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              <span>{saving ? 'Saving...' : 'Save draft'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Column Studio Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Main Writing Area (70% width on desktop) */}
          <section aria-label="Lyric Sections" className="w-full lg:w-[70%] flex flex-col gap-4">
            {sections.map((section, idx) => {
              const stats = countSectionStats(section.lyrics);
              return (
                <article
                  key={section.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropOnSection(idx)}
                  className={`rounded-xl backdrop-blur-md border transition-all duration-200 shadow-sm overflow-hidden ${
                    section.collapsed
                      ? 'bg-surface-container/60 border-outline-variant/30 hover:border-outline-variant/60'
                      : 'bg-surface-container/75 border-outline-variant/30 hover:border-outline-variant/60'
                  } ${dragIndex === idx ? 'opacity-60 ring-1 ring-primary' : ''}`}
                >
                  {/* Card Header */}
                  <div
                    className={`px-5 py-3.5 flex items-center justify-between gap-2 bg-surface-container-low/40 ${
                      !section.collapsed ? 'border-b border-outline-variant/20' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        title="Drag to reorder"
                        className="cursor-grab active:cursor-grabbing text-on-surface-variant/70 hover:text-on-surface transition-colors flex items-center"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          drag_indicator
                        </span>
                      </span>
                      <input
                        aria-label={`Section title for ${section.label}`}
                        type="text"
                        maxLength={60}
                        value={section.label}
                        onChange={(e) => updateSectionField(section.id, 'label', e.target.value)}
                        className="bg-transparent border-0 p-0 font-title-lg text-title-lg text-on-surface focus:outline-none focus:ring-0 w-40 sm:w-52"
                      />
                      {section.collapsed && (
                        <span className="font-label-sm text-label-sm text-on-surface-variant/80 px-2 py-0.5 rounded-full bg-surface-container-high/60 tabular-nums whitespace-nowrap">
                          {stats.lines} {stats.lines === 1 ? 'line' : 'lines'} · {stats.words}{' '}
                          {stats.words === 1 ? 'word' : 'words'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label="Move section up"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60 disabled:opacity-30 transition-colors cursor-pointer"
                        title="Move up"
                      >
                        <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Move section down"
                        disabled={idx === sections.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60 disabled:opacity-30 transition-colors cursor-pointer"
                        title="Move down"
                      >
                        <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Duplicate section"
                        onClick={() => duplicateSection(idx)}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60 transition-colors cursor-pointer"
                        title="Duplicate"
                      >
                        <span className="material-symbols-outlined text-[18px]">content_copy</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Delete section"
                        onClick={() => deleteSection(section.id)}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/20 transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                      <button
                        type="button"
                        aria-label={section.collapsed ? 'Expand section' : 'Collapse section'}
                        onClick={() =>
                          updateSectionField(section.id, 'collapsed', !section.collapsed)
                        }
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60 transition-colors cursor-pointer"
                        title={section.collapsed ? 'Expand' : 'Collapse'}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {section.collapsed ? 'expand_more' : 'expand_less'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Card Body */}
                  {!section.collapsed && (
                    <div className="p-5 flex flex-col gap-4">
                      <textarea
                        aria-label={`${section.label} lyrics`}
                        rows={Math.max(4, section.lyrics.split('\n').length)}
                        value={section.lyrics}
                        onChange={(e) => updateSectionField(section.id, 'lyrics', e.target.value)}
                        placeholder={`Write lyrics for ${section.label}...`}
                        className="w-full bg-surface-container-lowest/60 border border-outline-variant/30 rounded-lg px-4 py-3 text-on-surface font-body-lg text-body-lg placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container resize-y transition-all"
                      />
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-2 flex-1">
                          <span className="material-symbols-outlined text-[16px] text-primary">
                            sticky_note_2
                          </span>
                          <input
                            aria-label={`Private notes for ${section.label}`}
                            type="text"
                            maxLength={500}
                            value={section.notes}
                            onChange={(e) =>
                              updateSectionField(section.id, 'notes', e.target.value)
                            }
                            placeholder="Add private production or vocal note..."
                            className="w-full bg-surface-container-low/60 border border-outline-variant/25 rounded-lg px-3 py-1.5 font-body-sm text-body-sm text-on-surface-variant focus:text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all"
                          />
                        </div>
                        <span className="font-label-md text-label-md text-on-surface-variant/80 shrink-0 tabular-nums">
                          {stats.lines} {stats.lines === 1 ? 'line' : 'lines'} · {stats.words}{' '}
                          {stats.words === 1 ? 'word' : 'words'}
                        </span>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}

            {/* + Add Section Dropdown Button */}
            <div className="relative pt-2">
              <button
                type="button"
                aria-expanded={addMenuOpen}
                aria-haspopup="true"
                onClick={() => setAddMenuOpen((prev) => !prev)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-surface-container-high/60 hover:bg-surface-container-high text-primary border border-outline-variant/40 hover:border-primary-container/50 font-label-lg text-label-lg transition-all duration-200 shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span>Add section</span>
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </button>

              {addMenuOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setAddMenuOpen(false)} />
                  <div className="absolute left-0 mt-2 w-52 rounded-xl bg-surface-container-high/95 backdrop-blur-xl border border-outline-variant/40 shadow-xl py-1.5 z-30">
                    {SECTION_TYPES.map((secType) => (
                      <button
                        key={secType}
                        type="button"
                        onClick={() => handleAddSection(secType)}
                        className="w-full px-4 py-2 text-left font-body-sm text-body-sm text-on-surface hover:bg-surface-bright/60 transition-colors cursor-pointer"
                      >
                        {secType}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Right-Side Frosted-Glass Metadata Panel (30% width on desktop) */}
          <aside
            aria-label="Song Metadata"
            className="w-full lg:w-[30%] lg:sticky lg:top-20 rounded-xl bg-surface-container/75 backdrop-blur-md border border-outline-variant/30 p-6 shadow-sm flex flex-col gap-5"
          >
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Song Details</h2>
              <span className="material-symbols-outlined text-[20px] text-primary">tune</span>
            </div>

            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="meta-title">
                Title
              </label>
              <input
                id="meta-title"
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  markDirty();
                }}
                className="w-full bg-surface-container-lowest/60 border border-outline-variant/30 rounded-lg px-3.5 py-2 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all"
              />
            </div>

            {/* Genre */}
            <div className="flex flex-col gap-1.5">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="meta-genre">
                Genre
              </label>
              <select
                id="meta-genre"
                value={genre}
                onChange={(e) => {
                  setGenre(e.target.value);
                  markDirty();
                }}
                className="w-full bg-surface-container-lowest/60 border border-outline-variant/30 rounded-lg px-3.5 py-2 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all cursor-pointer"
              >
                {Array.from(new Set([...GENRES, genre])).map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Key (Root + Mode) */}
            <div className="flex flex-col gap-1.5">
              <span className="font-label-md text-label-md text-on-surface-variant">Key</span>
              <div className="grid grid-cols-2 gap-3">
                <select
                  aria-label="Key Root"
                  value={keyRoot}
                  onChange={(e) => {
                    setKeyRoot(e.target.value);
                    markDirty();
                  }}
                  className="w-full bg-surface-container-lowest/60 border border-outline-variant/30 rounded-lg px-3 py-2 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all cursor-pointer"
                >
                  {KEY_ROOTS.map((r) => (
                    <option key={r || 'none'} value={r}>
                      {r || 'Root'}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Key Mode"
                  value={keyMode}
                  onChange={(e) => {
                    setKeyMode(e.target.value as KeyMode);
                    markDirty();
                  }}
                  className="w-full bg-surface-container-lowest/60 border border-outline-variant/30 rounded-lg px-3 py-2 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all cursor-pointer"
                >
                  <option value="">Mode</option>
                  <option value="major">major</option>
                  <option value="minor">minor</option>
                </select>
              </div>
            </div>

            {/* BPM & Time Signature */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="meta-bpm">
                  BPM
                </label>
                <input
                  id="meta-bpm"
                  type="number"
                  min={20}
                  max={300}
                  value={bpmRaw}
                  onChange={(e) => {
                    setBpmRaw(e.target.value);
                    markDirty();
                  }}
                  className="w-full bg-surface-container-lowest/60 border border-outline-variant/30 rounded-lg px-3.5 py-2 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="meta-time">
                  Time Signature
                </label>
                <select
                  id="meta-time"
                  value={timeSignature}
                  onChange={(e) => {
                    setTimeSignature(e.target.value);
                    markDirty();
                  }}
                  className="w-full bg-surface-container-lowest/60 border border-outline-variant/30 rounded-lg px-3 py-2 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all cursor-pointer"
                >
                  <option value="4/4">4/4</option>
                  <option value="3/4">3/4</option>
                  <option value="6/8">6/8</option>
                  <option value="2/4">2/4</option>
                  <option value="5/4">5/4</option>
                </select>
              </div>
            </div>

            {/* Language */}
            <div className="flex flex-col gap-1.5">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="meta-lang">
                Language
              </label>
              <select
                id="meta-lang"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value as SongLanguage);
                  markDirty();
                }}
                className="w-full bg-surface-container-lowest/60 border border-outline-variant/30 rounded-lg px-3.5 py-2 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Bahasa Malaysia">Bahasa Malaysia</option>
                <option value="Bahasa Melayu">Bahasa Melayu</option>
                <option value="Mixed">Mixed</option>
                <option value="Bilingual">Bilingual</option>
              </select>
            </div>

            {/* Tags */}
            <div className="flex flex-col gap-2">
              <span className="font-label-md text-label-md text-on-surface-variant">Tags</span>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high/80 border border-outline-variant/40 font-label-md text-label-md text-on-surface"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${tag} tag`}
                      onClick={() => {
                        setTags((prev) => prev.filter((t) => t !== tag));
                        markDirty();
                      }}
                      className="text-on-surface-variant hover:text-error cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </span>
                ))}

                {tags.length < 10 &&
                  (addingTag ? (
                    <input
                      type="text"
                      autoFocus
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      onBlur={handleAddTag}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTag();
                        } else if (e.key === 'Escape') {
                          setAddingTag(false);
                          setNewTagInput('');
                        }
                      }}
                      placeholder="tag..."
                      className="w-24 px-2.5 py-1 rounded-full bg-surface-container-lowest border border-primary-container text-label-md text-on-surface focus:outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAddingTag(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-dashed border-outline-variant/50 hover:border-primary-container text-on-surface-variant hover:text-primary font-label-md text-label-md transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">add</span>
                      <span>Add tag</span>
                    </button>
                  ))}
              </div>
            </div>

            {/* Short Description */}
            <div className="flex flex-col gap-1.5">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="meta-desc">
                Short Description
              </label>
              <textarea
                id="meta-desc"
                rows={2}
                maxLength={500}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  markDirty();
                }}
                placeholder="Notes on mood or arrangement..."
                className="w-full bg-surface-container-lowest/60 border border-outline-variant/30 rounded-lg px-3 py-2 font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container resize-none"
              />
            </div>

            {/* Live Stats */}
            <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">Live Stats</span>
              <span className="font-label-lg text-label-lg text-primary tabular-nums">
                Words: {totalWords} · Sections: {sections.length}
              </span>
            </div>
          </aside>
        </div>
      </main>

      {/* Slide-over Revision History Drawer */}
      {historyDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-surface-container-lowest/70 backdrop-blur-sm">
          <div className="glass-panel-elevated w-full max-w-md h-full p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Revision History
                </h2>
                <p className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                  Saved drafts for {title}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close history"
                onClick={() => setHistoryDrawerOpen(false)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {revisions.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Save your first draft to record a revision checkpoint.
                </p>
              ) : (
                revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/20 space-y-1"
                  >
                    <p className="font-body-sm text-body-sm text-on-surface">{rev.summary}</p>
                    <p className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                      {formatStudioDate(rev.createdAt)} · {rev.authorName}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Editor Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl glass-panel-elevated shadow-2xl border ${
            toast.tone === 'error'
              ? 'border-error/50 text-error'
              : 'border-primary/40 text-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              toast.tone === 'error' ? 'text-error' : 'text-status-completed'
            }`}
          >
            {toast.tone === 'error' ? 'error' : 'check_circle'}
          </span>
          <span className="text-body-sm font-body-sm">{toast.message}</span>
        </div>
      )}
    </div>
  );
};
