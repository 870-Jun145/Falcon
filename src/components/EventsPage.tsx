import { Calendar, Clock, MapPin } from 'lucide-react';
import type { Announcement, EventItem } from '../types';
import { MediaFrame } from './MediaFrame';

interface EventsPageProps {
  events: EventItem[];
  announcements: Announcement[];
  onRegister: (event: EventItem) => void;
}

export function EventsPage({ events, announcements, onRegister }: EventsPageProps) {
  const upcoming = events.filter((e) => e.isUpcoming);
  const previous = events.filter((e) => !e.isUpcoming);

  return (
    <div>
      {/* Header */}
      <section className="bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20">
          <p className="text-xs font-bold tracking-widest text-gold-500 mb-3">
            Events &amp; Gatherings
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-extrabold text-white max-w-3xl leading-[1.12]">
            Forums, workshops, outreach days, and event reports.
          </h1>
          <p className="mt-5 text-base text-slate-200 leading-relaxed max-w-2xl">
            Register in advance for upcoming Migori County youth convenings and review archived summaries and official announcements.
          </p>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="bg-white border-b border-paper-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <h2 className="font-serif text-3xl font-medium text-ink-900 pb-6 border-b border-paper-200">
            Upcoming Events
          </h2>

          <div className="divide-y divide-paper-200 border-b border-paper-200">
            {upcoming.map((ev) => (
              <article key={ev.id} className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-4">
                  <MediaFrame
                    src={ev.imageUrl}
                    alt={ev.title}
                    aspectClass="aspect-[16/10]"
                    placeholderHint="Event photo space — add in Admin → Events"
                  />
                </div>
                <div className="lg:col-span-8 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <p className="text-xs text-ink-500">
                      <span>{ev.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-civic-800 font-medium">{ev.dateLabel}</span>
                    </p>
                    <h3 className="font-serif text-2xl lg:text-3xl font-medium text-ink-900">
                      {ev.title}
                    </h3>
                    <p className="text-sm lg:text-base text-ink-500 leading-relaxed max-w-2xl">
                      {ev.description || ev.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-700 pt-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-civic-800" />
                        {ev.dateLabel}
                      </span>
                      {ev.timeLabel && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-civic-800" />
                          {ev.timeLabel}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-civic-800" />
                        {ev.venue}
                      </span>
                    </div>
                  </div>
                  {ev.registrationRequired && (
                    <div>
                      <button
                        type="button"
                        onClick={() => onRegister(ev)}
                        className="px-6 py-2.5 text-sm font-medium bg-civic-800 text-white hover:bg-civic-900 transition-colors cursor-pointer"
                      >
                        Register to Attend
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
            {upcoming.length === 0 && (
              <p className="py-12 text-sm text-ink-500">
                No upcoming events are posted right now. Check back soon for the next county convening.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Previous Event Reports */}
      <section className="bg-paper-50 border-b border-paper-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <h2 className="font-serif text-3xl font-medium text-ink-900 pb-6 border-b border-paper-200">
            Previous Event Reports
          </h2>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {previous.map((ev) => (
              <article key={ev.id} className="bg-white border border-paper-200 flex flex-col">
                <MediaFrame
                  src={ev.imageUrl}
                  alt={ev.title}
                  aspectClass="aspect-[16/10]"
                  placeholderHint="Event photo space — add in Admin → Events"
                />
                <div className="p-6 space-y-2.5 flex-1">
                  <p className="text-xs text-ink-500">
                    <span>{ev.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{ev.dateLabel}</span>
                  </p>
                  <h3 className="font-serif text-xl font-medium text-ink-900">
                    {ev.title}
                  </h3>
                  <p className="text-sm text-ink-500 leading-relaxed">
                    {ev.summary}
                  </p>
                  {ev.reportSummary && (
                    <p className="text-xs text-ink-700 pt-3 border-t border-paper-100 leading-relaxed">
                      {ev.reportSummary}
                    </p>
                  )}
                </div>
              </article>
            ))}
            {previous.length === 0 && (
              <p className="text-sm text-ink-500">
                Previous event summaries will appear here after activities conclude.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* News & Announcements */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <h2 className="font-serif text-3xl font-medium text-ink-900 pb-6 border-b border-paper-200">
            News &amp; Announcements
          </h2>
          <div className="divide-y divide-paper-200 border-b border-paper-200">
            {announcements.map((ann) => (
              <article key={ann.id} className="py-6 space-y-2 max-w-3xl">
                <p className="text-xs text-ink-500">
                  <span>{ann.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{ann.dateLabel}</span>
                </p>
                <h3 className="font-serif text-xl font-medium text-ink-900">
                  {ann.title}
                </h3>
                <p className="text-sm text-ink-500 leading-relaxed">
                  {ann.summary}
                </p>
              </article>
            ))}
            {announcements.length === 0 && (
              <p className="py-10 text-sm text-ink-500">
                No announcements published right now.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
