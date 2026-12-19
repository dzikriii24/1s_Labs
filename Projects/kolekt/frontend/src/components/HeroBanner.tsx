import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SafeImage } from './SafeImage';
import type { HeroBannerSlide, SiteSettings } from '../types/catalog';

interface HeroBannerProps {
  settings: SiteSettings;
  slides?: HeroBannerSlide[];
}

const AUTO_SLIDE_INTERVAL_MS = 5000;

export function HeroBanner({ settings, slides }: HeroBannerProps) {
  const effectiveSlides: HeroBannerSlide[] =
    slides && slides.length > 0
      ? slides
      : [
          {
            id: 1,
            eyebrow: settings.hero_eyebrow || 'Football Jersey Archive',
            headline: settings.hero_headline || 'Your Club. Your Colors.',
            description:
              settings.hero_description ||
              'Explore football jerseys from iconic clubs and national teams, all in one collection.',
            image_url: settings.hero_image_url || '/images/banner-studio-rack.jpg',
            link_url: settings.hero_cta_url || '/products',
            sort_order: 1,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = effectiveSlides.length;

  useEffect(() => {
    if (activeIndex >= total) {
      setActiveIndex(0);
    }
  }, [activeIndex, total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || paused) return;
    const timer = window.setInterval(goNext, AUTO_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [total, paused, goNext]);

  const activeSlide = effectiveSlides[activeIndex] ?? effectiveSlides[0];

  return (
    <section className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <div
        className="group relative flex min-h-[300px] items-center overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#171717] sm:min-h-[420px] lg:h-[540px]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        aria-roledescription="carousel"
        aria-label="Featured editorial banners"
      >
        {/* Multi-image slides with smooth crossfade */}
        {effectiveSlides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              <SafeImage
                src={slide.image_url}
                alt={slide.headline}
                loading={idx === 0 ? 'eager' : 'lazy'}
                fallbackVariant="banner"
                className="h-full w-full object-cover object-[72%_center] sm:object-[center_45%]"
              />
            </div>
          );
        })}

        {/* Subtle dark gradient scrim for crisp text legibility without flat color blocks */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />

        {/* Editorial text only (no colored buttons) */}
        <div className="relative z-10 max-w-lg px-6 py-12 sm:px-10 sm:py-16 lg:px-14">
          {activeSlide.link_url ? (
            <Link to={activeSlide.link_url} className="block focus:outline-none">
              {activeSlide.eyebrow && (
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/80 drop-shadow-xs">
                  {activeSlide.eyebrow}
                </p>
              )}
              <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
                {activeSlide.headline}
              </h1>
              {activeSlide.description && (
                <p className="mt-3.5 text-sm leading-relaxed text-white/90 drop-shadow-xs sm:text-[15px]">
                  {activeSlide.description}
                </p>
              )}
            </Link>
          ) : (
            <div>
              {activeSlide.eyebrow && (
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/80 drop-shadow-xs">
                  {activeSlide.eyebrow}
                </p>
              )}
              <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
                {activeSlide.headline}
              </h1>
              {activeSlide.description && (
                <p className="mt-3.5 text-sm leading-relaxed text-white/90 drop-shadow-xs sm:text-[15px]">
                  {activeSlide.description}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Minimalist Carousel Controls */}
        {total > 1 && (
          <>
            <div className="absolute bottom-5 left-6 z-20 flex items-center gap-2 sm:left-10 lg:left-14">
              {effectiveSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to banner slide ${idx + 1}`}
                  aria-current={idx === activeIndex ? 'true' : undefined}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? 'w-7 bg-white'
                      : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>

            <div className="absolute bottom-4 right-5 z-20 flex items-center gap-1.5 sm:right-8">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous banner"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-xs transition-colors hover:bg-black/45"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next banner"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-xs transition-colors hover:bg-black/45"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
