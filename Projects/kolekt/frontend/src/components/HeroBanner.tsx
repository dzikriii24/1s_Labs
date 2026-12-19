import { SafeImage } from './SafeImage';
import type { SiteSettings } from '../types/catalog';

interface HeroBannerProps {
  settings: SiteSettings;
}

export function HeroBanner({ settings }: HeroBannerProps) {
  const eyebrow = settings.hero_eyebrow || 'Football Jersey Archive';
  const headline = settings.hero_headline || 'Your Club. Your Colors.';
  const description =
    settings.hero_description ||
    'Explore football jerseys from iconic clubs and national teams, all in one collection.';
  const imageUrl = settings.hero_image_url || '/images/hero-editorial.jpg';

  return (
    <section className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <div className="relative flex min-h-[300px] items-center overflow-hidden rounded-2xl border border-[#EAEAEA] sm:min-h-[380px] lg:min-h-[460px]">
        {/* Full-bleed banner photography */}
        <SafeImage
          src={imageUrl}
          alt={headline}
          loading="eager"
          fallbackVariant="banner"
          className="absolute inset-0 h-full w-full object-cover object-[72%_center] sm:object-center"
        />

        {/* Clean editorial text only, no color accents or button overlays */}
        <div className="relative z-10 max-w-md px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#525252]">
            {eyebrow}
          </p>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl lg:text-[44px] lg:leading-[1.1]">
            {headline}
          </h1>
          <p className="mt-3.5 text-sm leading-relaxed text-[#404040] sm:text-[15px]">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
