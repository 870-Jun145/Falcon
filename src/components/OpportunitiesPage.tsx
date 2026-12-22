import { useState } from 'react';
import { ArrowUpRight, Check, Plus, Search } from 'lucide-react';
import type { Opportunity, OpportunityCategory } from '../types';

interface OpportunitiesPageProps {
  opportunities: Opportunity[];
  onApply: (opportunity: Opportunity) => void;
  onSubmitNew: () => void;
}

const OPP_CATEGORIES: ('All' | OpportunityCategory)[] = [
  'All',
  'Job',
  'Scholarship',
  'Internship',
  'Training',
  'Grant',
  'Volunteer',
  'Competition',
];

const OPPORTUNITY_TRACKS = [
  {
    title: 'Employment Opportunities',
    desc: 'Discover local and regional job openings.',
  },
  {
    title: 'Scholarships & Education',
    desc: 'Access bursaries, study support, and fellowships.',
  },
  {
    title: 'Internships & Training',
    desc: 'Gain practical experience and digital skills.',
  },
  {
    title: 'Grants & Entrepreneurship',
    desc: 'Explore youth business funding and mentorship.',
  },
];

export function OpportunitiesPage({
  opportunities,
  onApply,
  onSubmitNew,
}: OpportunitiesPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | OpportunityCategory>('All');

  const query = search.trim().toLowerCase();
  const filtered = opportunities.filter((opp) => {
    const matchCat = category === 'All' || opp.category === category;
    const matchText =
      !query ||
      opp.title.toLowerCase().includes(query) ||
      opp.organization.toLowerCase().includes(query) ||
      opp.location.toLowerCase().includes(query) ||
      opp.description.toLowerCase().includes(query);
    return matchCat && matchText;
  });

  const scrollToListings = () => {
    const el = document.getElementById('opportunity-listings');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Navy Gradient Hero — Strictly Opportunities */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px bg-gold-500/40"
        />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-bold tracking-widest text-gold-500">
                Your Future Matters
              </p>
              <h1 className="font-display font-extrabold text-[clamp(2.2rem,5vw,3.75rem)] leading-[1.1] tracking-tight text-white">
                Opportunities That Move{' '}
                <span className="text-gold-500">Migori Youth</span> Forward.
              </h1>
              <p className="text-base lg:text-lg text-slate-200 leading-relaxed max-w-xl">
                Discover verified jobs, scholarships, internships, grants, volunteer roles, and skills training curated for young people across Migori County.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={scrollToListings}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm font-bold bg-civic-800 text-white hover:bg-civic-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Browse Open Listings
                </button>
                <button
                  type="button"
                  onClick={onSubmitNew}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-bold border border-white/70 text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Submit an Opportunity
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-navy-800/80 border border-white/15 rounded-lg p-6 sm:p-7 space-y-4 backdrop-blur-sm">
              {OPPORTUNITY_TRACKS.map((track) => (
                <div
                  key={track.title}
                  className="flex items-start gap-3.5 pb-4 last:pb-0 border-b last:border-b-0 border-white/10"
                >
                  <span className="w-7 h-7 rounded-full bg-civic-800/30 border border-civic-800/60 text-gold-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold text-white">
                      {track.title}
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">{track.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section
        id="opportunity-listings"
        className="bg-paper-50 border-b border-paper-200"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {OPP_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white text-ink-700 border-paper-200 hover:border-civic-800 hover:text-civic-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, org, or location"
              className="w-full pl-9 pr-3 py-2.5 rounded-md text-sm bg-white border border-paper-200 text-navy-900 placeholder:text-ink-400 focus:outline-none focus:border-civic-800"
            />
          </div>
        </div>
      </section>

      {/* Open Listings */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20">
          <div className="flex items-center justify-between pb-6 border-b border-paper-200">
            <h2 className="font-display text-2xl font-bold text-navy-900">
              Current Opportunities
            </h2>
            <p className="text-xs font-medium text-ink-500 tabular-nums">
              {filtered.length} {filtered.length === 1 ? 'listing' : 'listings'}
            </p>
          </div>

          <div className="divide-y divide-paper-200 border-b border-paper-200">
            {filtered.map((opp) => (
              <article
                key={opp.id}
                className="py-8 flex flex-col lg:flex-row lg:items-start justify-between gap-6"
              >
                <div className="space-y-2.5 max-w-3xl">
                  <p className="text-xs text-ink-500">
                    <span className="font-semibold text-navy-900">{opp.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{opp.organization}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{opp.location}</span>
                    <span aria-hidden="true"> · </span>
                    <span>Deadline: {opp.deadline}</span>
                    <span aria-hidden="true"> · </span>
                    <span
                      className={
                        opp.status === 'Open'
                          ? 'text-civic-800 font-bold'
                          : 'text-ink-400'
                      }
                    >
                      {opp.status}
                    </span>
                  </p>
                  <h3 className="font-display text-xl lg:text-2xl font-bold text-navy-900">
                    {opp.title}
                  </h3>
                  <p className="text-sm text-ink-500 leading-relaxed">
                    {opp.description}
                  </p>
                  {opp.requirements && (
                    <p className="text-xs text-ink-700 leading-relaxed pt-1">
                      <span className="font-bold text-navy-900">Eligibility: </span>
                      {opp.requirements}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {opp.applicationUrl && (
                    <a
                      href={opp.applicationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md text-xs font-bold border border-paper-300 text-navy-900 hover:border-navy-900 transition-colors whitespace-nowrap"
                    >
                      External link
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={opp.status !== 'Open'}
                    onClick={() => onApply(opp)}
                    className={`px-5 py-2.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      opp.status === 'Open'
                        ? 'bg-civic-800 text-white hover:bg-civic-900'
                        : 'bg-paper-100 text-ink-400 cursor-not-allowed'
                    }`}
                  >
                    {opp.status === 'Open' ? 'Apply Now' : 'Closed'}
                  </button>
                </div>
              </article>
            ))}

            {filtered.length === 0 && (
              <div className="py-16 text-center space-y-3">
                <p className="font-display text-xl font-bold text-navy-900">
                  No matching opportunities found
                </p>
                <p className="text-sm text-ink-500">
                  Try another category filter or clear your search term.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('All');
                    setSearch('');
                  }}
                  className="text-sm font-bold text-civic-800 underline underline-offset-4 cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
