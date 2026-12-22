import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, Play, X } from 'lucide-react';
import type { ProjectItem } from '../types';
import { MediaFrame, sanitizeMediaUrl } from './MediaFrame';

interface GalleryPageProps {
  items: ProjectItem[];
}

function extractYear(dateLabel: string): string {
  const match = dateLabel.match(/\b(20\d{2})\b/);
  return match ? match[1] : 'Undated';
}

function getSafeEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const id = parsed.searchParams.get('v');
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube.com/embed/${id}`;
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube.com/embed/${id}`;
      }
    }
    if (host === 'vimeo.com') {
      const id = parsed.pathname.slice(1);
      if (/^\d{4,15}$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function GalleryPage({ items }: GalleryPageProps) {
  const [mediaFilter, setMediaFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [yearFilter, setYearFilter] = useState<string>('All');
  const [albumFilter, setAlbumFilter] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const years = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) set.add(extractYear(item.dateLabel));
    return ['All', ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [items]);

  const albums = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) set.add(item.category);
    return ['All', ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchMedia = mediaFilter === 'all' || item.mediaType === mediaFilter;
      const matchYear = yearFilter === 'All' || extractYear(item.dateLabel) === yearFilter;
      const matchAlbum = albumFilter === 'All' || item.category === albumFilter;
      return matchMedia && matchYear && matchAlbum;
    });
  }, [items, mediaFilter, yearFilter, albumFilter]);

  const photos = filtered.filter((i) => i.mediaType === 'photo');
  const videos = filtered.filter((i) => i.mediaType === 'video');

  // Organize photos into albums by event/category
  const albumsMap = useMemo(() => {
    const map = new Map<string, ProjectItem[]>();
    for (const photo of photos) {
      const list = map.get(photo.category) ?? [];
      list.push(photo);
      map.set(photo.category, list);
    }
    return Array.from(map.entries());
  }, [photos]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, photos.length]);

  const activePhoto = lightboxIndex !== null ? photos[lightboxIndex] : null;

  return (
    <div>
      {/* Navy Brand Header */}
      <section className="bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20">
          <p className="text-xs font-bold tracking-widest text-gold-500 mb-3">
            Media Archive
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-extrabold text-white max-w-3xl leading-[1.12]">
            Photo Albums &amp; Video Gallery
          </h1>
          <p className="mt-5 text-base text-slate-200 leading-relaxed max-w-2xl">
            Browse activities, meetings, events, and community projects organized by album and year. Select any photograph for full-screen viewing.
          </p>

          {/* Media Type Filter Tabs */}
          <div className="mt-8 flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'All Media' },
                { id: 'photo', label: 'Photo Albums' },
                { id: 'video', label: 'Video Gallery' },
              ] as const
            ).map((tab) => {
              const active = mediaFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMediaFilter(tab.id)}
                  className={`px-4 py-2 rounded-md text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-civic-800 text-white border-civic-800'
                      : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Year & Event/Album Filter Bar */}
      <section className="bg-paper-50 border-b border-paper-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-semibold text-navy-900">
              Year:{' '}
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="ml-1.5 px-3 py-1.5 rounded-md text-xs bg-white border border-paper-200 font-medium text-ink-700 focus:outline-none focus:border-civic-800"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </label>

            <label className="text-xs font-semibold text-navy-900">
              Event / Album:{' '}
              <select
                value={albumFilter}
                onChange={(e) => setAlbumFilter(e.target.value)}
                className="ml-1.5 px-3 py-1.5 rounded-md text-xs bg-white border border-paper-200 font-medium text-ink-700 focus:outline-none focus:border-civic-800"
              >
                {albums.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </label>
          </div>

          <p className="text-xs text-ink-500 tabular-nums">
            {photos.length} photos · {videos.length} videos
          </p>
        </div>
      </section>

      {/* Photo Albums Organized by Event / Activity */}
      {mediaFilter !== 'video' && (
        <section className="bg-white border-b border-paper-200">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20 space-y-14">
            {albumsMap.map(([albumName, albumItems]) => (
              <div key={albumName} className="space-y-6">
                <div className="flex items-end justify-between pb-4 border-b border-paper-200">
                  <div>
                    <p className="text-xs font-bold text-civic-800">Album</p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                      {albumName}
                    </h2>
                  </div>
                  <p className="text-xs text-ink-500 tabular-nums">
                    {albumItems.length} {albumItems.length === 1 ? 'photo' : 'photos'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {albumItems.map((photo) => {
                    const globalIdx = photos.findIndex((p) => p.id === photo.id);
                    return (
                      <article
                        key={photo.id}
                        onClick={() => setLightboxIndex(globalIdx)}
                        className="group cursor-pointer flex flex-col bg-paper-50 border border-paper-200 rounded-lg overflow-hidden hover:border-civic-800 transition-colors"
                      >
                        <div className="relative">
                          <MediaFrame
                            src={photo.imageUrl}
                            alt={photo.title}
                            aspectClass="aspect-[4/3]"
                            imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                            placeholderHint="Photo space — add in Admin → Gallery & Media"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-navy-900/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </span>
                        </div>
                        <div className="p-5 space-y-1.5">
                          <p className="text-xs text-ink-500">
                            <span>{extractYear(photo.dateLabel)}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{photo.location}</span>
                          </p>
                          <h3 className="font-display text-lg font-bold text-navy-900 group-hover:text-civic-800 transition-colors">
                            {photo.title}
                          </h3>
                          <p className="text-xs text-ink-500 leading-relaxed line-clamp-2">
                            {photo.summary}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}

            {albumsMap.length === 0 && (
              <p className="py-12 text-center text-sm text-ink-500">
                No photographs match the selected filters.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Video Gallery */}
      {mediaFilter !== 'photo' && (
        <section className="bg-navy-900 text-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
            <div className="pb-6 border-b border-white/15 mb-10">
              <p className="text-xs font-bold tracking-wider text-gold-500 mb-1">
                Video Archive
              </p>
              <h2 className="font-display text-3xl font-bold text-white">
                Video Gallery
              </h2>
            </div>

            {videos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {videos.map((vid) => {
                  const embedUrl = vid.videoUrl ? getSafeEmbedUrl(vid.videoUrl) : null;
                  return (
                    <article
                      key={vid.id}
                      className="bg-navy-800 border border-white/10 rounded-lg overflow-hidden flex flex-col"
                    >
                      {embedUrl ? (
                        <div className="aspect-video bg-black">
                          <iframe
                            src={embedUrl}
                            title={vid.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full border-0"
                          />
                        </div>
                      ) : (
                        <div className="aspect-video bg-navy-950 flex flex-col items-center justify-center p-6 text-center gap-3">
                          <Play className="w-10 h-10 text-gold-500" />
                          {sanitizeMediaUrl(vid.videoUrl) ? (
                            <a
                              href={sanitizeMediaUrl(vid.videoUrl)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm font-bold text-white underline underline-offset-4 hover:text-gold-400"
                            >
                              Watch Video
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          ) : (
                            <p className="text-xs text-slate-300">Video link pending upload</p>
                          )}
                        </div>
                      )}
                      <div className="p-6 space-y-2">
                        <p className="text-xs text-gold-400">
                          {vid.category} · {vid.dateLabel} · {vid.location}
                        </p>
                        <h3 className="font-display text-xl font-bold text-white">
                          {vid.title}
                        </h3>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          {vid.summary}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="bg-navy-800/70 border border-white/10 rounded-lg p-10 text-center space-y-2">
                <Play className="w-8 h-8 text-gold-500 mx-auto" />
                <p className="font-display text-lg font-bold text-white">
                  No videos uploaded for this filter yet
                </p>
                <p className="text-sm text-slate-300 max-w-md mx-auto">
                  Administrators can add YouTube or Vimeo event videos directly from the Admin Dashboard under Gallery &amp; Media.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Full-Screen Photo Lightbox Viewer */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/95 flex flex-col justify-between p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="flex items-center justify-between text-white">
            <p className="text-xs text-slate-300 tabular-nums">
              {activePhoto.category} · {activePhoto.dateLabel} · Photo {lightboxIndex + 1} of {photos.length}
            </p>
            <button
              type="button"
              aria-label="Close full-screen viewer"
              onClick={() => setLightboxIndex(null)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="flex-1 flex items-center justify-center gap-4 my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {photos.length > 1 && (
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length)
                }
                className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {sanitizeMediaUrl(activePhoto.imageUrl) ? (
              <img
                src={sanitizeMediaUrl(activePhoto.imageUrl)}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] max-w-full object-contain rounded"
              />
            ) : (
              <div className="w-full max-w-xl aspect-[4/3] rounded-lg border border-dashed border-white/30 bg-navy-900 flex flex-col items-center justify-center p-8 text-center gap-2">
                <p className="font-display text-lg font-bold text-white">{activePhoto.title}</p>
                <p className="text-xs text-slate-300">
                  Image space reserved — add a real photograph URL in Admin → Gallery &amp; Media.
                </p>
              </div>
            )}

            {photos.length > 1 && (
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % photos.length)}
                className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          <div
            className="max-w-3xl mx-auto text-center text-white space-y-1"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold">{activePhoto.title}</h3>
            <p className="text-sm text-slate-300">{activePhoto.summary}</p>
            {activePhoto.impactSummary && (
              <p className="text-xs text-gold-400">{activePhoto.impactSummary}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
