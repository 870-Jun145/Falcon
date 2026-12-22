import type { LeadershipMember } from '../types';
import { MediaFrame } from './MediaFrame';

interface LeadershipPageProps {
  leadership: LeadershipMember[];
  onOpenJoin: () => void;
}

export function LeadershipPage({ leadership, onOpenJoin }: LeadershipPageProps) {
  return (
    <div>
      {/* Navy Brand Header */}
      <section className="bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20">
          <p className="text-xs font-bold tracking-widest text-gold-500 mb-3">
            Officials &amp; Governance
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-extrabold text-white max-w-3xl leading-[1.12]">
            Leadership &amp; Administration
          </h1>
          <p className="mt-5 text-base text-slate-200 leading-relaxed max-w-2xl">
            Meet the committee guiding Falcon Pacific Migori County Youth Movement. Placeholder profiles below will be replaced once official names, photos, and biographies are confirmed during onboarding.
          </p>
        </div>
      </section>

      {/* Executive Committee Grid */}
      <section className="bg-white border-b border-paper-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {leadership.map((member) => (
              <article
                key={member.id}
                className="flex flex-col bg-paper-50 border border-paper-200 rounded-lg overflow-hidden"
              >
                <MediaFrame
                  src={member.imageUrl}
                  alt={member.position}
                  aspectClass="aspect-[3/4]"
                  placeholderHint="Portrait space — add in Admin → Leadership"
                />
                <div className="p-5 space-y-1.5 flex-1">
                  <p className="text-xs text-ink-500">{member.department}</p>
                  <h2 className="font-display text-lg font-bold text-navy-900 leading-snug">
                    {member.name}
                  </h2>
                  <p className="text-sm font-semibold text-civic-800">{member.position}</p>
                  <p className="text-xs text-ink-500 leading-relaxed pt-1">
                    {member.bio}
                  </p>
                  {member.publicContact && (
                    <p className="text-xs text-ink-400 pt-2 border-t border-paper-200">
                      {member.publicContact}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Organizational Structure */}
      <section className="bg-paper-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <h2 className="font-display text-3xl font-bold text-navy-900 mb-8">
            Organizational Structure
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                level: 'Level 1',
                title: 'General Assembly',
                desc: 'Registered youth members across Migori County',
              },
              {
                level: 'Level 2',
                title: 'Executive Committee',
                desc: 'Chairperson, Secretary General, Treasurer & Coordinators',
              },
              {
                level: 'Level 3',
                title: 'Programme Desks',
                desc: 'Skills, Enterprise, Agribusiness, Education, Talent & Welfare',
              },
              {
                level: 'Level 4',
                title: 'Sub-County Chapters',
                desc: 'Local outreach representatives across all 8 sub-counties',
              },
            ].map((tier) => (
              <div
                key={tier.level}
                className="bg-white border border-paper-200 rounded-lg p-6 space-y-2"
              >
                <p className="font-mono text-xs text-civic-800 font-medium">{tier.level}</p>
                <h3 className="font-display text-lg font-bold text-navy-900">{tier.title}</h3>
                <p className="text-sm text-ink-500 leading-relaxed">{tier.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 pt-10 border-t border-paper-200 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl font-bold text-navy-900">
                Interested in serving your sub-county?
              </h3>
              <p className="text-sm text-ink-500 mt-1">
                Join the movement as a youth member or volunteer representative.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenJoin}
              className="px-6 py-3 rounded-md text-sm font-bold bg-civic-800 text-white hover:bg-civic-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Join the Movement
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
