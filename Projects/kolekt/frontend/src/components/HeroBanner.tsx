import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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
  const ctaLabel = settings.hero_cta_label || 'Explore Jerseys';
  const ctaUrl = settings.hero_cta_url || '/products';
  const imageUrl = settings.hero_image_url || '/images/hero-editorial.jpg';

  return (
    <section className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F5F3EF]">
        <div className="grid grid-cols-1 items-center lg:grid-cols-12">
          {/* Editorial Copy */}
          <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-14 lg:col-span-5 lg:py-16 lg:pl-12 lg:pr-6">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">
              {eyebrow}
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              {headline}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#525252] sm:text-[15px]">
              {description}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={ctaUrl}
                className="inline-flex items-center gap-2 rounded-lg bg-[#171717] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#333333]"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/clubs"
                className="inline-flex items-center gap-2 rounded-lg border border-[#DCDCDC] bg-white/80 px-5 py-2.5 text-sm font-medium text-[#171717] backdrop-blur-xs transition-colors hover:border-[#171717] hover:bg-white"
              >
                Browse Clubs
              </Link>
            </div>
          </div>

          {/* Editorial Photography */}
          <div className="relative aspect-[16/10] w-full overflow-hidden lg:col-span-7 lg:aspect-auto lg:h-[430px]">
            <SafeImage
              src={imageUrl}
              alt={headline}
              loading="eager"
              fallbackVariant="banner"
              className="h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-16 bg-gradient-to-r from-[#F5F3EF] to-transparent lg:block" />
          </div>
        </div>
      </div>
    </section>
  );
}

