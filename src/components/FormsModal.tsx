import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { User } from 'firebase/auth';
import { MIGORI_SUB_COUNTIES } from '../data/defaultContent';
import { formatReadableError, signInWithGoogle } from '../lib/firebase';
import {
  loadMySubmissions,
  submitEventRegistration,
  submitMembershipApplication,
  submitOpportunityApplication,
  submitOpportunityProposal,
} from '../lib/firestoreService';
import type {
  AgeGroup,
  Enquiry,
  EventItem,
  EventRegistration,
  MembershipApplication,
  MembershipCategory,
  Opportunity,
  OpportunityApplication,
  OpportunityCategory,
} from '../types';

export type ModalState =
  | { type: 'none' }
  | { type: 'join' }
  | { type: 'applyOpportunity'; opportunity: Opportunity }
  | { type: 'submitOpportunity' }
  | { type: 'rsvpEvent'; event: EventItem }
  | { type: 'mySubmissions' };

interface FormsModalProps {
  modal: ModalState;
  user: User | null;
  onClose: () => void;
}

export function FormsModal({ modal, user, onClose }: FormsModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Shared fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subCounty, setSubCounty] = useState(MIGORI_SUB_COUNTIES[0]);
  const [ward, setWard] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('22-25');
  const [memCategory, setMemCategory] = useState<MembershipCategory>('General Youth');
  const [interestArea, setInterestArea] = useState('Skills & Entrepreneurship');
  const [motivation, setMotivation] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [organization, setOrganization] = useState('');
  const [notes, setNotes] = useState('');

  // Submit Opportunity fields
  const [oppTitle, setOppTitle] = useState('');
  const [oppOrg, setOppOrg] = useState('');
  const [oppCategory, setOppCategory] = useState<OpportunityCategory>('Training');
  const [oppLocation, setOppLocation] = useState('Migori County');
  const [oppDeadline, setOppDeadline] = useState('');
  const [oppDescription, setOppDescription] = useState('');
  const [oppRequirements, setOppRequirements] = useState('');
  const [oppUrl, setOppUrl] = useState('');
  const [oppContact, setOppContact] = useState('');

  // My Submissions
  const [myLoading, setMyLoading] = useState(false);
  const [myData, setMyData] = useState<{
    memberships: MembershipApplication[];
    opportunityApplications: OpportunityApplication[];
    eventRegistrations: EventRegistration[];
    enquiries: Enquiry[];
  } | null>(null);

  useEffect(() => {
    setError(null);
    setSuccessMsg(null);
    setFullName(user?.displayName ?? '');
    setEmail(user?.email ?? '');
    if (modal.type === 'mySubmissions' && user) {
      setMyLoading(true);
      loadMySubmissions(user.uid)
        .then((res) => setMyData(res))
        .catch((err) => setError(formatReadableError(err)))
        .finally(() => setMyLoading(false));
    }
  }, [modal, user]);

  if (modal.type === 'none') return null;

  const ensureUser = async (): Promise<User> => {
    if (user) return user;
    const cred = await signInWithGoogle();
    return cred.user;
  };

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const current = await ensureUser();
      const id = await submitMembershipApplication({
        fullName,
        email: email || current.email || '',
        phone,
        subCounty,
        ward,
        ageGroup,
        category: memCategory,
        interestArea,
        motivation,
      });
      setSuccessMsg(`Membership application submitted. Reference ID: ${id}. Your status is Pending review by the leadership committee.`);
    } catch (err) {
      setError(formatReadableError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOppApply = async (e: FormEvent, opportunity: Opportunity) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const current = await ensureUser();
      const id = await submitOpportunityApplication({
        opportunityId: opportunity.id,
        opportunityTitle: opportunity.title,
        fullName,
        email: email || current.email || '',
        phone,
        subCounty,
        statement: motivation,
        portfolioUrl,
      });
      setSuccessMsg(`Application sent for "${opportunity.title}". Reference ID: ${id}.`);
    } catch (err) {
      setError(formatReadableError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOppProposal = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await ensureUser();
      const id = await submitOpportunityProposal({
        title: oppTitle,
        organization: oppOrg,
        category: oppCategory,
        location: oppLocation,
        deadline: oppDeadline || 'Open',
        description: oppDescription,
        requirements: oppRequirements,
        applicationUrl: oppUrl,
        contactNote: oppContact,
      });
      setSuccessMsg(`Opportunity submitted for administrator review. Reference ID: ${id}. Once approved, it will appear on the public portal.`);
    } catch (err) {
      setError(formatReadableError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRsvp = async (e: FormEvent, event: EventItem) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const current = await ensureUser();
      const id = await submitEventRegistration({
        eventId: event.id,
        eventTitle: event.title,
        fullName,
        email: email || current.email || '',
        phone,
        subCounty,
        organization,
        notes,
      });
      setSuccessMsg(`Registration confirmed for "${event.title}". Reference ID: ${id}.`);
    } catch (err) {
      setError(formatReadableError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const modalTitle =
    modal.type === 'join'
      ? 'Join Falcon Pacific Movement'
      : modal.type === 'applyOpportunity'
        ? 'Apply for Opportunity'
        : modal.type === 'submitOpportunity'
          ? 'Submit an Opportunity'
          : modal.type === 'rsvpEvent'
            ? 'Event Registration'
            : 'My Submissions';

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-900/75 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-paper-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 py-4 border-b border-paper-200">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink-900">
            {modalTitle}
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="p-1.5 text-ink-500 hover:text-ink-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {successMsg ? (
            <div className="space-y-5">
              <div className="bg-civic-50 border border-civic-100 p-6 space-y-2">
                <p className="font-serif text-xl text-civic-900">Confirmed</p>
                <p className="text-sm text-ink-700 leading-relaxed">{successMsg}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 text-sm font-medium bg-civic-800 text-white hover:bg-civic-900 cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : modal.type === 'mySubmissions' ? (
            <div className="space-y-6">
              {!user ? (
                <p className="text-sm text-ink-500">Sign in with Google to view your applications and event registrations.</p>
              ) : myLoading ? (
                <p className="text-sm text-ink-500">Loading your records…</p>
              ) : myData ? (
                <div className="space-y-6 text-sm">
                  <div>
                    <h3 className="font-serif text-lg text-ink-900 pb-2 border-b border-paper-200">
                      Membership Applications ({myData.memberships.length})
                    </h3>
                    {myData.memberships.length === 0 ? (
                      <p className="py-3 text-ink-400">None submitted yet.</p>
                    ) : (
                      <ul className="divide-y divide-paper-100">
                        {myData.memberships.map((m) => (
                          <li key={m.id} className="py-3 flex justify-between gap-4">
                            <div>
                              <p className="font-medium text-ink-900">{m.category} · {m.subCounty}</p>
                              <p className="text-xs text-ink-500">{m.interestArea}</p>
                            </div>
                            <span className="text-xs font-medium text-civic-800 shrink-0">{m.status}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h3 className="font-serif text-lg text-ink-900 pb-2 border-b border-paper-200">
                      Opportunity Applications ({myData.opportunityApplications.length})
                    </h3>
                    {myData.opportunityApplications.length === 0 ? (
                      <p className="py-3 text-ink-400">None submitted yet.</p>
                    ) : (
                      <ul className="divide-y divide-paper-100">
                        {myData.opportunityApplications.map((a) => (
                          <li key={a.id} className="py-3 flex justify-between gap-4">
                            <p className="font-medium text-ink-900">{a.opportunityTitle}</p>
                            <span className="text-xs font-medium text-civic-800 shrink-0">{a.status}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h3 className="font-serif text-lg text-ink-900 pb-2 border-b border-paper-200">
                      Event Registrations ({myData.eventRegistrations.length})
                    </h3>
                    {myData.eventRegistrations.length === 0 ? (
                      <p className="py-3 text-ink-400">None submitted yet.</p>
                    ) : (
                      <ul className="divide-y divide-paper-100">
                        {myData.eventRegistrations.map((r) => (
                          <li key={r.id} className="py-3 flex justify-between gap-4">
                            <p className="font-medium text-ink-900">{r.eventTitle}</p>
                            <span className="text-xs font-medium text-civic-800 shrink-0">{r.status}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h3 className="font-serif text-lg text-ink-900 pb-2 border-b border-paper-200">
                      Contact &amp; Partnership Enquiries ({myData.enquiries.length})
                    </h3>
                    {myData.enquiries.length === 0 ? (
                      <p className="py-3 text-ink-400">None submitted yet.</p>
                    ) : (
                      <ul className="divide-y divide-paper-100">
                        {myData.enquiries.map((q) => (
                          <li key={q.id} className="py-3 flex justify-between gap-4">
                            <p className="font-medium text-ink-900">{q.subject}</p>
                            <span className="text-xs font-medium text-civic-800 shrink-0">{q.status}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ) : null}
              {error && <p className="text-sm text-ochre-700 bg-ochre-100/60 px-4 py-2.5">{error}</p>}
            </div>
          ) : modal.type === 'join' ? (
            <form onSubmit={handleJoinSubmit} className="space-y-4">
              <p className="text-sm text-ink-500 leading-relaxed">
                Register as a youth member across Migori County to access programmes, opportunities, and leadership forums.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Full Name *</label>
                  <input required maxLength={120} value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Phone / WhatsApp *</label>
                  <input required maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+254 7..." className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Email Address *</label>
                  <input type="email" required maxLength={140} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Age Group *</label>
                  <select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as AgeGroup)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800">
                    <option value="18-21">18–21</option>
                    <option value="22-25">22–25</option>
                    <option value="26-30">26–30</option>
                    <option value="31-35">31–35</option>
                    <option value="Under 18 (Parental Consent)">Under 18 (Parental Consent)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Sub-County *</label>
                  <select value={subCounty} onChange={(e) => setSubCounty(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800">
                    {MIGORI_SUB_COUNTIES.map((sc) => (
                      <option key={sc} value={sc}>{sc}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Ward / Community</label>
                  <input maxLength={80} value={ward} onChange={(e) => setWard(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Membership Category *</label>
                  <select value={memCategory} onChange={(e) => setMemCategory(e.target.value as MembershipCategory)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800">
                    <option value="General Youth">General Youth</option>
                    <option value="Student">Student</option>
                    <option value="Volunteer">Volunteer</option>
                    <option value="Community Leader">Community Leader</option>
                    <option value="Partner / Alumni">Partner / Alumni</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Primary Area of Interest</label>
                  <input maxLength={120} value={interestArea} onChange={(e) => setInterestArea(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-700 mb-1">How would you like to participate? *</label>
                <textarea required minLength={10} maxLength={1200} rows={3} value={motivation} onChange={(e) => setMotivation(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
              </div>
              {error && <p className="text-sm text-ochre-700 bg-ochre-100/60 px-4 py-2.5">{error}</p>}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-xs text-ink-400">
                  {user ? `Signed in as ${user.email}` : 'Google sign-in verifies your application.'}
                </span>
                <button type="submit" disabled={submitting} className="px-6 py-2.5 text-sm font-medium bg-civic-800 text-white hover:bg-civic-900 disabled:opacity-60 cursor-pointer">
                  {submitting ? 'Submitting…' : user ? 'Submit Registration' : 'Verify & Register'}
                </button>
              </div>
            </form>
          ) : modal.type === 'applyOpportunity' ? (
            <form onSubmit={(e) => handleOppApply(e, modal.opportunity)} className="space-y-4">
              <div className="pb-4 border-b border-paper-200">
                <p className="text-xs text-ink-500">{modal.opportunity.category} · {modal.opportunity.organization}</p>
                <p className="font-serif text-lg font-medium text-ink-900 mt-1">{modal.opportunity.title}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Full Name *</label>
                  <input required maxLength={120} value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Phone / WhatsApp *</label>
                  <input required maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Email *</label>
                  <input type="email" required maxLength={140} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Sub-County</label>
                  <select value={subCounty} onChange={(e) => setSubCounty(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800">
                    {MIGORI_SUB_COUNTIES.map((sc) => (
                      <option key={sc} value={sc}>{sc}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-700 mb-1">CV / Portfolio Link (optional)</label>
                <input maxLength={300} value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-700 mb-1">Application Statement *</label>
                <textarea required minLength={10} maxLength={1500} rows={4} value={motivation} onChange={(e) => setMotivation(e.target.value)} placeholder="Briefly describe your background and suitability for this opportunity." className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
              </div>
              {error && <p className="text-sm text-ochre-700 bg-ochre-100/60 px-4 py-2.5">{error}</p>}
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={submitting} className="px-6 py-2.5 text-sm font-medium bg-civic-800 text-white hover:bg-civic-900 disabled:opacity-60 cursor-pointer">
                  {submitting ? 'Sending…' : user ? 'Submit Application' : 'Verify & Apply'}
                </button>
              </div>
            </form>
          ) : modal.type === 'submitOpportunity' ? (
            <form onSubmit={handleOppProposal} className="space-y-4">
              <p className="text-sm text-ink-500">
                Share a job, internship, scholarship, grant, or training listing. Submissions remain unpublished until verified by a movement administrator.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Opportunity Title *</label>
                  <input required minLength={3} maxLength={140} value={oppTitle} onChange={(e) => setOppTitle(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Organization *</label>
                  <input required minLength={2} maxLength={140} value={oppOrg} onChange={(e) => setOppOrg(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Category</label>
                  <select value={oppCategory} onChange={(e) => setOppCategory(e.target.value as OpportunityCategory)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800">
                    {(['Job', 'Scholarship', 'Internship', 'Training', 'Grant', 'Volunteer', 'Competition'] as OpportunityCategory[]).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Location *</label>
                  <input required maxLength={140} value={oppLocation} onChange={(e) => setOppLocation(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Deadline *</label>
                  <input required maxLength={80} value={oppDeadline} onChange={(e) => setOppDeadline(e.target.value)} placeholder="e.g. 30 Jan 2027" className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-700 mb-1">Description *</label>
                <textarea required minLength={10} maxLength={2000} rows={3} value={oppDescription} onChange={(e) => setOppDescription(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-700 mb-1">Eligibility / Requirements</label>
                <input maxLength={1000} value={oppRequirements} onChange={(e) => setOppRequirements(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Application Link (optional)</label>
                  <input maxLength={400} value={oppUrl} onChange={(e) => setOppUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Contact Note</label>
                  <input maxLength={240} value={oppContact} onChange={(e) => setOppContact(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
              </div>
              {error && <p className="text-sm text-ochre-700 bg-ochre-100/60 px-4 py-2.5">{error}</p>}
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={submitting} className="px-6 py-2.5 text-sm font-medium bg-civic-800 text-white hover:bg-civic-900 disabled:opacity-60 cursor-pointer">
                  {submitting ? 'Submitting…' : user ? 'Submit for Review' : 'Verify & Submit'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={(e) => handleRsvp(e, modal.event)} className="space-y-4">
              <div className="pb-4 border-b border-paper-200">
                <p className="text-xs text-ink-500">{modal.event.dateLabel} · {modal.event.venue}</p>
                <p className="font-serif text-lg font-medium text-ink-900 mt-1">{modal.event.title}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Full Name *</label>
                  <input required maxLength={120} value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Phone / WhatsApp *</label>
                  <input required maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Email *</label>
                  <input type="email" required maxLength={140} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1">Sub-County</label>
                  <select value={subCounty} onChange={(e) => setSubCounty(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800">
                    {MIGORI_SUB_COUNTIES.map((sc) => (
                      <option key={sc} value={sc}>{sc}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-700 mb-1">School / Group / Organization (optional)</label>
                <input maxLength={140} value={organization} onChange={(e) => setOrganization(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-700 mb-1">Accessibility or Attendance Notes (optional)</label>
                <textarea rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800" />
              </div>
              {error && <p className="text-sm text-ochre-700 bg-ochre-100/60 px-4 py-2.5">{error}</p>}
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={submitting} className="px-6 py-2.5 text-sm font-medium bg-civic-800 text-white hover:bg-civic-900 disabled:opacity-60 cursor-pointer">
                  {submitting ? 'Confirming…' : user ? 'Confirm RSVP' : 'Verify & Register'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
