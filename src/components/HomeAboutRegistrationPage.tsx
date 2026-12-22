import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  CORE_VALUES,
  MIGORI_SUB_COUNTIES,
  ORGANIZATIONAL_OBJECTIVES,
} from '../data/defaultContent';
import { formatReadableError, signInWithGoogle } from '../lib/firebase';
import { submitMembershipApplication } from '../lib/firestoreService';
import type { AgeGroup, MembershipCategory, SiteConfig } from '../types';

interface HomeAboutRegistrationPageProps {
  siteConfig: SiteConfig;
  user: User | null;
}

export function HomeAboutRegistrationPage({
  siteConfig,
  user,
}: HomeAboutRegistrationPageProps) {
  const coreValues = (siteConfig.coreValuesText ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [rawTitle, ...rest] = line.split('|');
      return {
        number: String(index + 1).padStart(2, '0'),
        title: (rawTitle ?? '').trim(),
        description: rest.join('|').trim(),
      };
    })
    .filter((v) => v.title.length > 0);
  const displayValues = coreValues.length > 0 ? coreValues : CORE_VALUES;

  const objectives = (siteConfig.objectivesText ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const displayObjectives = objectives.length > 0 ? objectives : ORGANIZATIONAL_OBJECTIVES;

  const [fullName, setFullName] = useState(user?.displayName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [subCounty, setSubCounty] = useState(MIGORI_SUB_COUNTIES[0]);
  const [ward, setWard] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('22-25');
  const [category, setCategory] = useState<MembershipCategory>('General Youth');
  const [interestArea, setInterestArea] = useState('Community & Leadership');
  const [motivation, setMotivation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessId(null);
    setSubmitting(true);
    try {
      let current = user;
      if (!current) {
        const cred = await signInWithGoogle();
        current = cred.user;
      }
      const id = await submitMembershipApplication({
        fullName,
        email: email || current.email || '',
        phone,
        subCounty,
        ward,
        ageGroup,
        category,
        interestArea,
        motivation,
      });
      setSuccessId(id);
      setMotivation('');
      setWard('');
      setPhone('');
    } catch (err) {
      setError(formatReadableError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-paper-50 min-h-[calc(100vh-4rem)]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* 1. About Us ONLY */}
        <article
          id="about-us"
          className="lg:col-span-7 bg-white border border-paper-200 rounded-lg overflow-hidden"
        >
          <div className="bg-navy-900 text-white px-6 sm:px-8 py-8 border-b-4 border-gold-500">
            <p className="text-xs font-bold tracking-widest text-gold-500 mb-2">
              About Us
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight text-white">
              {siteConfig.organizationName}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              {siteConfig.tagline}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-navy-900">
                Who We Are
              </h2>
              <p className="text-sm sm:text-base text-ink-500 leading-relaxed">
                {siteConfig.history}
              </p>
              <p className="text-xs text-ink-400 pt-1">
                Community reach note: {siteConfig.whatsappGroupMembers} WhatsApp group members — {siteConfig.whatsappGroupVerifiedNote}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-paper-200">
              <div className="space-y-2">
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Our Mission
                </h3>
                <p className="text-sm text-ink-500 leading-relaxed">
                  {siteConfig.mission}
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Our Vision
                </h3>
                <p className="text-sm text-ink-500 leading-relaxed">
                  {siteConfig.vision}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-paper-200 space-y-4">
              <h3 className="font-display text-xl font-bold text-navy-900">
                Core Values
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {displayValues.map((val) => (
                  <div
                    key={`${val.number}-${val.title}`}
                    className="bg-paper-50 border border-paper-200 rounded-md p-4 space-y-1.5"
                  >
                    <p className="font-mono text-xs text-civic-800 font-medium tabular-nums">
                      {val.number}
                    </p>
                    <h4 className="font-display text-sm font-bold text-navy-900">
                      {val.title}
                    </h4>
                    <p className="text-xs text-ink-500 leading-relaxed">
                      {val.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-paper-200 space-y-4">
              <h3 className="font-display text-xl font-bold text-navy-900">
                Key Objectives
              </h3>
              <ol className="divide-y divide-paper-200 border-t border-b border-paper-200">
                {displayObjectives.map((obj, idx) => (
                  <li
                    key={`${idx}-${obj}`}
                    className="py-3 flex items-start gap-3 text-sm text-ink-700 leading-relaxed"
                  >
                    <span className="font-mono text-xs text-civic-800 pt-0.5 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ol>
            </div>

            {siteConfig.registrationInfo && (
              <div className="pt-4 border-t border-paper-200">
                <p className="text-xs font-semibold text-navy-900 mb-1">
                  Registration &amp; Constitution
                </p>
                <p className="text-xs text-ink-500 leading-relaxed">
                  {siteConfig.registrationInfo}
                </p>
              </div>
            )}
          </div>
        </article>

        {/* 2. Member Registration (Join the Movement) ONLY */}
        <div
          id="member-registration"
          className="lg:col-span-5 bg-white border border-paper-200 rounded-lg overflow-hidden lg:sticky lg:top-24"
        >
          <div className="bg-civic-800 text-white px-6 sm:px-8 py-6">
            <p className="text-xs font-bold tracking-widest text-emerald-100 mb-1">
              Join the Movement
            </p>
            <h2 className="font-display text-2xl font-extrabold text-white">
              Member Registration
            </h2>
            <p className="text-xs text-emerald-50/95 mt-1.5 leading-relaxed">
              Apply to become a member of Falcon Pacific Migori County Youth Movement. This form is strictly for joining the movement.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {successId ? (
              <div className="bg-civic-50 border border-civic-100 rounded-md p-5 space-y-3">
                <p className="font-display text-lg font-bold text-navy-900">
                  Membership application submitted
                </p>
                <p className="text-sm text-ink-700 leading-relaxed">
                  Thank you for joining Falcon Pacific Migori County Youth Movement. Reference ID:{' '}
                  <span className="font-mono text-xs">{successId}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setSuccessId(null)}
                  className="text-xs font-bold text-civic-800 underline underline-offset-4 cursor-pointer"
                >
                  Submit another membership application
                </button>
              </div>
            ) : (
              <form onSubmit={handleJoinSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+254 7..."
                      className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={140}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">
                      Sub-County *
                    </label>
                    <select
                      value={subCounty}
                      onChange={(e) => setSubCounty(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                    >
                      {MIGORI_SUB_COUNTIES.map((sc) => (
                        <option key={sc} value={sc}>{sc}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">
                      Ward / Community
                    </label>
                    <input
                      maxLength={80}
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">
                      Age Group *
                    </label>
                    <select
                      value={ageGroup}
                      onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
                      className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                    >
                      <option value="18-21">18–21</option>
                      <option value="22-25">22–25</option>
                      <option value="26-30">26–30</option>
                      <option value="31-35">31–35</option>
                      <option value="Under 18 (Parental Consent)">Under 18 (Consent)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-900 mb-1">
                      Membership Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as MembershipCategory)}
                      className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                    >
                      <option value="General Youth">General Youth</option>
                      <option value="Student">Student</option>
                      <option value="Volunteer">Volunteer</option>
                      <option value="Community Leader">Community Leader</option>
                      <option value="Partner / Alumni">Partner / Alumni</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Area of Interest
                  </label>
                  <input
                    maxLength={120}
                    value={interestArea}
                    onChange={(e) => setInterestArea(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Why do you want to join the movement? *
                  </label>
                  <textarea
                    required
                    minLength={10}
                    maxLength={1200}
                    rows={3}
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder="Share your goals or how you hope to contribute to Falcon Pacific..."
                    className="w-full px-3 py-2.5 rounded-md text-sm bg-paper-50 border border-paper-200 focus:outline-none focus:border-civic-800"
                  />
                </div>

                {error && (
                  <p className="text-xs text-ochre-700 bg-ochre-100/70 px-3 py-2 rounded-md">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-md text-sm font-bold bg-civic-800 text-white hover:bg-civic-900 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Submitting…'
                    : user
                      ? 'Join the Movement'
                      : 'Verify with Google & Join Movement'}
                </button>
                <p className="text-[11px] text-ink-400 text-center">
                  {user
                    ? `Signed in as ${user.email}`
                    : 'Quick Google verification protects member records from spam.'}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
