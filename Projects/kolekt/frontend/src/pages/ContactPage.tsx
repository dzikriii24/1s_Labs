import { useState } from 'react';
import {
  ArrowUpRight,
  CalendarCheck,
  Check,
  Clock,
  Copy,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Store,
} from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { useCms } from '../contexts/SettingsContext';
import { formatWhatsAppDisplay, isValidExternalUrl } from '../utils/format';

export function ContactPage() {
  const { contact, settings, features, pages } = useCms();
  const pageMeta = pages.contact;

  useSeo({
    title: pageMeta?.seo_title || 'Contact & Store',
    description:
      pageMeta?.seo_description ||
      'Get in touch with KOLEKT and 1sLabs via WhatsApp, email, or visit our Bandung offline store.',
  });

  const [copiedEmail, setCopiedEmail] = useState(false);

  const whatsappRaw = (contact.whatsapp_number || settings.contact_whatsapp || '6285156296580').trim();
  const whatsappDigits = whatsappRaw.replace(/[^\d]/g, '');
  const hasWhatsapp =
    contact.whatsapp_enabled !== false && features.whatsapp_button_enabled !== false && whatsappDigits.length >= 8;
  const waGreeting = contact.whatsapp_default_message || 'Halo tim KOLEKT (1sLabs), saya ingin bertanya mengenai katalog jersey.';

  const email = (contact.email || settings.contact_email || '').trim();
  const hasEmail = contact.email_enabled !== false && Boolean(email);
  const hasInstagram =
    contact.instagram_enabled !== false &&
    features.social_links_enabled !== false &&
    isValidExternalUrl(contact.instagram_url || settings.contact_instagram);
  const hasWebsite =
    contact.website_enabled !== false && isValidExternalUrl(contact.website_url || settings.contact_website);

  const storeEnabled = contact.store_enabled !== false;
  const storeName = contact.store_name || settings.store_name || 'KOLEKT Studio — 1sLabs';
  const storeAddress = contact.store_address || settings.store_address || settings.contact_location || 'Bandung, Jawa Barat, Indonesia';
  const storeHours = contact.store_hours || settings.store_hours || 'Mon – Sat, 10:00 – 20:00 WIB';
  const storeNote =
    contact.store_appointment_note ||
    settings.store_appointment_note ||
    'Coordinate via WhatsApp before visiting so our team can prepare the jerseys you want to inspect.';
  const mapQuery = contact.store_map_query || settings.store_map_query || 'Bandung, West Java, Indonesia';
  const mapsExternalUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
  const quickTopics = contact.quick_topics || [];

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <div className="max-w-2xl">
        <span className="inline-flex items-center rounded-full border border-[#EAEAEA] bg-[#F8F8F8] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#525252]">
          Contact &amp; Store
        </span>
        <h1 className="mt-3.5 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
          {pageMeta?.title || 'Get in touch with KOLEKT.'}
        </h1>
        <p className="mt-3.5 text-sm leading-relaxed text-[#525252] sm:text-base">
          {contact.description ||
            pageMeta?.description ||
            'Need sizing advice, want to order a specific jersey, or planning to visit our Bandung studio? Reach the 1sLabs team directly through any channel below.'}
        </p>
      </div>

      {/* Direct Contact Channels */}
      <section className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {hasWhatsapp && (
          <a
            href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(waGreeting)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-2xl border border-[#171717] bg-[#171717] p-6 text-white transition-colors hover:bg-[#262626]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                <MessageCircle className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-white/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
            </div>
            <div className="mt-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-white/60">
                Direct Order &amp; Support
              </p>
              <h2 className="mt-1 text-base font-semibold">WhatsApp</h2>
              <p className="mt-1 text-xs text-white/80">{formatWhatsAppDisplay(whatsappDigits)}</p>
            </div>
          </a>
        )}

        {hasEmail && (
        <div className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-6 transition-colors hover:border-[#D4D4D4] hover:bg-[#F8F8F8]">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] text-[#171717]">
              <Mail className="h-5 w-5 stroke-[1.6]" />
            </div>
            <button
              type="button"
              onClick={copyEmail}
              aria-label="Copy email address"
              className="inline-flex items-center gap-1 rounded-full border border-[#EAEAEA] bg-white px-2.5 py-1 text-[11px] font-medium text-[#525252] transition-colors hover:border-[#171717] hover:text-[#171717]"
            >
              {copiedEmail ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copiedEmail ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="mt-6">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#737373]">
              Inquiries &amp; Partnerships
            </p>
            <h2 className="mt-1 text-base font-semibold text-[#171717]">Email</h2>
            <a
              href={`mailto:${email}`}
              className="mt-1 block truncate text-xs text-[#525252] hover:text-[#171717] hover:underline"
            >
              {email}
            </a>
          </div>
        </div>
        )}

        {hasInstagram && (
          <a
            href={contact.instagram_url || settings.contact_instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-6 transition-colors hover:border-[#D4D4D4] hover:bg-[#F8F8F8]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] text-[#171717]">
                <Globe className="h-5 w-5 stroke-[1.6]" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#A3A3A3] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#171717]" />
            </div>
            <div className="mt-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                Updates &amp; Lookbooks
              </p>
              <h2 className="mt-1 text-base font-semibold text-[#171717]">Instagram</h2>
              <p className="mt-1 text-xs text-[#525252]">{contact.instagram_label || '@1slabs.id'}</p>
            </div>
          </a>
        )}

        {hasWebsite && (
          <a
            href={contact.website_url || settings.contact_website}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-6 transition-colors hover:border-[#D4D4D4] hover:bg-[#F8F8F8]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] text-[#171717]">
                <Globe className="h-5 w-5 stroke-[1.6]" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#A3A3A3] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#171717]" />
            </div>
            <div className="mt-6">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                Developer &amp; Platform
              </p>
              <h2 className="mt-1 text-base font-semibold text-[#171717]">1sLabs Website</h2>
              <p className="mt-1 text-xs text-[#525252]">{contact.website_label || '1slabs.my.id'}</p>
            </div>
          </a>
        )}
      </section>

      {/* Quick WhatsApp Topic Prompts */}
      {hasWhatsapp && quickTopics.length > 0 && (
        <section className="mt-6 rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8] px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-medium text-[#525252]">
              Quick WhatsApp templates:
            </span>
            <div className="flex flex-wrap gap-2">
              {quickTopics.map((topic) => (
                <a
                  key={topic.label}
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(topic.message)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
                >
                  <span>{topic.label}</span>
                  <ArrowUpRight className="h-3 w-3 text-[#737373]" />
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Offline Store & Visual Map Section */}
      {storeEnabled && (
      <section className="mt-14 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Offline Store Details */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-[#F8F8F8] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#525252]">
                <Store className="h-3.5 w-3.5" />
                Offline Store
              </div>

              <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#171717]">
                {storeName}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#737373]">{storeNote}</p>

              <dl className="mt-7 space-y-4 border-t border-[#EAEAEA] pt-6 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#171717]" />
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                      Address
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#171717]">{storeAddress}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#171717]" />
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                      Opening Hours
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#171717]">{storeHours}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#171717]" />
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                      Fitting &amp; Inspection
                    </dt>
                    <dd className="mt-0.5 text-xs leading-relaxed text-[#525252]">
                      In-person fabric inspection, sizing check, and direct pickup available by
                      appointment.
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              {hasWhatsapp && (
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    `Halo tim KOLEKT (1sLabs), saya ingin membuat janji kunjungan ke offline store (${storeAddress}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#171717] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#333333] sm:flex-none sm:text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  Book Visit
                </a>
              )}

              <a
                href={mapsExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 py-2.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717] sm:flex-none sm:text-sm"
              >
                <Navigation className="h-3.5 w-3.5" />
                Open in Google Maps
              </a>
            </div>
          </div>

          {/* Right: Visual Interactive Map */}
          <div className="relative min-h-[320px] border-t border-[#EAEAEA] bg-[#F3F3F3] lg:col-span-7 lg:min-h-[460px] lg:border-l lg:border-t-0">
            <iframe
              title="KOLEKT Offline Store Location Map"
              src={mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[320px] w-full border-0 grayscale contrast-[1.04] lg:min-h-[460px]"
            />

            {/* Floating Editorial Location Pin Card */}
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs">
              <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white/95 px-4 py-3 shadow-lg backdrop-blur-xs">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#171717]">{storeName}</p>
                  <p className="truncate text-[11px] text-[#737373]">{storeAddress}</p>
                </div>
                <a
                  href={mapsExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Get directions in Google Maps"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#171717] text-white transition-colors hover:bg-[#333333]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
