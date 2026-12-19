import { Link } from 'react-router-dom';
import { useCms } from '../contexts/SettingsContext';
import { isValidExternalUrl } from '../utils/format';

export function Footer() {
  const { footer, identity, contact, features, theme } = useCms();
  if (footer.enabled === false) return null;

  const year = new Date().getFullYear();
  const bg = footer.bg_color || theme.footer_bg_color || '#F8F8F8';
  const textCol = footer.text_color || theme.footer_text_color || '#737373';

  const activeColumns = (footer.columns || []).filter((c) => c.enabled !== false);
  const socialLinks: { label: string; url: string }[] = [];
  if (features.social_links_enabled !== false && footer.show_social_links !== false) {
    if (contact.instagram_enabled && isValidExternalUrl(contact.instagram_url)) {
      socialLinks.push({ label: 'Instagram', url: contact.instagram_url });
    }
    if (contact.tiktok_enabled && isValidExternalUrl(contact.tiktok_url)) {
      socialLinks.push({ label: 'TikTok', url: contact.tiktok_url });
    }
    if (contact.facebook_enabled && isValidExternalUrl(contact.facebook_url)) {
      socialLinks.push({ label: 'Facebook', url: contact.facebook_url });
    }
    if (contact.youtube_enabled && isValidExternalUrl(contact.youtube_url)) {
      socialLinks.push({ label: 'YouTube', url: contact.youtube_url });
    }
    if (contact.linkedin_enabled && isValidExternalUrl(contact.linkedin_url)) {
      socialLinks.push({ label: 'LinkedIn', url: contact.linkedin_url });
    }
    if (contact.pinterest_enabled && isValidExternalUrl(contact.pinterest_url)) {
      socialLinks.push({ label: 'Pinterest', url: contact.pinterest_url });
    }
  }

  return (
    <footer
      className="border-t"
      style={{
        backgroundColor: bg,
        borderColor: theme.border_color || '#EAEAEA',
        color: textCol,
      }}
    >
      <div
        className="mx-auto px-4 py-14 sm:px-6 lg:px-8"
        style={{ maxWidth: theme.max_width || '1280px' }}
      >
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            {footer.show_logo !== false && (
              <Link to="/" className="inline-flex items-center">
                <img
                  src={identity.logo_main || '/images/logo-kolekt.png'}
                  alt={identity.site_name || 'KOLEKT'}
                  className="h-5 w-auto object-contain"
                />
              </Link>
            )}
            {footer.description && (
              <p className="mt-4 max-w-xs text-sm leading-relaxed" style={{ color: textCol }}>
                {footer.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            {activeColumns.map((col, idx) => {
              const isLast = idx === activeColumns.length - 1;
              return (
                <div key={col.id}>
                  <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: theme.text_primary_color || '#171717' }}>
                    {col.title}
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-sm" style={{ color: textCol }}>
                    {col.links.map((lnk, lIdx) => (
                      <li key={lIdx}>
                        {lnk.is_external || lnk.url.startsWith('http') ? (
                          <a
                            href={lnk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="transition-opacity hover:opacity-80"
                          >
                            {lnk.label}
                          </a>
                        ) : (
                          <Link to={lnk.url} className="transition-opacity hover:opacity-80">
                            {lnk.label}
                          </Link>
                        )}
                      </li>
                    ))}

                    {isLast && footer.show_contact_info !== false && contact.email_enabled !== false && contact.email && (
                      <li>
                        <a href={`mailto:${contact.email}`} className="transition-opacity hover:opacity-80">
                          {contact.email}
                        </a>
                      </li>
                    )}

                    {isLast &&
                      socialLinks.map((soc) => (
                        <li key={soc.label}>
                          <a
                            href={soc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="transition-opacity hover:opacity-80"
                          >
                            {soc.label}
                          </a>
                        </li>
                      ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        <div
          className="mt-12 flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center"
          style={{ borderColor: theme.border_color || '#EAEAEA', color: textCol }}
        >
          <p>&copy; {year} {footer.copyright_text || identity.copyright_text || 'KOLEKT. All rights reserved.'}</p>
          {(footer.powered_by_text || identity.powered_by_text) && (
            <p>
              Powered by{' '}
              <a
                href={footer.powered_by_url || identity.powered_by_url || 'https://1slabs.my.id'}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium transition-opacity hover:opacity-75"
                style={{ color: theme.text_primary_color || '#171717' }}
              >
                {footer.powered_by_text || identity.powered_by_text || '1sLabs'}
              </a>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
