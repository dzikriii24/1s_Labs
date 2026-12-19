import { ExternalLink, Globe, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { useSiteSettings } from '../contexts/SettingsContext';
import { isValidExternalUrl } from '../utils/format';

export function ContactPage() {
  useSeo({
    title: 'Contact',
    description: 'Get in touch with the KOLEKT and 1sLabs team regarding catalog listings or partnerships.',
  });

  const settings = useSiteSettings();
  const whatsappDigits = (settings.contact_whatsapp || '').replace(/[^\d]/g, '');
  const hasWhatsapp = whatsappDigits.length >= 8;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Contact</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
          Get in touch
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#525252] sm:text-base">
          Have a question about KOLEKT, want to showcase your brand or product collection, or need to reach
          the 1sLabs team? Use any of our available channels below.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {settings.contact_email && (
          <a
            href={`mailto:${settings.contact_email}`}
            className="group rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-6 transition-colors hover:border-[#171717] hover:bg-white"
          >
            <Mail className="h-5 w-5 text-[#171717] stroke-[1.6]" />
            <h2 className="mt-4 text-sm font-semibold text-[#171717]">Email</h2>
            <p className="mt-1 text-sm text-[#737373] group-hover:text-[#171717]">
              {settings.contact_email}
            </p>
          </a>
        )}

        {hasWhatsapp && (
          <a
            href={`https://wa.me/${whatsappDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-6 transition-colors hover:border-[#171717] hover:bg-white"
          >
            <MessageCircle className="h-5 w-5 text-[#171717] stroke-[1.6]" />
            <h2 className="mt-4 text-sm font-semibold text-[#171717]">WhatsApp</h2>
            <p className="mt-1 inline-flex items-center gap-1 text-sm text-[#737373] group-hover:text-[#171717]">
              Start a conversation
              <ExternalLink className="h-3.5 w-3.5" />
            </p>
          </a>
        )}

        {isValidExternalUrl(settings.contact_instagram) && (
          <a
            href={settings.contact_instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-6 transition-colors hover:border-[#171717] hover:bg-white"
          >
            <Globe className="h-5 w-5 text-[#171717] stroke-[1.6]" />
            <h2 className="mt-4 text-sm font-semibold text-[#171717]">Instagram</h2>
            <p className="mt-1 inline-flex items-center gap-1 text-sm text-[#737373] group-hover:text-[#171717]">
              @1slabs
              <ExternalLink className="h-3.5 w-3.5" />
            </p>
          </a>
        )}

        {isValidExternalUrl(settings.contact_website) && (
          <a
            href={settings.contact_website}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-6 transition-colors hover:border-[#171717] hover:bg-white"
          >
            <Globe className="h-5 w-5 text-[#171717] stroke-[1.6]" />
            <h2 className="mt-4 text-sm font-semibold text-[#171717]">1sLabs Website</h2>
            <p className="mt-1 inline-flex items-center gap-1 text-sm text-[#737373] group-hover:text-[#171717]">
              1slabs.my.id
              <ExternalLink className="h-3.5 w-3.5" />
            </p>
          </a>
        )}

        {settings.contact_location && (
          <div className="rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-6">
            <MapPin className="h-5 w-5 text-[#171717] stroke-[1.6]" />
            <h2 className="mt-4 text-sm font-semibold text-[#171717]">Location</h2>
            <p className="mt-1 text-sm text-[#737373]">{settings.contact_location}</p>
          </div>
        )}
      </div>
    </div>
  );
}

