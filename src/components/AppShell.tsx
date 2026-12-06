import React, { useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { AppView } from '../types';
import { Avatar } from './Avatar';
import { STUDIO_AVATARS } from '../data/demoSeed';

interface AppShellProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeView,
  onNavigate,
  globalSearch,
  onGlobalSearchChange,
  children,
}) => {
  const { currentUser, isAdmin, shares, songs, toast } = useStudio();
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems: Array<{
    id: AppView;
    label: string;
    mobileLabel: string;
    icon: string;
    adminOnly?: boolean;
  }> = [
    { id: 'dashboard', label: 'Songs', mobileLabel: 'Songs', icon: 'music_note' },
    { id: 'shared', label: 'Shared with me', mobileLabel: 'Shared', icon: 'group' },
    {
      id: 'admin-users',
      label: 'Admin Users',
      mobileLabel: 'Users',
      icon: 'admin_panel_settings',
      adminOnly: true,
    },
    {
      id: 'admin-demo',
      label: 'Admin Demo Data',
      mobileLabel: 'Demo',
      icon: 'database',
      adminOnly: true,
    },
    { id: 'profile', label: 'Profile', mobileLabel: 'Profile', icon: 'person' },
  ];

  const visibleNavItems = navItems.filter((item) => !item.adminOnly || isAdmin);
  const incomingShares = shares.filter((sh) => sh.targetUid === currentUser?.uid);
  const isSongsSectionActive =
    activeView === 'dashboard' || activeView === 'new-song' || activeView === 'song-details';

  const searchPlaceholder =
    activeView === 'admin-demo'
      ? 'Search demo songs, personas, or UIDs...'
      : activeView === 'admin-users'
      ? 'Search studio workspace...'
      : activeView === 'shared'
      ? 'Search studio songs, lyrics, or collaborators...'
      : 'Search title or genre...';

  return (
    <div className="studio-ambient min-h-screen flex w-full text-on-background overflow-x-hidden relative">
      {/* Desktop SideNavBar */}
      <aside className="hidden md:flex flex-col justify-between h-screen sticky top-0 w-64 px-4 py-6 bg-surface-container/75 backdrop-blur-md border-r border-outline-variant/30 shadow-sm shrink-0 z-30">
        <div className="flex flex-col gap-space-lg">
          {/* Brand Header */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-3 px-2 text-left cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-primary-container/20 border border-primary/30 flex items-center justify-center text-primary shadow-sm group-hover:bg-primary-container/30 transition-colors">
              <span className="material-symbols-outlined text-[22px]">lyrics</span>
            </div>
            <div>
              <div className="text-headline-md font-headline-md text-on-surface tracking-tight font-bold leading-none">
                LirikKu
              </div>
              <div className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                Songwriting Studio
              </div>
            </div>
          </button>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => onNavigate('new-song')}
            className="w-full py-2.5 px-4 rounded-lg bg-primary-container text-on-primary-fixed font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-md hover:bg-primary transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <span>+ New Song</span>
          </button>

          {/* Navigation Tabs */}
          <nav aria-label="Primary Navigation" className="flex flex-col gap-1.5">
            {visibleNavItems.map((item) => {
              const isActive =
                item.id === 'dashboard' ? isSongsSectionActive : activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-label-lg text-label-lg transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-primary/10 text-primary font-bold border border-primary/20'
                      : 'text-on-surface-variant hover:bg-surface-container-high/50 hover:text-on-surface border border-transparent'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      isActive ? 'material-symbols-filled text-primary' : ''
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar User Footer */}
        <div className="pt-4 border-t border-outline-variant/30">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-surface-container-high/50 transition-all duration-200 text-left cursor-pointer"
          >
            <Avatar
              src={currentUser?.photoURL || STUDIO_AVATARS.aisyah}
              name={currentUser?.displayName || 'Aisyah Rahman'}
              size="md"
              className="border-primary/40"
            />
            <div className="min-w-0 flex-1">
              <p className="font-label-lg text-label-lg text-on-surface truncate">
                {currentUser?.displayName || 'Aisyah Rahman'}
              </p>
              <p className="font-label-sm text-label-sm text-on-surface-variant truncate">
                {isAdmin ? 'Admin · Pro Studio' : currentUser?.role || 'Songwriter'}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        {/* TopNavBar */}
        <header className="sticky top-0 z-20 flex justify-between items-center w-full px-4 sm:px-6 py-3 bg-surface-container/75 backdrop-blur-md shadow-sm border-b border-outline-variant/20">
          {/* Left: Mobile Brand + Search Bar */}
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="md:hidden text-headline-md font-headline-md text-on-surface font-extrabold tracking-tight whitespace-nowrap cursor-pointer"
            >
              LirikKu
            </button>
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px] pointer-events-none">
                search
              </span>
              <input
                aria-label="Search songs or workspace"
                type="text"
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface-container-low/80 border border-outline-variant/40 text-on-surface placeholder:text-on-surface-variant/60 font-body-sm text-body-sm focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all duration-200"
              />
            </div>
          </div>

          {/* Right: Notifications & Profile */}
          <div className="flex items-center gap-3 ml-4 relative">
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high/50 hover:text-on-surface transition-all duration-200 relative cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">notifications</span>
                {incomingShares.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary-container" />
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 rounded-xl glass-panel-elevated shadow-2xl p-4 z-40 space-y-3">
                    <div className="flex items-center justify-between border-b border-outline-variant/30 pb-2">
                      <span className="font-label-lg text-label-lg text-on-surface">
                        Studio Activity
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                        {incomingShares.length} shared
                      </span>
                    </div>
                    {incomingShares.length === 0 ? (
                      <p className="font-body-sm text-body-sm text-on-surface-variant py-2">
                        No recent collaboration invites.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {incomingShares.slice(0, 4).map((sh) => (
                          <button
                            key={sh.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              onNavigate('shared');
                            }}
                            className="w-full text-left p-2.5 rounded-lg bg-surface-container-low/70 hover:bg-surface-container-high/70 transition-colors cursor-pointer"
                          >
                            <p className="font-label-md text-label-md text-on-surface truncate">
                              {sh.songTitle}
                            </p>
                            <p className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                              {sh.ownerName} · {sh.access} access
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="pt-1 border-t border-outline-variant/20 text-right">
                      <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                        {songs.length} total songs in workspace
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="flex items-center gap-2.5 pl-2 cursor-pointer group"
            >
              <Avatar
                src={currentUser?.photoURL || STUDIO_AVATARS.aisyahCloseup}
                name={currentUser?.displayName || 'Aisyah Rahman'}
                size="md"
                className="border-primary/40"
              />
              <span className="hidden lg:inline font-label-lg text-label-lg text-on-surface group-hover:text-primary transition-colors whitespace-nowrap">
                {currentUser?.displayName || 'Aisyah Rahman'}
              </span>
            </button>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="flex-1 w-full">{children}</main>
      </div>

      {/* Mobile Floating Action Button (Dashboard & Shared) */}
      {(activeView === 'dashboard' || activeView === 'shared') && (
        <button
          type="button"
          aria-label="New Song"
          onClick={() => onNavigate('new-song')}
          className="md:hidden fixed bottom-20 right-4 z-30 w-14 h-14 rounded-full bg-primary-container text-on-primary-fixed shadow-lg flex items-center justify-center hover:bg-primary transition-all duration-200 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[28px]">add</span>
        </button>
      )}

      {/* Mobile BottomNavBar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container/90 backdrop-blur-md shadow-lg px-2 py-2 flex items-center justify-around"
      >
        {visibleNavItems.map((item) => {
          const isActive =
            item.id === 'dashboard' ? isSongsSectionActive : activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 transition-colors cursor-pointer ${
                isActive ? 'text-primary font-bold' : 'text-on-surface-variant'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  isActive ? 'material-symbols-filled' : ''
                }`}
              >
                {item.icon}
              </span>
              <span className="font-label-sm text-label-sm whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Global Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 md:bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl glass-panel-elevated shadow-2xl border transition-all duration-200 ${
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
