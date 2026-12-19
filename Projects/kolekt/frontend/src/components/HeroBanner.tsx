import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCms } from '../contexts/SettingsContext';
import { SafeImage } from './SafeImage';
import type { HeroBannerSlide, SiteSettings } from '../types/catalog';

interface HeroBannerProps {
  settings: SiteSettings;
  slides?: HeroBannerSlide[];
}

export function HeroBanner({ settings, slides }: HeroBannerProps) {
  const { bannerSettings, theme } = useCms();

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
    if (activeIndex >= total) setActiveIndex(0);
  }, [activeIndex, total]);

  const goNext = useCallback(() => setActiveIndex((prev) => (prev + 1) % total), [total]);
  const goPrev = useCallback(() => setActiveIndex((prev) => (prev - 1 + total) % total), [total]);

  const autoplay = bannerSettings.autoplay !== false;
  const intervalMs = Math.max(1500, Number(bannerSettings.interval_ms) || 5000);

  useEffect(() => {
    if (total <= 1 || paused || !autoplay) return;
    const timer = window.setInterval(goNext, intervalMs);
    return () => window.clearInterval(timer);
  }, [total, paused, autoplay, intervalMs, goNext]);

  const activeSlide = effectiveSlides[activeIndex] ?? effectiveSlides[0];
  const overlayOpacity = Math.max(0, Math.min(100, activeSlide.overlay_opacity ?? 75)) / 100;
  const showOverlay = activeSlide.show_overlay !== false;
  const alignClass =
    activeSlide.text_align === 'center'
      ? 'mx-auto text-center items-center'
      : activeSlide.text_align === 'right'
        ? 'ml-auto text-right items-end'
        : 'text-left items-start';

  return (
    <section
      className="mx-auto px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8"
      style={{ maxWidth: theme.max_width || '1280px' }}
    >
      <div
        className="group relative flex min-h-[300px] items-center overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#171717] sm:min-h-[420px] lg:h-[540px]"
        style={
          activeSlide.banner_height && activeSlide.banner_height !== '540px'
            ? { height: activeSlide.banner_height }
            : undefined
        }
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        aria-roledescription="carousel"
        aria-label="Featured editorial banners"
      >
        {effectiveSlides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const pos = slide.image_position || 'center 45%';
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              {slide.mobile_image_url ? (
                <>
                  <SafeImage
                    src={slide.mobile_image_url}
                    alt={slide.headline}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    fallbackVariant="banner"
                    className="h-full w-full object-cover sm:hidden"
                  />
                  <SafeImage
                    src={slide.image_url}
                    alt={slide.headline}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    fallbackVariant="banner"
                    style={{ objectPosition: pos }}
                    className="hidden h-full w-full object-cover sm:block"
                  />
                </>
              ) : (
                <SafeImage
                  src={slide.image_url}
                  alt={slide.headline}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fallbackVariant="banner"
                  className="h-full w-full object-cover object-[72%_center] sm:object-[center_45%]"
                  style={slide.image_position && slide.image_position !== 'center 45%' ? { objectPosition: pos } : undefined}
                />
              )}
            </div>
          );
        })}

        {showOverlay && (
          <>
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `linear-gradient(to right, rgba(0,0,0,${overlayOpacity}) 0%, rgba(0,0,0,${overlayOpacity * 0.45}) 55%, rgba(0,0,0,0) 100%)`,
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `linear-gradient(to top, rgba(0,0,0,${overlayOpacity * 0.6}) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.1) 100%)`,
              }}
            />
          </>
        )}

        {showOverlay && (
          <div className={`relative z-10 flex w-full max-w-lg flex-col px-6 py-12 sm:px-10 sm:py-16 lg:px-14 ${alignClass}`}>
            {activeSlide.link_url && !activeSlide.cta_label ? (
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
                {activeSlide.cta_label && activeSlide.link_url && (
                  <Link
                    to={activeSlide.link_url}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#EAEAEA]"
                  >
                    {activeSlide.cta_label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            )}
          </div>
        )}

        {/* Controls hidden automatically when only 1 active banner exists */}
        {total > 1 && (
          <>
            {bannerSettings.show_indicators !== false && (
              <div className="absolute bottom-5 left-6 z-20 flex items-center gap-2 sm:left-10 lg:left-14">
                {effectiveSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Go to banner slide ${idx + 1}`}
                    aria-current={idx === activeIndex ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeIndex ? 'w-7 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                ))}
              </div>
            )}

            {bannerSettings.show_arrows !== false && (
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
            )}
          </>
        )}
      </div>
    </section>
  );
}
