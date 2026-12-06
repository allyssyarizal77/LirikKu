import React, { useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { KeyMode, SongLanguage } from '../types';

interface NewSongViewProps {
  onCancel: () => void;
  onCreated: (songId: string) => void;
}

const KEY_ROOTS = [
  { value: 'C', label: 'C' },
  { value: 'C#', label: 'C# / Db' },
  { value: 'D', label: 'D' },
  { value: 'D#', label: 'D# / Eb' },
  { value: 'E', label: 'E' },
  { value: 'F', label: 'F' },
  { value: 'F#', label: 'F# / Gb' },
  { value: 'G', label: 'G' },
  { value: 'G#', label: 'G# / Ab' },
  { value: 'A', label: 'A' },
  { value: 'A#', label: 'A# / Bb' },
  { value: 'B', label: 'B' },
];

const GENRES = ['Pop', 'Indie R&B', 'Ballad', 'Hip-Hop', 'Rock', 'Indie Folk', 'R&B', 'Synthwave', 'Acoustic'];
const TIME_SIGS = ['4/4', '3/4', '6/8', '2/4', '5/4'];
const LANGUAGES: SongLanguage[] = ['English', 'Bahasa Malaysia', 'Mixed'];

export const NewSongView: React.FC<NewSongViewProps> = ({ onCancel, onCreated }) => {
  const { createSong, showToast } = useStudio();
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [keyRoot, setKeyRoot] = useState('');
  const [keyMode, setKeyMode] = useState<KeyMode>('');
  const [bpmRaw, setBpmRaw] = useState('');
  const [timeSignature, setTimeSignature] = useState('4/4');
  const [language, setLanguage] = useState<SongLanguage>('English');
  const [tags, setTags] = useState<string[]>(['acoustic', 'late-night']);
  const [tagInput, setTagInput] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = tagInput.trim().slice(0, 40);
      if (!val || tags.length >= 10) return;
      if (!tags.includes(val)) {
        setTags((prev) => [...prev, val]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Please enter a song title.', 'error');
      return;
    }
    if (!genre) {
      showToast('Please select a genre.', 'error');
      return;
    }
    const parsedBpm = bpmRaw.trim() ? Number(bpmRaw) : null;
    if (parsedBpm !== null && (Number.isNaN(parsedBpm) || parsedBpm < 20 || parsedBpm > 300)) {
      showToast('BPM must be between 20 and 300.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createSong({
        title: title.trim(),
        genre,
        keyRoot,
        keyMode,
        bpm: parsedBpm,
        timeSignature,
        language,
        tags,
        description: description.trim(),
      });
      onCreated(created.id);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="px-4 sm:px-6 py-8">
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        {/* 1. Header */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-label-lg font-label-lg text-on-surface-variant hover:text-primary transition-colors duration-200 w-fit cursor-pointer"
          >
            <span>← Back to Songs</span>
          </button>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface tracking-tight">
            Create New Song
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Set up your song details to start writing in the studio editor.
          </p>
        </div>

        {/* Glassmorphism Form Card */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="bg-surface-container/65 backdrop-blur-xl border border-outline-variant/30 rounded-xl shadow-lg p-6 md:p-8 flex flex-col gap-6"
        >
          {/* 2. Song Details Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title* (Full Width) */}
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="font-label-lg text-label-lg text-on-surface" htmlFor="song-title">
                  Title <span className="text-primary-container">*</span>
                </label>
                <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                  {title.length} / 120
                </span>
              </div>
              <input
                id="song-title"
                type="text"
                maxLength={120}
                minLength={1}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senja di KL"
                className="w-full px-4 py-2.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40 text-on-surface placeholder-on-surface-variant/50 font-body-md text-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all duration-200"
              />
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                1–120 characters
              </span>
            </div>

            {/* Genre* */}
            <div className="flex flex-col gap-1.5">
              <label className="font-label-lg text-label-lg text-on-surface" htmlFor="song-genre">
                Genre <span className="text-primary-container">*</span>
              </label>
              <select
                id="song-genre"
                required
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40 text-on-surface font-body-md text-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all duration-200 cursor-pointer"
              >
                <option value="" disabled>
                  Select a genre
                </option>
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Musical Key (Root + Mode) */}
            <div className="flex flex-col gap-1.5">
              <label className="font-label-lg text-label-lg text-on-surface">
                Musical Key{' '}
                <span className="font-label-sm text-label-sm text-on-surface-variant font-normal">
                  (Optional)
                </span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <select
                  aria-label="Musical Key Root"
                  value={keyRoot}
                  onChange={(e) => setKeyRoot(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40 text-on-surface font-body-md text-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all duration-200 cursor-pointer"
                >
                  <option value="">Root</option>
                  {KEY_ROOTS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Musical Key Mode"
                  value={keyMode}
                  onChange={(e) => setKeyMode(e.target.value as KeyMode)}
                  className="w-full px-3 py-2.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40 text-on-surface font-body-md text-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all duration-200 cursor-pointer"
                >
                  <option value="">Mode</option>
                  <option value="major">Major</option>
                  <option value="minor">Minor</option>
                </select>
              </div>
            </div>

            {/* BPM */}
            <div className="flex flex-col gap-1.5">
              <label className="font-label-lg text-label-lg text-on-surface" htmlFor="song-bpm">
                BPM{' '}
                <span className="font-label-sm text-label-sm text-on-surface-variant font-normal">
                  (Optional)
                </span>
              </label>
              <input
                id="song-bpm"
                type="number"
                min={20}
                max={300}
                value={bpmRaw}
                onChange={(e) => setBpmRaw(e.target.value)}
                placeholder="e.g. 118"
                className="w-full px-4 py-2.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40 text-on-surface placeholder-on-surface-variant/50 font-body-md text-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all duration-200 tabular-nums"
              />
            </div>

            {/* Time Signature */}
            <div className="flex flex-col gap-1.5">
              <label
                className="font-label-lg text-label-lg text-on-surface"
                htmlFor="song-time-sig"
              >
                Time Signature
              </label>
              <select
                id="song-time-sig"
                value={timeSignature}
                onChange={(e) => setTimeSignature(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40 text-on-surface font-body-md text-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all duration-200 cursor-pointer"
              >
                {TIME_SIGS.map((ts) => (
                  <option key={ts} value={ts}>
                    {ts}
                  </option>
                ))}
              </select>
            </div>

            {/* Language (Segmented Control) */}
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label className="font-label-lg text-label-lg text-on-surface">Language</label>
              <div
                aria-label="Song Language"
                role="radiogroup"
                className="grid grid-cols-3 gap-2 p-1 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40"
              >
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    role="radio"
                    aria-checked={language === lang}
                    onClick={() => setLanguage(lang)}
                    className={`py-2 px-3 rounded-md font-label-lg text-label-lg transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      language === lang
                        ? 'bg-surface-container-high text-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags (Tag input with chips, up to 10 tags) */}
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="font-label-lg text-label-lg text-on-surface" htmlFor="tag-input">
                  Tags
                </label>
                <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                  {tags.length} / 10 tags
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40 focus-within:border-primary-container focus-within:ring-1 focus-within:ring-primary-container transition-all duration-200">
                <div className="flex flex-wrap items-center gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high border border-outline-variant/40 text-on-surface font-label-md text-label-md"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${tag} tag`}
                        onClick={() => handleRemoveTag(tag)}
                        className="text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[14px]">close</span>
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  id="tag-input"
                  type="text"
                  value={tagInput}
                  disabled={tags.length >= 10}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder={
                    tags.length >= 10 ? 'Maximum 10 tags reached' : 'Type a tag and press Enter...'
                  }
                  className="flex-1 min-w-[160px] bg-transparent border-0 p-1 text-on-surface placeholder-on-surface-variant/50 font-body-sm text-body-sm focus:outline-none focus:ring-0"
                />
              </div>
            </div>

            {/* Short Description */}
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  className="font-label-lg text-label-lg text-on-surface"
                  htmlFor="song-description"
                >
                  Short Description
                </label>
                <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                  {description.length} / 500
                </span>
              </div>
              <textarea
                id="song-description"
                maxLength={500}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Capture the mood, story, or inspiration behind this track..."
                className="w-full px-4 py-2.5 rounded-lg bg-surface-container-lowest/70 border border-outline-variant/40 text-on-surface placeholder-on-surface-variant/50 font-body-md text-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all duration-200 resize-none"
              />
            </div>
          </div>

          {/* 3. Defaults Info Banner */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-surface-container-high/50 backdrop-blur-md border border-outline-variant/30">
            <span className="material-symbols-outlined text-primary shrink-0 mt-0.5">info</span>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              New songs start as a{' '}
              <span className="text-status-draft font-semibold">Draft</span> with{' '}
              <span className="text-on-surface font-medium">Verse 1</span> and{' '}
              <span className="text-on-surface font-medium">Chorus</span> sections ready in the
              editor.
            </p>
          </div>

          {/* 4. Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-outline-variant/20">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-lg bg-surface-container-high/60 border border-outline-variant/40 text-on-surface font-label-lg text-label-lg hover:bg-surface-container-high transition-all duration-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary-container text-on-primary-fixed font-label-lg text-label-lg shadow-sm hover:bg-primary transition-all duration-200 cursor-pointer disabled:opacity-60"
            >
              <span>{submitting ? 'Creating...' : 'Create & Open Editor'}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
