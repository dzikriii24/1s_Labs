import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useCms } from '../contexts/SettingsContext';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { theme, features, previewMode } = useCms();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: theme.bg_color || '#FFFFFF',
        color: theme.text_primary_color || '#171717',
      }}
    >
      {previewMode && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs font-medium text-amber-900">
          Preview Mode — Viewing unpublished CMS draft configuration (visible to authenticated admins only).
        </div>
      )}
      <Navbar />
      <main className="flex-1">{children}</main>
      {features.footer_enabled !== false && <Footer />}
    </div>
  );
}
