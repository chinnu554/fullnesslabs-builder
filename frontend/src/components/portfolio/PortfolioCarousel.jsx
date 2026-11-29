import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return url.startsWith('https://') || url.startsWith('http://');
}

export function PortfolioCarousel({
  title,
  slides = [],
  autoPlay = false,
  theme = {},
  titleClass = '',
  titleSlot = {},
  slideTitleSlot = {},
  slideCaptionSlot = {},
  stretchClass = '',
}) {
  const [index, setIndex] = useState(0);
  const safeSlides = slides.length > 0 ? slides : [];

  useEffect(() => {
    if (index >= safeSlides.length && safeSlides.length > 0) {
      setIndex(0);
    }
  }, [index, safeSlides.length]);

  useEffect(() => {
    if (!autoPlay || safeSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % safeSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [autoPlay, safeSlides.length]);

  if (safeSlides.length === 0) {
    return (
      <div className={`rounded-xl border border-dashed p-6 text-center text-xs ${theme.divider || 'border-zinc-700'} ${theme.muted || 'text-zinc-400'}`}>
        Add carousel slides in the inspector
      </div>
    );
  }

  const current = safeSlides[index] || safeSlides[0];
  const prevSlide = () => setIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % safeSlides.length);

  return (
    <div className={`flex w-full flex-1 flex-col gap-2.5 ${stretchClass}`}>
      {title && (
        <h3
          {...titleSlot}
          className={
            titleSlot.className || titleClass || `font-heading text-lg font-semibold ${theme.heading || ''}`
          }
        >
          {title}
        </h3>
      )}

      <div className="relative flex min-h-[140px] flex-1 flex-col overflow-hidden rounded-xl border border-current/15">
        {isSafeHttpUrl(current.imageUrl) ? (
          <img
            src={current.imageUrl}
            alt={current.title || `Slide ${index + 1}`}
            loading="lazy"
            className="min-h-0 w-full flex-1 object-cover"
          />
        ) : (
          <div className={`flex min-h-[120px] w-full flex-1 items-center justify-center bg-black/20 px-6 text-center text-xs ${theme.muted || ''}`}>
            {current.title || 'Add a slide image URL or upload in the inspector'}
          </div>
        )}

        {(current.title || current.caption) && (
          <div className="bg-black/65 px-4 py-3 text-white backdrop-blur-sm">
            {current.title && (
              <p
                {...slideTitleSlot}
                className={slideTitleSlot.className || 'font-heading text-sm font-semibold'}
              >
                {current.title}
              </p>
            )}
            {current.caption && (
              <p
                {...slideCaptionSlot}
                className={slideCaptionSlot.className || 'mt-0.5 text-xs text-zinc-300'}
              >
                {current.caption}
              </p>
            )}
          </div>
        )}

        {safeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {safeSlides.length > 1 && (
        <div className="flex justify-center gap-1.5">
          {safeSlides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                i === index ? 'w-5 bg-violet-500' : 'w-2 bg-current opacity-30'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default PortfolioCarousel;
