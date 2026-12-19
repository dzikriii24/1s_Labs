import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { catalogApi } from '../services/api';
import type { SiteSettings } from '../types/catalog';

const DEFAULT_SETTINGS: SiteSettings = {
  platform_name: 'KOLEKT',
  platform_tagline: 'A better way to showcase your products.',
  platform_developer: '1sLabs',
  hero_eyebrow: 'Football Jersey Archive',
  hero_headline: 'Your Club. Your Colors.',
  hero_description: 'Explore football jerseys from iconic clubs and national teams, all in one collection.',
  hero_cta_label: 'Explore Jerseys',
  hero_cta_url: '/products',
  hero_image_url: '/images/hero-editorial.jpg',
};

const SettingsContext = createContext<SiteSettings>(DEFAULT_SETTINGS);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const controller = new AbortController();
    catalogApi
      .getSettings(controller.signal)
      .then((res) => {
        if (res.settings) {
          setSettings((prev) => ({ ...prev, ...res.settings }));
        }
      })
      .catch(() => {
        // Fallback to defaults silently if offline
      });
    return () => controller.abort();
  }, []);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSiteSettings(): SiteSettings {
  return useContext(SettingsContext);
}

