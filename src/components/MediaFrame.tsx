import { useState } from 'react';
import { ImagePlus } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  caption?: string;
  className?: string;
  imgClassName?: string;
  aspectClass?: string;
  placeholderHint?: string;
}

export function sanitizeMediaUrl(raw?: string): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/images/')) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function MediaFrame({
  src,
  alt,
  caption,
  className = '',
  imgClassName = '',
  aspectClass = 'aspect-[4/3]',
  placeholderHint = 'Image space — add photo in Admin',
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeMediaUrl(src);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div className={`relative w-full overflow-hidden bg-paper-100 ${aspectClass}`}>
        {safeSrc && !failed ? (
          <img
            src={safeSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover ${imgClassName}`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-paper-50 border border-dashed border-paper-300 px-6 text-center gap-2">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white border border-paper-200 text-ink-400">
              <ImagePlus className="w-5 h-5" strokeWidth={1.6} />
            </span>
            <span className="text-xs font-semibold text-ink-700 leading-snug max-w-[24ch]">
              {alt}
            </span>
            <span className="text-[11px] text-ink-400 leading-snug max-w-[26ch]">
              {placeholderHint}
            </span>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs font-serif italic text-ink-500">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
