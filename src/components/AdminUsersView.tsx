import React, { useMemo, useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { getInitials } from '../data/demoSeed';
import { UserRole } from '../types';

interface AdminUsersViewProps {
  globalSearch: string;
}

const PERSONA_OPTIONS: Array<{ id: string; name: string; role: UserRole }> = [
  { id: 'demo_aisyah', name: 'Aisyah Rahman', role: 'Admin' },
  { id: 'demo_daniel', name: 'Daniel Lim', role: 'Songwriter' },
  { id: 'demo_priya', name: 'Priya Nair', role: 'Songwriter' },
  { id: 'demo_farid', name: 'Farid Ismail', role: 'Collaborator' },
  { id: 'demo_meiling', name: 'Mei Ling Tan', role: 'Viewer' },
];

export const AdminUsersView: React.FC<AdminUsersViewProps> = ({ globalSearch }) => {
  const {
    users,
    updateUserRole,
    toggleUserStatus,
    loadDemoData,
    resetDemoData,
    mapPersona,
  } = useStudio();

  const [tableSearch, setTableSearch] = useState('');
  const [selectedPersonaId, setSelectedPersonaId] = useState('demo_aisyah');
  const [realAccountInput, setRealAccountInput] = useState('');
  const [busyAction, setBusyAction] = useState<'load' | 'reset' | null>(null);

  const filteredUsers = useMemo(() => {
    const q = (tableSearch || globalSearch).trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, tableSearch, globalSearch]);

  const getAvatarTone = (role: UserRole) => {
    if (role === 'Admin') return 'bg-primary-container/20 border-primary/40 text-primary';
    if (role === 'Songwriter') return 'bg-secondary-container/30 border-secondary/30 text-secondary';
    if (role === 'Collaborator') return 'bg-tertiary-container/20 border-tertiary/30 text-tertiary';
    return 'bg-surface-container-highest border-outline-variant/50 text-on-surface-variant';
  };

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

  const handleMap = async () => {
    const persona = PERSONA_OPTIONS.find((p) => p.id === selectedPersonaId) || PERSONA_OPTIONS[0];
    await mapPersona(
      persona.id,
      persona.name,
      persona.role,
      realAccountInput.trim() || 'authenticated@lirikku.studio'
    );
    setRealAccountInput('');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-primary-container/15 text-primary font-label-md text-label-md mb-2">
            <span className="material-symbols-outlined text-[16px]">shield_person</span>
            <span>Studio Administration</span>
          </div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Admin Management
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Manage songwriter roles, account access, and demo studio datasets.
          </p>
        </div>
      </div>

      {/* Section 1: User Management */}
      <section className="glass-panel rounded-xl p-6 shadow-lg space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline-sm text-headline-sm text-on-surface">User Management</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 tabular-nums">
              {users.length} studio {users.length === 1 ? 'member' : 'members'} · Control permissions
              and active workspace access.
            </p>
          </div>
          {/* Table Search Bar */}
          <div className="relative w-full md:w-72">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px] pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Filter by name or role..."
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface-container-low/90 border border-outline-variant/40 text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
            />
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto rounded-lg border border-outline-variant/30 bg-surface-container-low/40">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/30 bg-surface-container/60">
                <th className="py-3.5 px-4 font-label-md text-label-md text-on-surface-variant">
                  Member
                </th>
                <th className="py-3.5 px-4 font-label-md text-label-md text-on-surface-variant">
                  Role
                </th>
                <th className="py-3.5 px-4 font-label-md text-label-md text-on-surface-variant">
                  Status
                </th>
                <th className="py-3.5 px-4 font-label-md text-label-md text-on-surface-variant text-right">
                  Access Toggle
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 px-4 text-center font-body-sm text-body-sm text-on-surface-variant"
                  >
                    No matching members found. Use "Load demo data" below to seed 5 demo personas.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((member) => {
                  const isActive = member.status === 'Active';
                  return (
                    <tr
                      key={member.uid}
                      className="hover:bg-surface-container-high/30 transition-colors duration-150"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full border flex items-center justify-center font-label-lg text-label-lg shrink-0 ${getAvatarTone(
                              member.role
                            )}`}
                          >
                            {getInitials(member.displayName)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-label-lg text-label-lg text-on-surface truncate">
                              {member.displayName}
                            </div>
                            <div className="font-body-sm text-body-sm text-on-surface-variant truncate">
                              {member.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Role for ${member.displayName}`}
                          value={member.role}
                          onChange={(e) =>
                            void updateUserRole(member.uid, e.target.value as UserRole)
                          }
                          className="rounded-lg bg-surface-container-high/80 border border-outline-variant/40 text-body-sm font-body-sm text-on-surface px-3 py-1.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                        >
                          <option value="Admin">Admin</option>
                          <option value="Songwriter">Songwriter</option>
                          <option value="Collaborator">Collaborator</option>
                          <option value="Viewer">Viewer</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm ${
                            isActive
                              ? 'bg-status-completed/15 text-status-completed'
                              : 'bg-status-draft/15 text-status-draft'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {isActive ? 'check_circle' : 'block'}
                          </span>
                          <span>{member.status}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          aria-label={`Toggle status for ${member.displayName}`}
                          onClick={() =>
                            void toggleUserStatus(member.uid, isActive ? 'Disabled' : 'Active')
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary ${
                            isActive ? 'bg-primary-container' : 'bg-surface-container-highest'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-surface-container-lowest shadow transition duration-200 ${
                              isActive ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Demo Data Seeder */}
      <section className="glass-panel rounded-xl p-6 shadow-lg space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="material-symbols-outlined text-primary text-[22px]">database</span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                Demo Data Seeder
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-surface-container-high text-primary font-label-sm text-label-sm border border-primary/25 font-mono">
                isDemo: true
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Populate the studio with <strong className="text-on-surface">5 demo personas</strong>{' '}
              (Aisyah Rahman, Daniel Lim, Priya Nair, Farid Ismail, Mei Ling Tan) and{' '}
              <strong className="text-on-surface">10 demo songs</strong> tagged with{' '}
              <code className="px-1.5 py-0.5 rounded bg-surface-container-low text-primary font-label-sm font-mono">
                isDemo: true
              </code>{' '}
              for safe testing and onboarding.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleLoad()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-on-primary-fixed font-label-lg text-label-lg hover:bg-primary transition-all duration-200 shadow-sm cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">cloud_download</span>
              <span>{busyAction === 'load' ? 'Loading...' : 'Load demo data'}</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleReset()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-transparent border border-error/60 text-error font-label-lg text-label-lg hover:bg-error-container/30 transition-all duration-200 cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">restart_alt</span>
              <span>{busyAction === 'reset' ? 'Resetting...' : 'Reset demo data'}</span>
            </button>
          </div>
        </div>

        {/* Helper Row: Map persona to real account */}
        <div className="pt-5 border-t border-outline-variant/30">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-xl bg-surface-container-low/60 border border-outline-variant/30">
            <div className="flex items-start sm:items-center gap-3">
              <span className="material-symbols-outlined text-tertiary text-[20px] mt-0.5 sm:mt-0">
                link
              </span>
              <div>
                <h3 className="font-label-lg text-label-lg text-on-surface">
                  Map persona to real account
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Reassign demo song ownership to an authenticated studio member.
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <select
                aria-label="Select demo persona"
                value={selectedPersonaId}
                onChange={(e) => setSelectedPersonaId(e.target.value)}
                className="rounded-lg bg-surface-container-high/80 border border-outline-variant/40 text-body-sm font-body-sm text-on-surface px-3 py-2 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
              >
                {PERSONA_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    Persona: {p.name}
                  </option>
                ))}
              </select>
              <input
                type="email"
                value={realAccountInput}
                onChange={(e) => setRealAccountInput(e.target.value)}
                placeholder="real.member@lirikku.studio"
                className="rounded-lg bg-surface-container-high/80 border border-outline-variant/40 text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant/60 px-3 py-2 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => void handleMap()}
                className="px-4 py-2 rounded-lg bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-label-md border border-outline-variant/40 transition-all duration-200 whitespace-nowrap cursor-pointer"
              >
                Map Account
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
