import React, { useState } from 'react';
import { AdminDemoDataView } from './components/AdminDemoDataView';
import { AdminUsersView } from './components/AdminUsersView';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { NewSongView } from './components/NewSongView';
import { ProfileView } from './components/ProfileView';
import { SharedWithMeView } from './components/SharedWithMeView';
import { SongDetailsView } from './components/SongDetailsView';
import { SongEditorView } from './components/SongEditorView';
import { StudioProvider, useStudio } from './context/StudioContext';
import { AppView } from './types';

function StudioRouter() {
  const { authReady, authMode, songs, isAdmin } = useStudio();
  const [view, setView] = useState<AppView>('dashboard');
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');

  if (!authReady) {
    return (
      <div className="min-h-screen studio-ambient flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary-container/20 border border-primary/30 flex items-center justify-center text-primary animate-pulse">
            <span className="material-symbols-outlined material-symbols-filled text-[26px]">
              music_note
            </span>
          </div>
          <p className="font-label-md text-label-md text-on-surface-variant">
            Opening LirikKu Studio...
          </p>
        </div>
      </div>
    );
  }

  if (authMode === 'none') {
    return <LoginView />;
  }

  const activeSong = songs.find((s) => s.id === selectedSongId) || null;

  const openDetails = (songId: string) => {
    setSelectedSongId(songId);
    setView('song-details');
  };

  const openEditor = (songId: string) => {
    setSelectedSongId(songId);
    setView('song-editor');
  };

  const handleNavigate = (next: AppView) => {
    if ((next === 'admin-users' || next === 'admin-demo') && !isAdmin) {
      setView('dashboard');
      return;
    }
    setView(next);
  };

  // Song Editor uses its own distraction-free full-width studio top bar (matching LirikKu___Song_Editor.html)
  if (view === 'song-editor' && activeSong) {
    return (
      <SongEditorView
        key={activeSong.id}
        song={activeSong}
        onBack={() => setView('song-details')}
      />
    );
  }

  return (
    <AppShell
      activeView={view}
      onNavigate={handleNavigate}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
    >
      {view === 'dashboard' && (
        <DashboardView
          globalSearch={globalSearch}
          onOpenSong={openDetails}
          onNewSong={() => setView('new-song')}
        />
      )}

      {view === 'shared' && (
        <SharedWithMeView
          globalSearch={globalSearch}
          onOpenDetails={openDetails}
          onOpenEditor={openEditor}
        />
      )}

      {view === 'new-song' && (
        <NewSongView
          onCancel={() => setView('dashboard')}
          onCreated={(songId) => openEditor(songId)}
        />
      )}

      {view === 'song-details' &&
        (activeSong ? (
          <SongDetailsView
            song={activeSong}
            onBack={() => setView('dashboard')}
            onEdit={openEditor}
            onDeleted={() => {
              setSelectedSongId(null);
              setView('dashboard');
            }}
            onDuplicated={(newId) => openDetails(newId)}
          />
        ) : (
          <DashboardView
            globalSearch={globalSearch}
            onOpenSong={openDetails}
            onNewSong={() => setView('new-song')}
          />
        ))}

      {view === 'admin-users' && isAdmin && <AdminUsersView globalSearch={globalSearch} />}

      {view === 'admin-demo' && isAdmin && (
        <AdminDemoDataView
          globalSearch={globalSearch}
          onViewAllSongs={() => setView('dashboard')}
          onOpenSong={openDetails}
        />
      )}

      {view === 'profile' && <ProfileView />}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StudioProvider>
        <StudioRouter />
      </StudioProvider>
    </ErrorBoundary>
  );
}
