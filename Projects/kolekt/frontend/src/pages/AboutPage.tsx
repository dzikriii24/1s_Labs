import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';

export function AboutPage() {
  useSeo({
    title: 'About KOLEKT',
    description:
      'KOLEKT is a modern digital product catalog platform by 1sLabs, designed for clean, distraction-free visual product discovery.',
  });

  const principles = [
    {
      title: 'Catalog First, Not Cluttered Marketplace',
      body: 'KOLEKT focuses on helping visitors discover, compare, and inspect products with clarity—free of noisy popups, crowded checkout flows, or distracting banners.',
    },
    {
      title: 'Starting with Football Jerseys',
      body: 'Our initial release highlights iconic international football clubs and national teams—organized cleanly by club, season, kit edition, and manufacturer.',
    },
    {
      title: 'Built for Universal Physical Products',
      body: 'Behind the football jersey collection lies a flexible catalog architecture supporting dynamic product attributes for apparel, fragrance, accessories, furniture, and lifestyle goods.',
    },
    {
      title: 'Verified Content & Transparent Provenance',
      body: 'Every image record tracks source attribution and usage permission status, while product listings distinguish official merchandise, licensed releases, and archival references honestly.',
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">About</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
          A better way to showcase your products.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#525252]">
          KOLEKT is a modern digital product catalog platform built by{' '}
          <span className="font-medium text-[#171717]">1sLabs</span>. Designed around restraint, structured
          typography, and clean visual hierarchy, KOLEKT gives physical products the editorial presentation
          they deserve.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {principles.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-6 sm:p-8"
          >
            <h2 className="text-base font-semibold tracking-tight text-[#171717]">{item.title}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#737373]">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-[#EAEAEA] pt-8">
        <Link
          to="/clubs"
          className="inline-flex items-center gap-2 rounded-lg bg-[#171717] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#333333]"
        >
          Explore Football Clubs
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-5 py-2.5 text-sm font-medium text-[#171717] transition-colors hover:border-[#171717]"
        >
          Contact 1sLabs
        </Link>
      </div>
    </div>
  );
}

