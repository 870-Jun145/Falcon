import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Database,
  ImagePlus,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { ONBOARDING_CHECKLIST } from '../data/defaultContent';
import {
  changeAdminPasscode,
  claimAdminPasscode,
  fetchPasscodeStatus,
  verifyAdminPasscode,
  type PasscodeStatus,
} from '../lib/adminPasscode';
import {
  formatReadableError,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import {
  deleteDocument,
  loadAdminDashboardData,
  saveAdminUser,
  saveAnnouncement,
  saveEvent,
  saveLeadershipMember,
  saveOnboardingChecklist,
  saveOpportunity,
  savePartner,
  saveProgramme,
  saveProject,
  saveSiteConfig,
  seedInitialContent,
  updateEnquiryStatus,
  updateItemImageUrl,
  updateMembershipStatus,
  type AdminDashboardData,
} from '../lib/firestoreService';
import type {
  Announcement,
  EnquiryStatus,
  EventItem,
  LeadershipMember,
  LifecycleStatus,
  MembershipStatus,
  Opportunity,
  OpportunityCategory,
  Partner,
  PartnerTier,
  Programme,
  ProgrammeCategory,
  ProjectItem,
  SiteConfig,
} from '../types';

type AdminTab =
  | 'overview'
  | 'memberships'
  | 'programmes'
  | 'opportunities'
  | 'events'
  | 'projects'
  | 'leadership'
  | 'partners'
  | 'announcements'
  | 'enquiries'
  | 'settings'
  | 'admins'
  | 'onboarding';

interface AdminDashboardProps {
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  onExit: () => void;
  onPublicDataChanged: () => void;
}

export function AdminDashboard({
  user,
  isAdmin,
  authReady,
  onExit,
  onPublicDataChanged,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  // Server-side passcode unlock state (strictly kept in React memory)
  const [passcodeStatus, setPasscodeStatus] = useState<PasscodeStatus | null>(null);
  const [unlockToken, setUnlockToken] = useState<string | null>(null);
  const [passcodeChecking, setPasscodeChecking] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeConfirm, setPasscodeConfirm] = useState('');
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [currentPassInput, setCurrentPassInput] = useState('');
  const [newPassInput, setNewPassInput] = useState('');
  const [imageDrafts, setImageDrafts] = useState<Record<string, string>>({});
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [editingProgId, setEditingProgId] = useState<string | null>(null);
  const [editingOppId, setEditingOppId] = useState<string | null>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [editingLeaderId, setEditingLeaderId] = useState<string | null>(null);
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);

  // Forms state
  const [configDraft, setConfigDraft] = useState<SiteConfig | null>(null);
  const [newPartner, setNewPartner] = useState<Partial<Partner>>({
    tier: 'Strategic Partner',
    sortOrder: 10,
    published: true,
  });
  const [newProg, setNewProg] = useState<Partial<Programme>>({
    category: 'Skills',
    status: 'Ongoing',
    published: true,
    featured: false,
    sortOrder: 10,
  });
  const [newOpp, setNewOpp] = useState<Partial<Opportunity>>({
    category: 'Job',
    status: 'Open',
    published: true,
  });
  const [newEvent, setNewEvent] = useState<Partial<EventItem>>({
    category: 'Leadership Forum',
    isUpcoming: true,
    registrationRequired: true,
    published: true,
  });
  const [newProj, setNewProj] = useState<Partial<ProjectItem>>({
    category: 'Community Outreach',
    status: 'Ongoing',
    mediaType: 'photo',
    published: true,
  });
  const [newAnn, setNewAnn] = useState<Partial<Announcement>>({
    category: 'Organization',
    dateLabel: 'December 2026',
    published: true,
  });
  const [newLeader, setNewLeader] = useState<Partial<LeadershipMember>>({
    department: 'Executive Committee',
    sortOrder: 5,
    published: true,
  });
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'Super Admin' | 'Content Editor'>('Content Editor');

  const [clIds, setClIds] = useState<string[]>([]);
  const [clNotes, setClNotes] = useState('');

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await loadAdminDashboardData();
      setData(result);
      setConfigDraft(result.siteConfig);
      setClIds(result.checklistIds);
      setClNotes(result.checklistNotes);
    } catch (err) {
      setError(formatReadableError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setUnlockToken(null);
      setPasscodeStatus(null);
      return;
    }
    let cancelled = false;
    setPasscodeChecking(true);
    setPasscodeError(null);
    fetchPasscodeStatus(user)
      .then((status) => {
        if (!cancelled) setPasscodeStatus(status);
      })
      .catch((err) => {
        if (!cancelled) setPasscodeError(formatReadableError(err));
      })
      .finally(() => {
        if (!cancelled) setPasscodeChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (authReady && user && isAdmin && unlockToken) {
      refresh();
    }
  }, [authReady, user, isAdmin, unlockToken]);

  const showToast = (msg: string) => {
    setNotice(msg);
    setError(null);
    window.setTimeout(() => setNotice(null), 4000);
  };

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-paper-50 px-6">
        <p className="text-sm text-ink-500">Checking authentication…</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-paper-50 px-6 py-16">
        <div className="max-w-md w-full bg-white border border-paper-200 p-8 sm:p-10 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wider text-civic-800">
              Restricted Access
            </p>
            <h1 className="font-serif text-3xl font-medium text-ink-900">
              Administration Portal
            </h1>
            <p className="text-sm text-ink-500 leading-relaxed">
              Sign in with an authorized Google account to manage programmes, opportunities, events, membership applications, enquiries, and site settings.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="bg-ochre-100/60 p-4 text-sm text-ochre-700 space-y-2">
              <p>
                Signed in as <span className="font-medium">{user.email}</span>, which is not currently listed as an administrator.
              </p>
              <button
                type="button"
                onClick={() => signOutUser()}
                className="underline underline-offset-4 text-xs font-medium cursor-pointer"
              >
                Sign out and switch account
              </button>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {!user && (
              <button
                type="button"
                onClick={async () => {
                  setError(null);
                  try {
                    await signInWithGoogle();
                  } catch (err) {
                    setError(formatReadableError(err));
                  }
                }}
                className="w-full py-3 px-4 text-sm font-medium bg-civic-800 text-white hover:bg-civic-900 transition-colors cursor-pointer"
              >
                Sign in with Google
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="w-full py-2.5 px-4 text-sm font-medium border border-paper-300 text-ink-700 hover:border-ink-900 transition-colors cursor-pointer"
            >
              Return to Public Website
            </button>
          </div>

          {error && <p className="text-xs text-ochre-700">{error}</p>}
        </div>
      </div>
    );
  }

  // Secondary server-verified Admin Passcode gate (in addition to Google Admin Sign-In)
  if (!unlockToken) {
    const needsClaim = Boolean(passcodeStatus?.needsClaim);

    const handleClaim = async (e: FormEvent) => {
      e.preventDefault();
      setPasscodeError(null);
      if (passcodeInput.trim().length < 6) {
        setPasscodeError('Passcode must be at least 6 characters.');
        return;
      }
      if (passcodeInput.trim() !== passcodeConfirm.trim()) {
        setPasscodeError('Passcodes do not match.');
        return;
      }
      setBusy(true);
      try {
        const token = await claimAdminPasscode(user, passcodeInput.trim());
        setUnlockToken(token);
        setPasscodeStatus({ envConfigured: false, needsClaim: false });
        setPasscodeInput('');
        setPasscodeConfirm('');
      } catch (err) {
        setPasscodeError(formatReadableError(err));
      } finally {
        setBusy(false);
      }
    };

    const handleUnlock = async (e: FormEvent) => {
      e.preventDefault();
      setPasscodeError(null);
      setBusy(true);
      try {
        const token = await verifyAdminPasscode(user, passcodeInput.trim());
        setUnlockToken(token);
        setPasscodeInput('');
      } catch (err) {
        setPasscodeError(formatReadableError(err));
      } finally {
        setBusy(false);
      }
    };

    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-paper-50 px-6 py-16">
        <div className="max-w-md w-full bg-white border border-paper-200 rounded-lg p-8 sm:p-10 space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-civic-50 text-civic-800">
              <KeyRound className="w-5 h-5" />
            </span>
            <p className="text-xs font-bold tracking-wider text-civic-800">
              Step 2 of 2 · Passcode Lock
            </p>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              {passcodeChecking
                ? 'Checking security status…'
                : needsClaim
                  ? 'Set Admin Passcode'
                  : 'Enter Admin Passcode'}
            </h1>
            <p className="text-sm text-ink-500 leading-relaxed">
              {passcodeChecking
                ? 'Verifying administrator session.'
                : needsClaim
                  ? 'No admin passcode is configured yet. Create your passcode now to lock the dashboard (or configure ADMIN_PASSCODE in Settings → Secrets for persistent deployment).'
                  : `Signed in as ${user.email}. Enter your admin passcode to unlock the dashboard.`}
            </p>
          </div>

          {!passcodeChecking && passcodeStatus && (
            needsClaim ? (
              <form onSubmit={handleClaim} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    New Admin Passcode (min. 6 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    maxLength={128}
                    autoComplete="new-password"
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Enter new passcode"
                    className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Confirm Passcode
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    maxLength={128}
                    autoComplete="new-password"
                    value={passcodeConfirm}
                    onChange={(e) => setPasscodeConfirm(e.target.value)}
                    placeholder="Re-enter passcode"
                    className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                  />
                </div>
                {passcodeError && (
                  <p className="text-xs text-ochre-700 bg-ochre-100/70 px-3 py-2 rounded-md">
                    {passcodeError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 rounded-md text-sm font-bold bg-civic-800 text-white hover:bg-civic-900 disabled:opacity-60 cursor-pointer"
                >
                  {busy ? 'Saving…' : 'Set Passcode & Open Dashboard'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleUnlock} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Admin Passcode
                  </label>
                  <input
                    type="password"
                    required
                    maxLength={128}
                    autoComplete="current-password"
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Enter passcode"
                    className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                  />
                </div>
                {passcodeError && (
                  <p className="text-xs text-ochre-700 bg-ochre-100/70 px-3 py-2 rounded-md">
                    {passcodeError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 rounded-md text-sm font-bold bg-civic-800 text-white hover:bg-civic-900 disabled:opacity-60 cursor-pointer"
                >
                  {busy ? 'Verifying…' : 'Unlock Dashboard'}
                </button>
              </form>
            )
          )}

          {!passcodeChecking && !passcodeStatus && passcodeError && (
            <p className="text-xs text-ochre-700 bg-ochre-100/70 px-3 py-2 rounded-md">
              {passcodeError}
            </p>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-paper-100 text-xs">
            <button
              type="button"
              onClick={() => signOutUser()}
              className="text-ink-500 hover:text-navy-900 underline underline-offset-4 cursor-pointer"
            >
              Sign out
            </button>
            <button
              type="button"
              onClick={onExit}
              className="text-ink-500 hover:text-navy-900 underline underline-offset-4 cursor-pointer"
            >
              Return to Public Site
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'memberships', label: `Memberships (${data?.memberships.length ?? 0})` },
    { id: 'programmes', label: `Programmes (${data?.programmes.length ?? 0})` },
    { id: 'opportunities', label: `Opportunities (${data?.opportunities.length ?? 0})` },
    { id: 'events', label: `Events (${data?.events.length ?? 0})` },
    { id: 'projects', label: `Gallery & Media (${data?.projects.length ?? 0})` },
    { id: 'leadership', label: `Leadership (${data?.leadership.length ?? 0})` },
    { id: 'partners', label: `Partners (${data?.partners.length ?? 0})` },
    { id: 'announcements', label: `News (${data?.announcements.length ?? 0})` },
    { id: 'enquiries', label: `Enquiries (${data?.enquiries.length ?? 0})` },
    { id: 'settings', label: 'About & Settings' },
    { id: 'admins', label: 'Admins' },
    { id: 'onboarding', label: `Checklist (${clIds.length}/33)` },
  ];

  const handleQuickImageSave = async (
    collectionName: 'events' | 'projects' | 'leadership' | 'programmes',
    id: string,
    currentUrl: string,
  ) => {
    const draftKey = `${collectionName}:${id}`;
    const nextUrl = (draftKey in imageDrafts ? imageDrafts[draftKey] : currentUrl).trim();
    if (nextUrl && !/^https?:\/\//i.test(nextUrl)) {
      setError('Please enter a valid http:// or https:// image URL.');
      return;
    }
    setBusy(true);
    try {
      await updateItemImageUrl(collectionName, id, nextUrl);
      await refresh();
      onPublicDataChanged();
      showToast(nextUrl ? 'Image URL updated and published.' : 'Image cleared back to placeholder space.');
    } catch (err) {
      setError(formatReadableError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSeed = async () => {
    setBusy(true);
    try {
      await seedInitialContent();
      await refresh();
      onPublicDataChanged();
      showToast('Initial Falcon Pacific county content published to Firestore.');
    } catch (err) {
      setError(formatReadableError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleChecklist = (id: string) => {
    setClIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleCopyChecklist = async () => {
    const grouped = new Map<string, string[]>();
    for (const item of ONBOARDING_CHECKLIST) {
      const prefix = clIds.includes(item.id) ? '[x]' : '[ ]';
      const arr = grouped.get(item.section) ?? [];
      arr.push(`${prefix} ${item.label}`);
      grouped.set(item.section, arr);
    }
    const text = [
      `FALCON PACIFIC MIGORI COUNTY YOUTH MOVEMENT — CLIENT ONBOARDING CHECKLIST (${clIds.length}/33)`,
      '',
      ...Array.from(grouped.entries()).flatMap(([section, items]) => [
        section,
        ...items,
        '',
      ]),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedChecklist(true);
      window.setTimeout(() => setCopiedChecklist(false), 2500);
    } catch {
      setError('Could not copy automatically. Select the checklist items manually.');
    }
  };

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (!configDraft) return;
    setBusy(true);
    try {
      await saveSiteConfig(configDraft);
      onPublicDataChanged();
      showToast('Site settings saved and published.');
    } catch (err) {
      setError(formatReadableError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper-50 flex flex-col">
      {/* Admin Top Bar */}
      <header className="bg-ink-900 text-white border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-paper-200 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Public Site
            </button>
            <span className="text-white/25 hidden sm:inline">|</span>
            <p className="font-serif text-base font-medium truncate hidden sm:block">
              Falcon Pacific Admin
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="text-xs text-paper-200/80 hidden md:inline">{user.email}</span>
            <button
              type="button"
              onClick={() => signOutUser()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-paper-200 hover:text-white whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 xl:col-span-2">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`text-left px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-civic-800 text-white'
                      : 'text-ink-700 hover:bg-paper-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 xl:col-span-10 space-y-6">
          {notice && (
            <div className="bg-civic-50 border border-civic-700/30 px-4 py-3 text-sm text-civic-900 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}
          {error && (
            <div className="bg-ochre-100/70 px-4 py-3 text-sm text-ochre-700">
              {error}
            </div>
          )}

          {loading && !data ? (
            <p className="text-sm text-ink-500 py-12">Loading administration workspace…</p>
          ) : tab === 'overview' && data ? (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-paper-200">
                <div>
                  <h1 className="font-serif text-3xl font-medium text-ink-900">Dashboard Overview</h1>
                  <p className="text-sm text-ink-500 mt-1">
                    Manage live organizational records, applications, and onboarding progress.
                  </p>
                </div>
                {data.programmes.length === 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSeed}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-civic-800 text-white hover:bg-civic-900 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Database className="w-4 h-4" />
                    {busy ? 'Publishing…' : 'Publish Initial County Content'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: 'Membership Applications', value: data.memberships.length, sub: `${data.memberships.filter((m) => m.status === 'Pending').length} pending` },
                  { label: 'Open Opportunities', value: data.opportunities.filter((o) => o.published && o.status === 'Open').length, sub: `${data.opportunities.filter((o) => !o.published).length} awaiting review` },
                  { label: 'Event Registrations', value: data.eventRegistrations.length, sub: `${data.events.filter((e) => e.isUpcoming).length} upcoming events` },
                  { label: 'Onboarding Checklist', value: `${clIds.length}/33`, sub: `${Math.round((clIds.length / 33) * 100)}% collected` },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white border border-paper-200 p-5 space-y-1">
                    <p className="text-xs text-ink-500">{stat.label}</p>
                    <p className="font-serif text-3xl font-medium text-ink-900 tabular-nums">{stat.value}</p>
                    <p className="text-xs text-ink-400">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-paper-200 p-6 space-y-3">
                <h2 className="font-serif text-xl font-medium text-ink-900">Quick Administration Notes</h2>
                <p className="text-sm text-ink-500 leading-relaxed max-w-3xl">
                  Use the <strong>Site Settings</strong> tab to replace placeholder statistics (such as the 263+ WhatsApp group figure) with verified leadership records, official phone numbers, and WhatsApp integration links. Use the <strong>Checklist</strong> tab during onboarding meetings with Falcon Pacific leadership to track all 33 required items.
                </p>
              </div>
            </div>
          ) : tab === 'memberships' && data ? (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-medium text-ink-900">Membership Applications</h1>
              <div className="bg-white border border-paper-200 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-paper-200 bg-paper-50 text-xs text-ink-500">
                    <tr>
                      <th className="py-3 px-4 font-medium">Applicant</th>
                      <th className="py-3 px-4 font-medium">Sub-County</th>
                      <th className="py-3 px-4 font-medium">Category</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-4 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-100">
                    {data.memberships.map((m) => (
                      <tr key={m.id}>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-ink-900">{m.fullName}</p>
                          <p className="text-xs text-ink-500">{m.email} · {m.phone}</p>
                          <p className="text-xs text-ink-400 mt-1 max-w-xs line-clamp-2">{m.motivation}</p>
                          <div className="mt-2 flex items-center gap-1.5 max-w-xs">
                            <input
                              placeholder="Admin note..."
                              value={m.id in noteDrafts ? noteDrafts[m.id] : (m.adminNote ?? '')}
                              onChange={(e) => setNoteDrafts({ ...noteDrafts, [m.id]: e.target.value })}
                              className="flex-1 px-2 py-1 text-xs bg-paper-50 border border-paper-200"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const note = (m.id in noteDrafts ? noteDrafts[m.id] : (m.adminNote ?? '')).trim();
                                  await updateMembershipStatus(m.id, m.status, note);
                                  await refresh();
                                  showToast('Admin note saved.');
                                } catch (err) {
                                  setError(formatReadableError(err));
                                }
                              }}
                              className="px-2 py-1 text-[11px] font-medium bg-navy-900 text-white rounded cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-ink-700">{m.subCounty}</td>
                        <td className="py-3.5 px-4 text-xs text-ink-700">{m.category}</td>
                        <td className="py-3.5 px-4">
                          <select
                            value={m.status}
                            onChange={async (e) => {
                              try {
                                const note = (m.id in noteDrafts ? noteDrafts[m.id] : (m.adminNote ?? '')).trim();
                                await updateMembershipStatus(m.id, e.target.value as MembershipStatus, note);
                                await refresh();
                                showToast(`Updated ${m.fullName} to ${e.target.value}.`);
                              } catch (err) {
                                setError(formatReadableError(err));
                              }
                            }}
                            className="px-2 py-1 text-xs border border-paper-200 bg-paper-50"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Approved">Approved</option>
                            <option value="Declined">Declined</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            aria-label="Delete application"
                            onClick={async () => {
                              try {
                                await deleteDocument('membershipApplications', m.id);
                                await refresh();
                                showToast('Application removed.');
                              } catch (err) {
                                setError(formatReadableError(err));
                              }
                            }}
                            className="text-ink-400 hover:text-ochre-700 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {data.memberships.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-sm text-ink-400">
                          No membership applications submitted yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : tab === 'programmes' && data ? (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-medium text-ink-900">Manage Programmes</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    await saveProgramme({
                      id: editingProgId ?? undefined,
                      title: newProg.title || '',
                      category: (newProg.category || 'Skills') as ProgrammeCategory,
                      summary: newProg.summary || '',
                      description: newProg.description || newProg.summary || '',
                      objectives: newProg.objectives || '',
                      targetBeneficiaries: newProg.targetBeneficiaries || '',
                      location: newProg.location || 'Migori County',
                      impact: newProg.impact || '',
                      status: (newProg.status || 'Ongoing') as LifecycleStatus,
                      imageUrl: newProg.imageUrl || '',
                      published: Boolean(newProg.published ?? true),
                      featured: Boolean(newProg.featured ?? false),
                      sortOrder: Number(newProg.sortOrder ?? 10),
                    });
                    setEditingProgId(null);
                    setNewProg({ category: 'Skills', status: 'Ongoing', published: true, featured: false, sortOrder: 10 });
                    await refresh();
                    onPublicDataChanged();
                    showToast(editingProgId ? 'Programme updated.' : 'Programme added.');
                  } catch (err) {
                    setError(formatReadableError(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-paper-200 p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <input required placeholder="Programme Title *" value={newProg.title ?? ''} onChange={(e) => setNewProg({ ...newProg, title: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <select value={newProg.category} onChange={(e) => setNewProg({ ...newProg, category: e.target.value as ProgrammeCategory })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200">
                  {(['Empowerment', 'Skills', 'Enterprise', 'Education', 'Talent', 'Community', 'Leadership'] as ProgrammeCategory[]).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={newProg.status} onChange={(e) => setNewProg({ ...newProg, status: e.target.value as LifecycleStatus })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200">
                  <option value="Ongoing">Ongoing</option>
                  <option value="Planned">Planned</option>
                  <option value="Completed">Completed</option>
                </select>
                <input required minLength={10} placeholder="Short Summary *" value={newProg.summary ?? ''} onChange={(e) => setNewProg({ ...newProg, summary: e.target.value })} className="md:col-span-2 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Location" value={newProg.location ?? ''} onChange={(e) => setNewProg({ ...newProg, location: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <textarea rows={2} placeholder="Full Description" value={newProg.description ?? ''} onChange={(e) => setNewProg({ ...newProg, description: e.target.value })} className="md:col-span-3 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Objectives" value={newProg.objectives ?? ''} onChange={(e) => setNewProg({ ...newProg, objectives: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Target Beneficiaries" value={newProg.targetBeneficiaries ?? ''} onChange={(e) => setNewProg({ ...newProg, targetBeneficiaries: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Impact Summary" value={newProg.impact ?? ''} onChange={(e) => setNewProg({ ...newProg, impact: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Photo URL (https://..., optional)" value={newProg.imageUrl ?? ''} onChange={(e) => setNewProg({ ...newProg, imageUrl: e.target.value })} className="md:col-span-2 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input type="number" placeholder="Sort Order" value={newProg.sortOrder ?? 10} onChange={(e) => setNewProg({ ...newProg, sortOrder: Number(e.target.value) })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-5">
                    <label className="inline-flex items-center gap-2 text-xs text-ink-700">
                      <input type="checkbox" checked={Boolean(newProg.featured)} onChange={(e) => setNewProg({ ...newProg, featured: e.target.checked })} />
                      Highlight as featured programme
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs text-ink-700">
                      <input type="checkbox" checked={Boolean(newProg.published ?? true)} onChange={(e) => setNewProg({ ...newProg, published: e.target.checked })} />
                      Published
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingProgId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProgId(null);
                          setNewProg({ category: 'Skills', status: 'Ongoing', published: true, featured: false, sortOrder: 10 });
                        }}
                        className="px-3 py-2 text-xs font-medium border border-paper-300 text-ink-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-civic-800 text-white cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> {editingProgId ? 'Save Programme Changes' : 'Add Programme'}
                    </button>
                  </div>
                </div>
              </form>

              <div className="bg-white border border-paper-200 divide-y divide-paper-100">
                {data.programmes.map((p) => {
                  const key = `programmes:${p.id}`;
                  return (
                    <div key={p.id} className="p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-medium text-ink-900">{p.title}</p>
                          <p className="text-xs text-ink-500">{p.category} · {p.status} · {p.published ? 'Published' : 'Draft'}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProgId(p.id);
                              setNewProg({ ...p });
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-paper-300 text-navy-900 hover:border-navy-900 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await deleteDocument('programmes', p.id);
                                await refresh();
                                onPublicDataChanged();
                                showToast('Programme deleted.');
                              } catch (err) {
                                setError(formatReadableError(err));
                              }
                            }}
                            className="text-ink-400 hover:text-ochre-700 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                        <ImagePlus className="w-4 h-4 text-ink-400 shrink-0" />
                        <input
                          placeholder="Paste real photo URL (https://...)"
                          value={key in imageDrafts ? imageDrafts[key] : (p.imageUrl ?? '')}
                          onChange={(e) => setImageDrafts({ ...imageDrafts, [key]: e.target.value })}
                          className="flex-1 min-w-[200px] px-2.5 py-1.5 text-xs bg-paper-50 border border-paper-200 rounded"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleQuickImageSave('programmes', p.id, p.imageUrl ?? '')}
                          className="px-3 py-1.5 text-xs font-medium bg-navy-900 text-white rounded hover:bg-navy-800 whitespace-nowrap cursor-pointer"
                        >
                          Save Photo
                        </button>
                      </div>
                    </div>
                  );
                })}
                {data.programmes.length === 0 && <p className="p-8 text-center text-sm text-ink-400">No programmes stored in Firestore yet.</p>}
              </div>
            </div>
          ) : tab === 'opportunities' && data ? (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-medium text-ink-900">Manage Opportunities</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    await saveOpportunity({
                      id: editingOppId ?? undefined,
                      title: newOpp.title || '',
                      organization: newOpp.organization || 'Falcon Pacific',
                      category: (newOpp.category || 'Job') as OpportunityCategory,
                      location: newOpp.location || 'Migori County',
                      deadline: newOpp.deadline || 'Open',
                      description: newOpp.description || '',
                      requirements: newOpp.requirements || '',
                      applicationUrl: newOpp.applicationUrl || '',
                      contactNote: newOpp.contactNote || '',
                      status: (newOpp.status || 'Open') as 'Open' | 'Closed',
                      published: Boolean(newOpp.published ?? true),
                    });
                    setEditingOppId(null);
                    setNewOpp({ category: 'Job', status: 'Open', published: true });
                    await refresh();
                    onPublicDataChanged();
                    showToast(editingOppId ? 'Opportunity updated.' : 'Opportunity published.');
                  } catch (err) {
                    setError(formatReadableError(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-paper-200 p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <input required placeholder="Title *" value={newOpp.title ?? ''} onChange={(e) => setNewOpp({ ...newOpp, title: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Organization *" value={newOpp.organization ?? ''} onChange={(e) => setNewOpp({ ...newOpp, organization: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <select value={newOpp.category} onChange={(e) => setNewOpp({ ...newOpp, category: e.target.value as OpportunityCategory })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200">
                  {(['Job', 'Scholarship', 'Internship', 'Training', 'Grant', 'Volunteer', 'Competition'] as OpportunityCategory[]).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input required placeholder="Location *" value={newOpp.location ?? ''} onChange={(e) => setNewOpp({ ...newOpp, location: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Deadline *" value={newOpp.deadline ?? ''} onChange={(e) => setNewOpp({ ...newOpp, deadline: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <select value={newOpp.status ?? 'Open'} onChange={(e) => setNewOpp({ ...newOpp, status: e.target.value as 'Open' | 'Closed' })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200">
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </select>
                <input placeholder="External Link (optional)" value={newOpp.applicationUrl ?? ''} onChange={(e) => setNewOpp({ ...newOpp, applicationUrl: e.target.value })} className="md:col-span-2 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Contact Note (optional)" value={newOpp.contactNote ?? ''} onChange={(e) => setNewOpp({ ...newOpp, contactNote: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <textarea placeholder="Eligibility / Requirements" rows={2} value={newOpp.requirements ?? ''} onChange={(e) => setNewOpp({ ...newOpp, requirements: e.target.value })} className="md:col-span-3 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <textarea required minLength={10} placeholder="Description *" rows={2} value={newOpp.description ?? ''} onChange={(e) => setNewOpp({ ...newOpp, description: e.target.value })} className="md:col-span-3 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2 text-xs text-ink-700">
                    <input type="checkbox" checked={Boolean(newOpp.published ?? true)} onChange={(e) => setNewOpp({ ...newOpp, published: e.target.checked })} />
                    Published publicly
                  </label>
                  <div className="flex items-center gap-2">
                    {editingOppId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingOppId(null);
                          setNewOpp({ category: 'Job', status: 'Open', published: true });
                        }}
                        className="px-3 py-2 text-xs font-medium border border-paper-300 text-ink-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-civic-800 text-white cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> {editingOppId ? 'Save Opportunity Changes' : 'Publish Opportunity'}
                    </button>
                  </div>
                </div>
              </form>

              <div className="bg-white border border-paper-200 divide-y divide-paper-100">
                {data.opportunities.map((o) => (
                  <div key={o.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-ink-900">{o.title}</p>
                      <p className="text-xs text-ink-500">
                        {o.category} · {o.organization} · {o.status} ·{' '}
                        <span className={o.published ? 'text-civic-800' : 'text-ochre-700 font-medium'}>
                          {o.published ? 'Published' : 'Pending Approval'}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {!o.published && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await saveOpportunity({ ...o, published: true });
                              await refresh();
                              onPublicDataChanged();
                              showToast('Opportunity approved and published.');
                            } catch (err) {
                              setError(formatReadableError(err));
                            }
                          }}
                          className="px-3 py-1 text-xs font-medium bg-civic-800 text-white cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingOppId(o.id);
                          setNewOpp({ ...o });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-paper-300 text-navy-900 hover:border-navy-900 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteDocument('opportunities', o.id);
                            await refresh();
                            onPublicDataChanged();
                            showToast('Opportunity deleted.');
                          } catch (err) {
                            setError(formatReadableError(err));
                          }
                        }}
                        className="text-ink-400 hover:text-ochre-700 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {data.opportunities.length === 0 && <p className="p-8 text-center text-sm text-ink-400">No opportunities stored yet.</p>}
              </div>
            </div>
          ) : tab === 'events' && data ? (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-medium text-ink-900">Manage Events</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    await saveEvent({
                      id: editingEventId ?? undefined,
                      title: newEvent.title || '',
                      category: newEvent.category || 'Forum',
                      dateLabel: newEvent.dateLabel || 'TBC',
                      isoDate: newEvent.isoDate || '',
                      timeLabel: newEvent.timeLabel || '',
                      venue: newEvent.venue || 'Migori Town',
                      summary: newEvent.summary || '',
                      description: newEvent.description || newEvent.summary || '',
                      isUpcoming: Boolean(newEvent.isUpcoming ?? true),
                      registrationRequired: Boolean(newEvent.registrationRequired ?? true),
                      reportSummary: newEvent.reportSummary || '',
                      imageUrl: newEvent.imageUrl || '',
                      published: Boolean(newEvent.published ?? true),
                    });
                    setEditingEventId(null);
                    setNewEvent({ category: 'Leadership Forum', isUpcoming: true, registrationRequired: true, published: true });
                    await refresh();
                    onPublicDataChanged();
                    showToast(editingEventId ? 'Event updated.' : 'Event saved.');
                  } catch (err) {
                    setError(formatReadableError(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-paper-200 p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <input required placeholder="Event Title *" value={newEvent.title ?? ''} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Category (e.g. Forum, Training) *" value={newEvent.category ?? ''} onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Date Label (e.g. 24 Jan 2027) *" value={newEvent.dateLabel ?? ''} onChange={(e) => setNewEvent({ ...newEvent, dateLabel: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Venue *" value={newEvent.venue ?? ''} onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Time (e.g. 9:00 AM - 2:00 PM)" value={newEvent.timeLabel ?? ''} onChange={(e) => setNewEvent({ ...newEvent, timeLabel: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="ISO Date (YYYY-MM-DD, optional)" value={newEvent.isoDate ?? ''} onChange={(e) => setNewEvent({ ...newEvent, isoDate: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input required minLength={10} placeholder="Short Summary *" value={newEvent.summary ?? ''} onChange={(e) => setNewEvent({ ...newEvent, summary: e.target.value })} className="md:col-span-3 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <textarea rows={2} placeholder="Full Event Description" value={newEvent.description ?? ''} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })} className="md:col-span-3 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <textarea rows={2} placeholder="Post-Event Report Summary (for past events)" value={newEvent.reportSummary ?? ''} onChange={(e) => setNewEvent({ ...newEvent, reportSummary: e.target.value })} className="md:col-span-3 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Event Photo URL (https://..., optional)" value={newEvent.imageUrl ?? ''} onChange={(e) => setNewEvent({ ...newEvent, imageUrl: e.target.value })} className="md:col-span-3 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <div className="md:col-span-3 flex flex-wrap justify-between gap-4 items-center">
                  <div className="flex flex-wrap gap-5">
                    <label className="inline-flex items-center gap-2 text-xs text-ink-700">
                      <input type="checkbox" checked={Boolean(newEvent.isUpcoming)} onChange={(e) => setNewEvent({ ...newEvent, isUpcoming: e.target.checked })} />
                      Upcoming event
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs text-ink-700">
                      <input type="checkbox" checked={Boolean(newEvent.registrationRequired ?? true)} onChange={(e) => setNewEvent({ ...newEvent, registrationRequired: e.target.checked })} />
                      RSVP required
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs text-ink-700">
                      <input type="checkbox" checked={Boolean(newEvent.published ?? true)} onChange={(e) => setNewEvent({ ...newEvent, published: e.target.checked })} />
                      Published
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingEventId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEventId(null);
                          setNewEvent({ category: 'Leadership Forum', isUpcoming: true, registrationRequired: true, published: true });
                        }}
                        className="px-3 py-2 text-xs font-medium border border-paper-300 text-ink-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-civic-800 text-white cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> {editingEventId ? 'Save Event Changes' : 'Add Event'}
                    </button>
                  </div>
                </div>
              </form>

              <div className="bg-white border border-paper-200 divide-y divide-paper-100">
                {data.events.map((ev) => {
                  const key = `events:${ev.id}`;
                  return (
                    <div key={ev.id} className="p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-medium text-ink-900">{ev.title}</p>
                          <p className="text-xs text-ink-500">
                            {ev.category} · {ev.dateLabel} · {ev.venue} · {ev.isUpcoming ? 'Upcoming' : 'Past Report'} · {ev.published ? 'Published' : 'Draft'} · {data.eventRegistrations.filter((r) => r.eventId === ev.id).length} RSVPs
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEventId(ev.id);
                              setNewEvent({ ...ev });
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-paper-300 text-navy-900 hover:border-navy-900 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await deleteDocument('events', ev.id);
                                await refresh();
                                onPublicDataChanged();
                                showToast('Event deleted.');
                              } catch (err) {
                                setError(formatReadableError(err));
                              }
                            }}
                            className="text-ink-400 hover:text-ochre-700 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                        <ImagePlus className="w-4 h-4 text-ink-400 shrink-0" />
                        <input
                          placeholder="Paste real event photo URL (https://...)"
                          value={key in imageDrafts ? imageDrafts[key] : (ev.imageUrl ?? '')}
                          onChange={(e) => setImageDrafts({ ...imageDrafts, [key]: e.target.value })}
                          className="flex-1 min-w-[200px] px-2.5 py-1.5 text-xs bg-paper-50 border border-paper-200 rounded"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleQuickImageSave('events', ev.id, ev.imageUrl ?? '')}
                          className="px-3 py-1.5 text-xs font-medium bg-navy-900 text-white rounded hover:bg-navy-800 whitespace-nowrap cursor-pointer"
                        >
                          Save Photo
                        </button>
                      </div>
                    </div>
                  );
                })}
                {data.events.length === 0 && <p className="p-8 text-center text-sm text-ink-400">No events stored yet.</p>}
              </div>
            </div>
          ) : tab === 'projects' && data ? (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl font-bold text-navy-900">Gallery &amp; Media Manager</h1>
                <p className="text-sm text-ink-500 mt-1">
                  Add photos or videos organized by event/album and year, or remove outdated items.
                </p>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    await saveProject({
                      id: editingProjId ?? undefined,
                      title: newProj.title || '',
                      category: newProj.category || 'Community Outreach',
                      summary: newProj.summary || '',
                      location: newProj.location || 'Migori County',
                      dateLabel: newProj.dateLabel || '2026',
                      status: (newProj.status || 'Completed') as LifecycleStatus,
                      impactSummary: newProj.impactSummary || '',
                      imageUrl: newProj.imageUrl || '',
                      mediaType: (newProj.mediaType || 'photo') as 'photo' | 'video',
                      videoUrl: newProj.videoUrl || '',
                      published: Boolean(newProj.published ?? true),
                    });
                    setEditingProjId(null);
                    setNewProj({ category: 'Community Outreach', status: 'Completed', mediaType: 'photo', published: true });
                    await refresh();
                    onPublicDataChanged();
                    showToast(editingProjId ? 'Gallery item updated.' : 'Gallery media item added.');
                  } catch (err) {
                    setError(formatReadableError(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-paper-200 rounded-lg p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <input required placeholder="Title / Caption *" value={newProj.title ?? ''} onChange={(e) => setNewProj({ ...newProj, title: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Album / Event Category *" value={newProj.category ?? ''} onChange={(e) => setNewProj({ ...newProj, category: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <select value={newProj.mediaType ?? 'photo'} onChange={(e) => setNewProj({ ...newProj, mediaType: e.target.value as 'photo' | 'video' })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200">
                  <option value="photo">Photo</option>
                  <option value="video">Video (YouTube / Vimeo / Link)</option>
                </select>
                <input required placeholder="Location *" value={newProj.location ?? ''} onChange={(e) => setNewProj({ ...newProj, location: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Date / Year (e.g. Oct 2026) *" value={newProj.dateLabel ?? ''} onChange={(e) => setNewProj({ ...newProj, dateLabel: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <select value={newProj.status ?? 'Completed'} onChange={(e) => setNewProj({ ...newProj, status: e.target.value as LifecycleStatus })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200">
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                  <option value="Planned">Planned</option>
                </select>
                <input placeholder="Image URL (for photos or video thumb)" value={newProj.imageUrl ?? ''} onChange={(e) => setNewProj({ ...newProj, imageUrl: e.target.value })} className="md:col-span-2 px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Impact Note (optional)" value={newProj.impactSummary ?? ''} onChange={(e) => setNewProj({ ...newProj, impactSummary: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                {newProj.mediaType === 'video' && (
                  <input required placeholder="Video URL (YouTube / Vimeo link) *" value={newProj.videoUrl ?? ''} onChange={(e) => setNewProj({ ...newProj, videoUrl: e.target.value })} className="md:col-span-3 px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                )}
                <textarea required minLength={10} placeholder="Caption / Description *" rows={2} value={newProj.summary ?? ''} onChange={(e) => setNewProj({ ...newProj, summary: e.target.value })} className="md:col-span-3 px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2 text-xs text-ink-700">
                    <input type="checkbox" checked={Boolean(newProj.published ?? true)} onChange={(e) => setNewProj({ ...newProj, published: e.target.checked })} />
                    Published in Gallery
                  </label>
                  <div className="flex items-center gap-2">
                    {editingProjId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProjId(null);
                          setNewProj({ category: 'Community Outreach', status: 'Completed', mediaType: 'photo', published: true });
                        }}
                        className="px-3 py-2 rounded-md text-xs font-medium border border-paper-300 text-ink-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md text-xs font-bold bg-civic-800 text-white hover:bg-civic-900 cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> {editingProjId ? 'Save Media Changes' : 'Add Media Item'}
                    </button>
                  </div>
                </div>
              </form>
              <div className="bg-white border border-paper-200 rounded-lg divide-y divide-paper-100">
                {data.projects.map((p) => {
                  const key = `projects:${p.id}`;
                  return (
                    <div key={p.id} className="p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-navy-900">{p.title}</p>
                          <p className="text-xs text-ink-500">
                            {p.mediaType === 'video' ? 'Video' : 'Photo'} · Album: {p.category} · {p.dateLabel} · {p.location} · {p.published ? 'Published' : 'Hidden'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProjId(p.id);
                              setNewProj({ ...p });
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-paper-300 text-navy-900 hover:border-navy-900 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${p.title}`}
                            onClick={async () => {
                              try {
                                await deleteDocument('projects', p.id);
                                await refresh();
                                onPublicDataChanged();
                                showToast('Media item deleted.');
                              } catch (err) {
                                setError(formatReadableError(err));
                              }
                            }}
                            className="text-ink-400 hover:text-ochre-700 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                        <ImagePlus className="w-4 h-4 text-ink-400 shrink-0" />
                        <input
                          placeholder="Paste real photo URL (https://...)"
                          value={key in imageDrafts ? imageDrafts[key] : (p.imageUrl ?? '')}
                          onChange={(e) => setImageDrafts({ ...imageDrafts, [key]: e.target.value })}
                          className="flex-1 min-w-[200px] px-2.5 py-1.5 text-xs bg-paper-50 border border-paper-200 rounded"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleQuickImageSave('projects', p.id, p.imageUrl ?? '')}
                          className="px-3 py-1.5 text-xs font-medium bg-navy-900 text-white rounded hover:bg-navy-800 whitespace-nowrap cursor-pointer"
                        >
                          Save Photo
                        </button>
                      </div>
                    </div>
                  );
                })}
                {data.projects.length === 0 && (
                  <p className="p-8 text-center text-sm text-ink-400">
                    No gallery media stored in Firestore yet.
                  </p>
                )}
              </div>
            </div>
          ) : tab === 'leadership' && data ? (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl font-bold text-navy-900">Leadership &amp; Portraits</h1>
                <p className="text-sm text-ink-500 mt-1">
                  Add official names, positions, biographies, and real portrait image URLs for the Leadership page.
                </p>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    await saveLeadershipMember({
                      id: editingLeaderId ?? undefined,
                      name: newLeader.name || '',
                      position: newLeader.position || '',
                      department: newLeader.department || 'Executive Committee',
                      bio: newLeader.bio || '',
                      imageUrl: newLeader.imageUrl || '',
                      publicContact: newLeader.publicContact || '',
                      sortOrder: Number(newLeader.sortOrder ?? 10),
                      published: Boolean(newLeader.published ?? true),
                    });
                    setEditingLeaderId(null);
                    setNewLeader({ department: 'Executive Committee', sortOrder: 10, published: true });
                    await refresh();
                    onPublicDataChanged();
                    showToast(editingLeaderId ? 'Leadership profile updated.' : 'Leadership member added.');
                  } catch (err) {
                    setError(formatReadableError(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-paper-200 rounded-lg p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <input required placeholder="Full Name *" value={newLeader.name ?? ''} onChange={(e) => setNewLeader({ ...newLeader, name: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Position / Title *" value={newLeader.position ?? ''} onChange={(e) => setNewLeader({ ...newLeader, position: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Department" value={newLeader.department ?? ''} onChange={(e) => setNewLeader({ ...newLeader, department: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Public Email / Contact" value={newLeader.publicContact ?? ''} onChange={(e) => setNewLeader({ ...newLeader, publicContact: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Portrait Photo URL (https://...)" value={newLeader.imageUrl ?? ''} onChange={(e) => setNewLeader({ ...newLeader, imageUrl: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <input type="number" placeholder="Display Order" value={newLeader.sortOrder ?? 10} onChange={(e) => setNewLeader({ ...newLeader, sortOrder: Number(e.target.value) })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <textarea placeholder="Short Biography" rows={2} value={newLeader.bio ?? ''} onChange={(e) => setNewLeader({ ...newLeader, bio: e.target.value })} className="md:col-span-3 px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2 text-xs text-ink-700">
                    <input type="checkbox" checked={Boolean(newLeader.published ?? true)} onChange={(e) => setNewLeader({ ...newLeader, published: e.target.checked })} />
                    Published on Leadership page
                  </label>
                  <div className="flex items-center gap-2">
                    {editingLeaderId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingLeaderId(null);
                          setNewLeader({ department: 'Executive Committee', sortOrder: 10, published: true });
                        }}
                        className="px-3 py-2 rounded-md text-xs font-medium border border-paper-300 text-ink-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md text-xs font-bold bg-civic-800 text-white hover:bg-civic-900 cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> {editingLeaderId ? 'Save Official Changes' : 'Add Official'}
                    </button>
                  </div>
                </div>
              </form>

              <div className="bg-white border border-paper-200 rounded-lg divide-y divide-paper-100">
                {data.leadership.map((member) => {
                  const key = `leadership:${member.id}`;
                  return (
                    <div key={member.id} className="p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-navy-900">{member.name}</p>
                          <p className="text-xs text-ink-500">
                            {member.position} · {member.department} · {member.published ? 'Published' : 'Hidden'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingLeaderId(member.id);
                              setNewLeader({ ...member });
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-paper-300 text-navy-900 hover:border-navy-900 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${member.name}`}
                            onClick={async () => {
                              try {
                                await deleteDocument('leadership', member.id);
                                await refresh();
                                onPublicDataChanged();
                                showToast('Official removed.');
                              } catch (err) {
                                setError(formatReadableError(err));
                              }
                            }}
                            className="text-ink-400 hover:text-ochre-700 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                        <ImagePlus className="w-4 h-4 text-ink-400 shrink-0" />
                        <input
                          placeholder="Paste real portrait URL (https://...)"
                          value={key in imageDrafts ? imageDrafts[key] : (member.imageUrl ?? '')}
                          onChange={(e) => setImageDrafts({ ...imageDrafts, [key]: e.target.value })}
                          className="flex-1 min-w-[200px] px-2.5 py-1.5 text-xs bg-paper-50 border border-paper-200 rounded"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleQuickImageSave('leadership', member.id, member.imageUrl ?? '')}
                          className="px-3 py-1.5 text-xs font-medium bg-navy-900 text-white rounded hover:bg-navy-800 whitespace-nowrap cursor-pointer"
                        >
                          Save Portrait
                        </button>
                      </div>
                    </div>
                  );
                })}
                {data.leadership.length === 0 && (
                  <p className="p-8 text-center text-sm text-ink-400">
                    No leadership profiles stored in Firestore yet.
                  </p>
                )}
              </div>
            </div>
          ) : tab === 'partners' && data ? (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl font-bold text-navy-900">Partners &amp; Sponsors</h1>
                <p className="text-sm text-ink-500 mt-1">
                  Add, edit, publish, or remove partners and sponsors shown on the Contact page.
                </p>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    await savePartner({
                      id: editingPartnerId ?? undefined,
                      name: newPartner.name || '',
                      tier: (newPartner.tier || 'Strategic Partner') as PartnerTier,
                      description: newPartner.description || '',
                      websiteUrl: newPartner.websiteUrl || '',
                      sortOrder: Number(newPartner.sortOrder ?? 10),
                      published: Boolean(newPartner.published ?? true),
                    });
                    setEditingPartnerId(null);
                    setNewPartner({ tier: 'Strategic Partner', sortOrder: 10, published: true });
                    await refresh();
                    onPublicDataChanged();
                    showToast(editingPartnerId ? 'Partner updated.' : 'Partner added.');
                  } catch (err) {
                    setError(formatReadableError(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-paper-200 rounded-lg p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <input required placeholder="Partner / Sponsor Name *" value={newPartner.name ?? ''} onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <select value={newPartner.tier ?? 'Strategic Partner'} onChange={(e) => setNewPartner({ ...newPartner, tier: e.target.value as PartnerTier })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200">
                  <option value="Strategic Partner">Strategic Partner</option>
                  <option value="Sponsor">Sponsor</option>
                  <option value="Supporting Organization">Supporting Organization</option>
                </select>
                <input type="number" placeholder="Sort Order" value={newPartner.sortOrder ?? 10} onChange={(e) => setNewPartner({ ...newPartner, sortOrder: Number(e.target.value) })} className="px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <input placeholder="Website URL (https://..., optional)" value={newPartner.websiteUrl ?? ''} onChange={(e) => setNewPartner({ ...newPartner, websiteUrl: e.target.value })} className="md:col-span-3 px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <textarea placeholder="Short Description" rows={2} value={newPartner.description ?? ''} onChange={(e) => setNewPartner({ ...newPartner, description: e.target.value })} className="md:col-span-3 px-3 py-2 rounded-md text-sm bg-paper-50 border border-paper-200" />
                <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2 text-xs text-ink-700">
                    <input type="checkbox" checked={Boolean(newPartner.published ?? true)} onChange={(e) => setNewPartner({ ...newPartner, published: e.target.checked })} />
                    Published publicly
                  </label>
                  <div className="flex items-center gap-2">
                    {editingPartnerId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPartnerId(null);
                          setNewPartner({ tier: 'Strategic Partner', sortOrder: 10, published: true });
                        }}
                        className="px-3 py-2 rounded-md text-xs font-medium border border-paper-300 text-ink-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md text-xs font-bold bg-civic-800 text-white hover:bg-civic-900 cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> {editingPartnerId ? 'Save Partner Changes' : 'Add Partner'}
                    </button>
                  </div>
                </div>
              </form>

              <div className="bg-white border border-paper-200 rounded-lg divide-y divide-paper-100">
                {data.partners.map((partner) => (
                  <div key={partner.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-navy-900">{partner.name}</p>
                      <p className="text-xs text-ink-500">{partner.tier} · {partner.published ? 'Published' : 'Hidden'}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPartnerId(partner.id);
                          setNewPartner({ ...partner });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-paper-300 text-navy-900 hover:border-navy-900 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${partner.name}`}
                        onClick={async () => {
                          try {
                            await deleteDocument('partners', partner.id);
                            await refresh();
                            onPublicDataChanged();
                            showToast('Partner removed.');
                          } catch (err) {
                            setError(formatReadableError(err));
                          }
                        }}
                        className="text-ink-400 hover:text-ochre-700 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {data.partners.length === 0 && (
                  <p className="p-8 text-center text-sm text-ink-400">
                    No partners stored in Firestore yet.
                  </p>
                )}
              </div>
            </div>
          ) : tab === 'announcements' && data ? (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-medium text-ink-900">News &amp; Announcements</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    await saveAnnouncement({
                      id: editingAnnId ?? undefined,
                      title: newAnn.title || '',
                      category: newAnn.category || 'Organization',
                      dateLabel: newAnn.dateLabel || 'December 2026',
                      summary: newAnn.summary || '',
                      body: newAnn.body || newAnn.summary || '',
                      published: Boolean(newAnn.published ?? true),
                    });
                    setEditingAnnId(null);
                    setNewAnn({ category: 'Organization', dateLabel: 'December 2026', published: true });
                    await refresh();
                    onPublicDataChanged();
                    showToast(editingAnnId ? 'Announcement updated.' : 'Announcement published.');
                  } catch (err) {
                    setError(formatReadableError(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-paper-200 p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <input required placeholder="Headline *" value={newAnn.title ?? ''} onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Category *" value={newAnn.category ?? ''} onChange={(e) => setNewAnn({ ...newAnn, category: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Date Label *" value={newAnn.dateLabel ?? ''} onChange={(e) => setNewAnn({ ...newAnn, dateLabel: e.target.value })} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <textarea required minLength={10} placeholder="Summary *" rows={2} value={newAnn.summary ?? ''} onChange={(e) => setNewAnn({ ...newAnn, summary: e.target.value })} className="md:col-span-3 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <textarea placeholder="Full Announcement Body (optional)" rows={3} value={newAnn.body ?? ''} onChange={(e) => setNewAnn({ ...newAnn, body: e.target.value })} className="md:col-span-3 px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2 text-xs text-ink-700">
                    <input type="checkbox" checked={Boolean(newAnn.published ?? true)} onChange={(e) => setNewAnn({ ...newAnn, published: e.target.checked })} />
                    Published
                  </label>
                  <div className="flex items-center gap-2">
                    {editingAnnId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAnnId(null);
                          setNewAnn({ category: 'Organization', dateLabel: 'December 2026', published: true });
                        }}
                        className="px-3 py-2 text-xs font-medium border border-paper-300 text-ink-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-civic-800 text-white cursor-pointer">
                      <Plus className="w-3.5 h-3.5" /> {editingAnnId ? 'Save Notice Changes' : 'Publish Notice'}
                    </button>
                  </div>
                </div>
              </form>
              <div className="bg-white border border-paper-200 divide-y divide-paper-100">
                {data.announcements.map((a) => (
                  <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-ink-900">{a.title}</p>
                      <p className="text-xs text-ink-500">{a.category} · {a.dateLabel} · {a.published ? 'Published' : 'Draft'}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAnnId(a.id);
                          setNewAnn({ ...a });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-paper-300 text-navy-900 hover:border-navy-900 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button type="button" onClick={async () => { await deleteDocument('announcements', a.id); await refresh(); onPublicDataChanged(); showToast('Announcement deleted.'); }} className="text-ink-400 hover:text-ochre-700 p-1 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === 'enquiries' && data ? (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-medium text-ink-900">Contact &amp; Partnership Enquiries</h1>
              <div className="bg-white border border-paper-200 divide-y divide-paper-100">
                {data.enquiries.map((q) => (
                  <div key={q.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl flex-1">
                      <p className="text-xs text-ink-500">
                        <span>{q.type}</span> · <span>{q.fullName}</span>{q.organization ? ` (${q.organization})` : ''} · <span>{q.email}</span>
                      </p>
                      <p className="font-serif text-lg font-medium text-ink-900">{q.subject}</p>
                      <p className="text-sm text-ink-600 leading-relaxed">{q.message}</p>
                      <div className="pt-2 flex items-center gap-2 max-w-md">
                        <input
                          placeholder="Internal follow-up note..."
                          value={q.id in noteDrafts ? noteDrafts[q.id] : (q.adminNote ?? '')}
                          onChange={(e) => setNoteDrafts({ ...noteDrafts, [q.id]: e.target.value })}
                          className="flex-1 px-2.5 py-1 text-xs bg-paper-50 border border-paper-200"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const note = (q.id in noteDrafts ? noteDrafts[q.id] : (q.adminNote ?? '')).trim();
                              await updateEnquiryStatus(q.id, q.status, note);
                              await refresh();
                              showToast('Enquiry note saved.');
                            } catch (err) {
                              setError(formatReadableError(err));
                            }
                          }}
                          className="px-2.5 py-1 text-xs font-medium bg-navy-900 text-white rounded cursor-pointer"
                        >
                          Save Note
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={q.status}
                        onChange={async (e) => {
                          try {
                            const note = (q.id in noteDrafts ? noteDrafts[q.id] : (q.adminNote ?? '')).trim();
                            await updateEnquiryStatus(q.id, e.target.value as EnquiryStatus, note);
                            await refresh();
                            showToast('Enquiry status updated.');
                          } catch (err) {
                            setError(formatReadableError(err));
                          }
                        }}
                        className="px-2 py-1 text-xs border border-paper-200 bg-paper-50"
                      >
                        <option value="New">New</option>
                        <option value="In Review">In Review</option>
                        <option value="Responded">Responded</option>
                      </select>
                      <button type="button" onClick={async () => { await deleteDocument('enquiries', q.id); await refresh(); showToast('Enquiry removed.'); }} className="text-ink-400 hover:text-ochre-700 p-1 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {data.enquiries.length === 0 && <p className="p-10 text-center text-sm text-ink-400">No enquiries received yet.</p>}
              </div>
            </div>
          ) : tab === 'settings' && configDraft ? (
            <form onSubmit={handleSaveConfig} className="space-y-6">
              <div>
                <h1 className="font-serif text-3xl font-medium text-ink-900">About Us, Contacts &amp; Site Settings</h1>
                <p className="text-sm text-ink-500 mt-1">
                  Every heading, statement, core value, objective, contact channel, and social link across the site can be edited here.
                </p>
              </div>
              <div className="bg-white border border-paper-200 p-6 sm:p-8 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Official Organization Name</label>
                    <input required value={configDraft.organizationName} onChange={(e) => setConfigDraft({ ...configDraft, organizationName: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Tagline</label>
                    <input required value={configDraft.tagline} onChange={(e) => setConfigDraft({ ...configDraft, tagline: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-ink-700 mb-1">About Us — Who We Are / History</label>
                    <textarea rows={4} maxLength={2500} value={configDraft.history} onChange={(e) => setConfigDraft({ ...configDraft, history: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-ink-700 mb-1">Mission Statement</label>
                    <textarea rows={2} maxLength={800} value={configDraft.mission} onChange={(e) => setConfigDraft({ ...configDraft, mission: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-ink-700 mb-1">Vision Statement</label>
                    <textarea rows={2} maxLength={800} value={configDraft.vision} onChange={(e) => setConfigDraft({ ...configDraft, vision: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-ink-700 mb-1">Core Values (one per line: Title | Description)</label>
                    <textarea rows={4} maxLength={2500} value={configDraft.coreValuesText ?? ''} onChange={(e) => setConfigDraft({ ...configDraft, coreValuesText: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 font-mono text-xs" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-ink-700 mb-1">Key Objectives (one objective per line)</label>
                    <textarea rows={5} maxLength={2500} value={configDraft.objectivesText ?? ''} onChange={(e) => setConfigDraft({ ...configDraft, objectivesText: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-ink-700 mb-1">Registration &amp; Constitution Note</label>
                    <textarea rows={2} maxLength={300} value={configDraft.registrationInfo} onChange={(e) => setConfigDraft({ ...configDraft, registrationInfo: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Group Members Figure</label>
                    <input value={configDraft.whatsappGroupMembers} onChange={(e) => setConfigDraft({ ...configDraft, whatsappGroupMembers: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Group Members Disclaimer Note</label>
                    <input maxLength={240} value={configDraft.whatsappGroupVerifiedNote} onChange={(e) => setConfigDraft({ ...configDraft, whatsappGroupVerifiedNote: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Youth Reached (Verified)</label>
                    <input value={configDraft.youthReachedLabel} onChange={(e) => setConfigDraft({ ...configDraft, youthReachedLabel: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Completed Projects Figure</label>
                    <input value={configDraft.projectsCountLabel} onChange={(e) => setConfigDraft({ ...configDraft, projectsCountLabel: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Official Email</label>
                    <input value={configDraft.officialEmail} onChange={(e) => setConfigDraft({ ...configDraft, officialEmail: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Official Phone</label>
                    <input value={configDraft.officialPhone} onChange={(e) => setConfigDraft({ ...configDraft, officialPhone: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">WhatsApp Number (digits, e.g. 254712345678)</label>
                    <input value={configDraft.officialWhatsapp} onChange={(e) => setConfigDraft({ ...configDraft, officialWhatsapp: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Language Note</label>
                    <input maxLength={120} value={configDraft.languageNote} onChange={(e) => setConfigDraft({ ...configDraft, languageNote: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-ink-700 mb-1">Office / Meeting Location</label>
                    <input value={configDraft.officeLocation} onChange={(e) => setConfigDraft({ ...configDraft, officeLocation: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Facebook URL</label>
                    <input placeholder="https://facebook.com/..." value={configDraft.facebookUrl} onChange={(e) => setConfigDraft({ ...configDraft, facebookUrl: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">Instagram URL</label>
                    <input placeholder="https://instagram.com/..." value={configDraft.instagramUrl} onChange={(e) => setConfigDraft({ ...configDraft, instagramUrl: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">TikTok URL</label>
                    <input placeholder="https://tiktok.com/@..." value={configDraft.tiktokUrl} onChange={(e) => setConfigDraft({ ...configDraft, tiktokUrl: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1">X (Twitter) URL</label>
                    <input placeholder="https://x.com/..." value={configDraft.xUrl} onChange={(e) => setConfigDraft({ ...configDraft, xUrl: e.target.value })} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button type="submit" disabled={busy} className="px-6 py-2.5 text-sm font-medium bg-civic-800 text-white hover:bg-civic-900 cursor-pointer">
                    {busy ? 'Saving…' : 'Save All About & Site Settings'}
                  </button>
                </div>
              </div>
            </form>
          ) : tab === 'admins' && data ? (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-medium text-ink-900">Administrator Accounts</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    await saveAdminUser(newAdminUid, newAdminEmail, newAdminName, newAdminRole);
                    setNewAdminUid('');
                    setNewAdminEmail('');
                    setNewAdminName('');
                    await refresh();
                    showToast('Administrator access granted.');
                  } catch (err) {
                    setError(formatReadableError(err));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="bg-white border border-paper-200 p-6 grid grid-cols-1 md:grid-cols-4 gap-4"
              >
                <input required placeholder="Firebase Auth UID *" value={newAdminUid} onChange={(e) => setNewAdminUid(e.target.value)} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input required type="email" placeholder="Email *" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <input required placeholder="Display Name *" value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200" />
                <select value={newAdminRole} onChange={(e) => setNewAdminRole(e.target.value as 'Super Admin' | 'Content Editor')} className="px-3 py-2 text-sm bg-paper-50 border border-paper-200">
                  <option value="Content Editor">Content Editor</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
                <div className="md:col-span-4 flex justify-end">
                  <button type="submit" disabled={busy} className="px-4 py-2 text-xs font-medium bg-civic-800 text-white cursor-pointer">
                    Add Administrator
                  </button>
                </div>
              </form>
              <div className="bg-white border border-paper-200 divide-y divide-paper-100">
                <div className="p-4 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-ink-900">Primary Bootstrapped Admin</p>
                    <p className="text-xs text-ink-500">bajonbrown@gmail.com · Super Admin</p>
                  </div>
                </div>
                {data.admins.map((a) => (
                  <div key={a.id} className="p-4 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-ink-900">{a.displayName}</p>
                      <p className="text-xs text-ink-500">{a.email} · {a.role}</p>
                    </div>
                    {a.id !== user.uid && (
                      <button type="button" onClick={async () => { await deleteDocument('admins', a.id); await refresh(); showToast('Admin removed.'); }} className="text-ink-400 hover:text-ochre-700 p-1 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-white border border-paper-200 p-6 space-y-4">
                <div>
                  <h2 className="font-serif text-xl font-medium text-ink-900">Admin Passcode</h2>
                  <p className="text-xs text-ink-500 mt-1">
                    {passcodeStatus?.envConfigured
                      ? 'ADMIN_PASSCODE is currently controlled by Settings → Secrets. Update that secret to change your passcode.'
                      : 'Update the secondary passcode protecting this dashboard (stored as a salted scrypt hash on the server). For persistence across restarts and deployment, set ADMIN_PASSCODE in Settings → Secrets.'}
                  </p>
                </div>
                {!passcodeStatus?.envConfigured && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setBusy(true);
                      try {
                        const token = await changeAdminPasscode(
                          user,
                          currentPassInput.trim(),
                          newPassInput.trim(),
                        );
                        setUnlockToken(token);
                        setCurrentPassInput('');
                        setNewPassInput('');
                        showToast('Admin passcode updated.');
                      } catch (err) {
                        setError(formatReadableError(err));
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
                  >
                    <div>
                      <label className="block text-xs font-medium text-ink-700 mb-1">Current Passcode</label>
                      <input
                        type="password"
                        required
                        autoComplete="current-password"
                        value={currentPassInput}
                        onChange={(e) => setCurrentPassInput(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-ink-700 mb-1">New Passcode (min. 6 chars)</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        maxLength={128}
                        autoComplete="new-password"
                        value={newPassInput}
                        onChange={(e) => setNewPassInput(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-4 py-2 text-xs font-medium bg-civic-800 text-white hover:bg-civic-900 cursor-pointer h-[38px]"
                    >
                      Update Passcode
                    </button>
                  </form>
                )}
              </div>
            </div>
          ) : tab === 'onboarding' ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-paper-200">
                <div>
                  <h1 className="font-serif text-3xl font-medium text-ink-900">Client Onboarding Checklist</h1>
                  <p className="text-sm text-ink-500 mt-1 tabular-nums">
                    {clIds.length} of 33 requirements collected from Falcon Pacific leadership.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyChecklist}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-paper-300 bg-white text-ink-900 hover:border-ink-900 whitespace-nowrap cursor-pointer"
                  >
                    {copiedChecklist ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedChecklist ? 'Copied' : 'Copy Checklist'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await saveOnboardingChecklist(clIds, clNotes);
                        showToast('Onboarding checklist progress saved.');
                      } catch (err) {
                        setError(formatReadableError(err));
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="px-4 py-2 text-xs font-medium bg-civic-800 text-white hover:bg-civic-900 whitespace-nowrap cursor-pointer"
                  >
                    Save Progress
                  </button>
                </div>
              </div>

              <div className="bg-white border border-paper-200 p-6 space-y-6">
                {Array.from(new Set(ONBOARDING_CHECKLIST.map((i) => i.section))).map((section) => (
                  <div key={section} className="space-y-2.5">
                    <h2 className="font-serif text-lg font-medium text-ink-900 border-b border-paper-100 pb-1.5">
                      {section}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {ONBOARDING_CHECKLIST.filter((i) => i.section === section).map((item) => {
                        const checked = clIds.includes(item.id);
                        return (
                          <label
                            key={item.id}
                            className="flex items-start gap-2.5 text-sm text-ink-700 cursor-pointer py-1"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleChecklist(item.id)}
                              className="mt-1 accent-civic-800"
                            />
                            <span className={checked ? 'line-through text-ink-400' : ''}>
                              {item.label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="pt-4 border-t border-paper-200">
                  <label className="block text-xs font-medium text-ink-700 mb-1.5">
                    Meeting Notes &amp; Pending Confirmations
                  </label>
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={clNotes}
                    onChange={(e) => setClNotes(e.target.value)}
                    placeholder="Record follow-up items from Falcon Pacific leadership meetings..."
                    className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
