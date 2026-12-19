import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useCmsConfig } from '../components/useCmsConfig';
import type { CmsThemeConfig } from '../types';
import {
  AdminLoading,
  AdminPageHeader,
  btnSecondary,
  CmsSaveBar,
  ColorField,
  FormField,
  SectionCard,
  SelectInput,
  TextInput,
} from '../components/AdminUI';
import { PreviewDrawer } from '../components/PreviewDrawer';

export const DEFAULT_THEME: CmsThemeConfig = {
  preset: 'kolekt-default',
  primary_color: '#171717',
  secondary_color: '#525252',
  accent_color: '#18181B',
  bg_color: '#FFFFFF',
  section_bg_color: '#F8F8F8',
  card_bg_color: '#FFFFFF',
  text_primary_color: '#171717',
  text_secondary_color: '#737373',
  border_color: '#EAEAEA',
  navbar_bg_color: '#FFFFFF',
  footer_bg_color: '#F8F8F8',
  footer_text_color: '#737373',
  button_bg_color: '#171717',
  button_text_color: '#FFFFFF',
  link_color: '#171717',
  font_family: 'Inter',
  heading_font_family: 'Inter',
  body_font_size: '14px',
  heading_size_scale: 1,
  heading_weight: '700',
  body_weight: '400',
  line_height: '1.5',
  max_width: '1280px',
  section_spacing: '80px',
  card_spacing: '24px',
  card_radius: '12px',
  button_radius: '8px',
  image_radius: '12px',
  navbar_height: '64px',
  product_grid_columns: 4,
  category_grid_columns: 4,
  club_grid_columns: 7,
};

const THEME_PRESETS: { id: string; label: string; desc: string; patch: Partial<CmsThemeConfig> }[] = [
  {
    id: 'kolekt-default',
    label: 'KOLEKT Default',
    desc: 'Approved 1sLabs monochrome crisp white aesthetic.',
    patch: { ...DEFAULT_THEME },
  },
  {
    id: 'minimal-light',
    label: 'Minimal Light',
    desc: 'Ultra-clean pure white surfaces with soft hairline borders.',
    patch: {
      preset: 'minimal-light',
      bg_color: '#FFFFFF',
      section_bg_color: '#FAFAFA',
      card_bg_color: '#FFFFFF',
      primary_color: '#0A0A0A',
      secondary_color: '#525252',
      accent_color: '#0A0A0A',
      text_primary_color: '#0A0A0A',
      text_secondary_color: '#737373',
      border_color: '#E5E5E5',
      navbar_bg_color: '#FFFFFF',
      footer_bg_color: '#FFFFFF',
      footer_text_color: '#737373',
      button_bg_color: '#0A0A0A',
      button_text_color: '#FFFFFF',
      link_color: '#0A0A0A',
      card_radius: '8px',
      button_radius: '6px',
    },
  },
  {
    id: 'editorial',
    label: 'Editorial',
    desc: 'Warm gallery paper tones with soft archival contrast.',
    patch: {
      preset: 'editorial',
      bg_color: '#FAF9F6',
      section_bg_color: '#F3F1EC',
      card_bg_color: '#FFFFFF',
      primary_color: '#1C1917',
      secondary_color: '#57534E',
      accent_color: '#292524',
      text_primary_color: '#1C1917',
      text_secondary_color: '#78716C',
      border_color: '#E7E5E4',
      navbar_bg_color: '#FAF9F6',
      footer_bg_color: '#F3F1EC',
      footer_text_color: '#57534E',
      button_bg_color: '#1C1917',
      button_text_color: '#FAF9F6',
      link_color: '#1C1917',
      card_radius: '4px',
      button_radius: '4px',
    },
  },
  {
    id: 'dark',
    label: 'Dark',
    desc: 'High-contrast obsidian surfaces and sharp monochrome type.',
    patch: {
      preset: 'dark',
      bg_color: '#0A0A0A',
      section_bg_color: '#141414',
      card_bg_color: '#171717',
      primary_color: '#FAFAFA',
      secondary_color: '#D4D4D4',
      accent_color: '#FFFFFF',
      text_primary_color: '#FAFAFA',
      text_secondary_color: '#A3A3A3',
      border_color: '#262626',
      navbar_bg_color: '#0A0A0A',
      footer_bg_color: '#111111',
      footer_text_color: '#A3A3A3',
      button_bg_color: '#FFFFFF',
      button_text_color: '#0A0A0A',
      link_color: '#FAFAFA',
    },
  },
  {
    id: 'neutral',
    label: 'Neutral Slate',
    desc: 'Balanced cool slate surfaces with rounded cards.',
    patch: {
      preset: 'neutral',
      bg_color: '#F8FAFC',
      section_bg_color: '#F1F5F9',
      card_bg_color: '#FFFFFF',
      primary_color: '#0F172A',
      secondary_color: '#475569',
      accent_color: '#1E293B',
      text_primary_color: '#0F172A',
      text_secondary_color: '#64748B',
      border_color: '#E2E8F0',
      navbar_bg_color: '#FFFFFF',
      footer_bg_color: '#F1F5F9',
      footer_text_color: '#64748B',
      button_bg_color: '#0F172A',
      button_text_color: '#FFFFFF',
      link_color: '#0F172A',
      card_radius: '14px',
    },
  },
];

export function ThemeAppearancePage() {
  const { value, setValue, hasDraft, dirty, loading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('theme', DEFAULT_THEME);
  const [previewOpen, setPreviewOpen] = useState(false);

  if (loading) return <AdminLoading label="Loading theme tokens..." />;

  const setToken = <K extends keyof CmsThemeConfig>(k: K, v: CmsThemeConfig[K]) => {
    setValue((prev) => ({ ...prev, [k]: v }));
  };

  return (
    <div>
      <AdminPageHeader
        title="Theme & Appearance"
        description="Customize public colors, typography, and layout design tokens with draft & live preview support."
        actions={
          <>
            <button type="button" onClick={() => setValue({ ...DEFAULT_THEME })} className={btnSecondary}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Default
            </button>
            <CmsSaveBar
              hasDraft={hasDraft}
              dirty={dirty}
              saving={saving}
              publishing={publishing}
              onSaveDraft={() => saveDraft()}
              onPublish={() => publish('Theme updated')}
              onDiscard={discard}
              onPreview={() => setPreviewOpen(true)}
            />
          </>
        }
      />

      <div className="space-y-6">
        {/* Presets */}
        <SectionCard title="Theme Presets" description="Click any preset to apply its palette into your draft.">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {THEME_PRESETS.map((p) => {
              const active = value.preset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setValue((prev) => ({ ...prev, ...p.patch }))}
                  className={`rounded-xl border p-3.5 text-left transition-all ${
                    active ? 'border-[#171717] bg-[#F8F8F8]' : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4]'
                  }`}
                >
                  <div className="mb-2.5 flex items-center gap-1.5">
                    <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: p.patch.bg_color }} />
                    <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: p.patch.section_bg_color }} />
                    <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: p.patch.primary_color }} />
                  </div>
                  <p className="text-xs font-semibold text-[#171717]">{p.label}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#737373]">{p.desc}</p>
                </button>
              );
            })}
          </div>
        </SectionCard>

        {/* Live Miniature Swatch Preview */}
        <SectionCard title="Live Token Preview">
          <div
            className="rounded-xl border p-5 transition-colors"
            style={{
              backgroundColor: value.bg_color,
              borderColor: value.border_color,
              color: value.text_primary_color,
              fontFamily: value.font_family,
            }}
          >
            <div className="mb-4 flex items-center justify-between border-b pb-3" style={{ borderColor: value.border_color, backgroundColor: value.navbar_bg_color }}>
              <span className="text-sm font-bold" style={{ color: value.primary_color }}>KOLEKT Preview</span>
              <span className="text-xs" style={{ color: value.link_color }}>Catalog · Clubs · Contact</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="p-4" style={{ backgroundColor: value.section_bg_color, borderRadius: value.card_radius }}>
                <p className="text-xs font-semibold" style={{ color: value.text_primary_color }}>Section Container</p>
                <p className="mt-1 text-[11px]" style={{ color: value.text_secondary_color }}>
                  Secondary muted text preview using {value.font_family}.
                </p>
                <button
                  type="button"
                  className="mt-3 px-3 py-1.5 text-xs font-medium"
                  style={{
                    backgroundColor: value.button_bg_color,
                    color: value.button_text_color,
                    borderRadius: value.button_radius,
                  }}
                >
                  Primary Button
                </button>
              </div>
              <div
                className="border p-4 sm:col-span-2"
                style={{
                  backgroundColor: value.card_bg_color,
                  borderColor: value.border_color,
                  borderRadius: value.card_radius,
                }}
              >
                <p className="text-sm" style={{ fontWeight: Number(value.heading_weight) || 700, fontFamily: value.heading_font_family }}>
                  Product Card Surface
                </p>
                <p className="mt-1 text-xs" style={{ color: value.text_secondary_color }}>
                  Max Width: {value.max_width} · Section Spacing: {value.section_spacing} · Radius: {value.card_radius}
                </p>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Colors */}
        <SectionCard title="Color Palette">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
            <ColorField label="Primary Color" value={value.primary_color} onChange={(v) => setToken('primary_color', v)} />
            <ColorField label="Secondary Color" value={value.secondary_color} onChange={(v) => setToken('secondary_color', v)} />
            <ColorField label="Accent Color" value={value.accent_color} onChange={(v) => setToken('accent_color', v)} />
            <ColorField label="Website Background" value={value.bg_color} onChange={(v) => setToken('bg_color', v)} />
            <ColorField label="Section Background" value={value.section_bg_color} onChange={(v) => setToken('section_bg_color', v)} />
            <ColorField label="Card Background" value={value.card_bg_color} onChange={(v) => setToken('card_bg_color', v)} />
            <ColorField label="Primary Text" value={value.text_primary_color} onChange={(v) => setToken('text_primary_color', v)} />
            <ColorField label="Secondary Text" value={value.text_secondary_color} onChange={(v) => setToken('text_secondary_color', v)} />
            <ColorField label="Border Color" value={value.border_color} onChange={(v) => setToken('border_color', v)} />
            <ColorField label="Navbar Background" value={value.navbar_bg_color} onChange={(v) => setToken('navbar_bg_color', v)} />
            <ColorField label="Footer Background" value={value.footer_bg_color} onChange={(v) => setToken('footer_bg_color', v)} />
            <ColorField label="Footer Text" value={value.footer_text_color} onChange={(v) => setToken('footer_text_color', v)} />
            <ColorField label="Button Background" value={value.button_bg_color} onChange={(v) => setToken('button_bg_color', v)} />
            <ColorField label="Button Text" value={value.button_text_color} onChange={(v) => setToken('button_text_color', v)} />
            <ColorField label="Link Color" value={value.link_color} onChange={(v) => setToken('link_color', v)} />
          </div>
        </SectionCard>

        {/* Typography & Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SectionCard title="Typography">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Primary Font Family">
                <SelectInput value={value.font_family} onChange={(e) => setToken('font_family', e.target.value)}>
                  <option value="Inter">Inter (Default)</option>
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                  <option value="DM Sans">DM Sans</option>
                  <option value="Manrope">Manrope</option>
                  <option value="system-ui">System Sans</option>
                </SelectInput>
              </FormField>
              <FormField label="Heading Font Family">
                <SelectInput value={value.heading_font_family} onChange={(e) => setToken('heading_font_family', e.target.value)}>
                  <option value="Inter">Inter (Default)</option>
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                  <option value="DM Sans">DM Sans</option>
                  <option value="Manrope">Manrope</option>
                  <option value="Georgia, serif">Editorial Serif</option>
                </SelectInput>
              </FormField>
              <FormField label="Body Font Size">
                <TextInput value={value.body_font_size} onChange={(e) => setToken('body_font_size', e.target.value)} placeholder="14px" />
              </FormField>
              <FormField label="Line Height">
                <TextInput value={value.line_height} onChange={(e) => setToken('line_height', e.target.value)} placeholder="1.5" />
              </FormField>
              <FormField label="Heading Weight">
                <SelectInput value={value.heading_weight} onChange={(e) => setToken('heading_weight', e.target.value)}>
                  <option value="600">600 SemiBold</option>
                  <option value="700">700 Bold</option>
                  <option value="800">800 ExtraBold</option>
                </SelectInput>
              </FormField>
              <FormField label="Body Weight">
                <SelectInput value={value.body_weight} onChange={(e) => setToken('body_weight', e.target.value)}>
                  <option value="400">400 Regular</option>
                  <option value="500">500 Medium</option>
                </SelectInput>
              </FormField>
            </div>
          </SectionCard>

          <SectionCard title="Layout & Grid Tokens">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Max Content Width">
                <SelectInput value={value.max_width} onChange={(e) => setToken('max_width', e.target.value)}>
                  <option value="1152px">1152px (Compact)</option>
                  <option value="1280px">1280px (Default)</option>
                  <option value="1440px">1440px (Wide)</option>
                </SelectInput>
              </FormField>
              <FormField label="Navbar Height">
                <SelectInput value={value.navbar_height} onChange={(e) => setToken('navbar_height', e.target.value)}>
                  <option value="56px">56px</option>
                  <option value="64px">64px (Default)</option>
                  <option value="72px">72px</option>
                </SelectInput>
              </FormField>
              <FormField label="Section Spacing">
                <TextInput value={value.section_spacing} onChange={(e) => setToken('section_spacing', e.target.value)} placeholder="80px" />
              </FormField>
              <FormField label="Card Grid Gap">
                <TextInput value={value.card_spacing} onChange={(e) => setToken('card_spacing', e.target.value)} placeholder="24px" />
              </FormField>
              <FormField label="Card Border Radius">
                <TextInput value={value.card_radius} onChange={(e) => setToken('card_radius', e.target.value)} placeholder="12px" />
              </FormField>
              <FormField label="Button Border Radius">
                <TextInput value={value.button_radius} onChange={(e) => setToken('button_radius', e.target.value)} placeholder="8px" />
              </FormField>
              <FormField label="Image Border Radius">
                <TextInput value={value.image_radius} onChange={(e) => setToken('image_radius', e.target.value)} placeholder="12px" />
              </FormField>
              <FormField label="Default Product Grid Columns">
                <SelectInput value={String(value.product_grid_columns)} onChange={(e) => setToken('product_grid_columns', Number(e.target.value))}>
                  <option value="3">3 Columns</option>
                  <option value="4">4 Columns (Default)</option>
                </SelectInput>
              </FormField>
              <FormField label="Category Grid Columns">
                <SelectInput value={String(value.category_grid_columns)} onChange={(e) => setToken('category_grid_columns', Number(e.target.value))}>
                  <option value="3">3 Columns</option>
                  <option value="4">4 Columns (Default)</option>
                </SelectInput>
              </FormField>
              <FormField label="Homepage Club Grid Columns">
                <SelectInput value={String(value.club_grid_columns)} onChange={(e) => setToken('club_grid_columns', Number(e.target.value))}>
                  <option value="5">5 Columns</option>
                  <option value="6">6 Columns</option>
                  <option value="7">7 Columns (Default)</option>
                </SelectInput>
              </FormField>
            </div>
          </SectionCard>
        </div>
      </div>

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} path="/" />
    </div>
  );
}
