import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCmsConfig } from '../components/useCmsConfig';
import type { ContactConfig } from '../types';
import {
  AdminLoading,
  AdminPageHeader,
  btnDanger,
  btnSecondary,
  CmsSaveBar,
  FormField,
  SectionCard,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../components/AdminUI';
import { PreviewDrawer } from '../components/PreviewDrawer';

const DEFAULT_CONTACT: ContactConfig = {
  email: 'info@1slabs.my.id',
  email_enabled: true,
  whatsapp_number: '6285156296580',
  whatsapp_enabled: true,
  whatsapp_default_message: 'Halo tim KOLEKT (1sLabs), saya ingin bertanya mengenai katalog jersey.',
  instagram_url: 'https://instagram.com/1slabs.id',
  instagram_label: '@1slabs.id',
  instagram_enabled: true,
  tiktok_url: '',
  tiktok_enabled: false,
  facebook_url: '',
  facebook_enabled: false,
  youtube_url: '',
  youtube_enabled: false,
  linkedin_url: '',
  linkedin_enabled: false,
  pinterest_url: '',
  pinterest_enabled: false,
  website_url: 'https://1slabs.my.id',
  website_label: '1slabs.my.id',
  website_enabled: true,
  description: 'Need sizing advice, want to order a specific jersey, or planning to visit our Bandung studio? Reach the 1sLabs team directly through any channel below.',
  store_enabled: true,
  store_name: 'KOLEKT Studio — 1sLabs',
  store_address: 'Bandung, Jawa Barat, Indonesia',
  store_hours: 'Mon – Sat, 10:00 – 20:00 WIB',
  store_appointment_note: 'Coordinate via WhatsApp before visiting so our team can prepare the jerseys you want to inspect.',
  store_map_query: 'Bandung, West Java, Indonesia',
  quick_topics: [],
};

export function ContactSettingsPage() {
  const { value, setValue, hasDraft, dirty, loading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('contact_settings', DEFAULT_CONTACT);
  const [previewOpen, setPreviewOpen] = useState(false);

  if (loading) return <AdminLoading label="Loading contact & store settings..." />;

  const setField = <K extends keyof ContactConfig>(k: K, v: ContactConfig[K]) => {
    setValue((p) => ({ ...p, [k]: v }));
  };

  return (
    <div>
      <AdminPageHeader
        title="Contact, Social & Offline Store"
        description="Manage company WhatsApp ordering, email, social media channels, quick inquiry templates, and the Bandung offline store + map embed. Empty or disabled channels are hidden automatically."
        actions={
          <CmsSaveBar
            hasDraft={hasDraft}
            dirty={dirty}
            saving={saving}
            publishing={publishing}
            onSaveDraft={() => saveDraft()}
            onPublish={() => publish('Updated contact & store configuration')}
            onDiscard={discard}
            onPreview={() => setPreviewOpen(true)}
          />
        }
      />

      <div className="space-y-6">
        <SectionCard title="Direct Ordering & Contact">
          <div className="space-y-4">
            <FormField label="Contact Page Intro Description">
              <TextArea rows={2} value={value.description} onChange={(e) => setField('description', e.target.value)} />
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-[#EAEAEA] p-4">
                <ToggleSwitch label="Enable WhatsApp Ordering" checked={value.whatsapp_enabled} onChange={(v) => setField('whatsapp_enabled', v)} />
                <FormField label="Company WhatsApp Number (International digits)">
                  <TextInput value={value.whatsapp_number} onChange={(e) => setField('whatsapp_number', e.target.value)} placeholder="6285156296580" />
                </FormField>
                <FormField label="Default General WhatsApp Message">
                  <TextArea rows={2} value={value.whatsapp_default_message} onChange={(e) => setField('whatsapp_default_message', e.target.value)} />
                </FormField>
              </div>
              <div className="space-y-3 rounded-xl border border-[#EAEAEA] p-4">
                <ToggleSwitch label="Enable Email Contact" checked={value.email_enabled} onChange={(v) => setField('email_enabled', v)} />
                <FormField label="Email Address">
                  <TextInput type="email" value={value.email} onChange={(e) => setField('email', e.target.value)} placeholder="info@1slabs.my.id" />
                </FormField>
                <ToggleSwitch label="Enable Website Card" checked={value.website_enabled} onChange={(v) => setField('website_enabled', v)} />
                <div className="grid grid-cols-2 gap-2">
                  <TextInput value={value.website_label} onChange={(e) => setField('website_label', e.target.value)} placeholder="Label" />
                  <TextInput value={value.website_url} onChange={(e) => setField('website_url', e.target.value)} placeholder="https://..." />
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Social Media Links">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2 rounded-xl border border-[#EAEAEA] p-3.5">
              <ToggleSwitch label="Instagram" checked={value.instagram_enabled} onChange={(v) => setField('instagram_enabled', v)} />
              <TextInput value={value.instagram_url} onChange={(e) => setField('instagram_url', e.target.value)} placeholder="https://instagram.com/..." />
              <TextInput value={value.instagram_label} onChange={(e) => setField('instagram_label', e.target.value)} placeholder="@handle" />
            </div>
            {(
              [
                ['tiktok_enabled', 'tiktok_url', 'TikTok'],
                ['facebook_enabled', 'facebook_url', 'Facebook'],
                ['youtube_enabled', 'youtube_url', 'YouTube'],
                ['linkedin_enabled', 'linkedin_url', 'LinkedIn'],
                ['pinterest_enabled', 'pinterest_url', 'Pinterest'],
              ] as [keyof ContactConfig, keyof ContactConfig, string][]
            ).map(([toggleKey, urlKey, label]) => (
              <div key={label} className="space-y-2 rounded-xl border border-[#EAEAEA] p-3.5">
                <ToggleSwitch label={label} checked={Boolean(value[toggleKey])} onChange={(v) => setField(toggleKey, v as never)} />
                <TextInput
                  value={String(value[urlKey] || '')}
                  onChange={(e) => setField(urlKey, e.target.value as never)}
                  placeholder="https://..."
                />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Offline Store & Visual Maps">
          <div className="mb-4">
            <ToggleSwitch label="Show Offline Store & Map Section on Contact Page" checked={value.store_enabled} onChange={(v) => setField('store_enabled', v)} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Store Name">
              <TextInput value={value.store_name} onChange={(e) => setField('store_name', e.target.value)} />
            </FormField>
            <FormField label="Address">
              <TextInput value={value.store_address} onChange={(e) => setField('store_address', e.target.value)} />
            </FormField>
            <FormField label="Business Hours">
              <TextInput value={value.store_hours} onChange={(e) => setField('store_hours', e.target.value)} />
            </FormField>
            <FormField label="Google Maps Query / Coordinates" hint="Used for interactive grayscale Google Maps embed and Directions link.">
              <TextInput value={value.store_map_query} onChange={(e) => setField('store_map_query', e.target.value)} />
            </FormField>
            <FormField label="Appointment Note" className="sm:col-span-2">
              <TextArea rows={2} value={value.store_appointment_note} onChange={(e) => setField('store_appointment_note', e.target.value)} />
            </FormField>
          </div>
        </SectionCard>

        <SectionCard
          title="Quick WhatsApp Inquiry Templates"
          actions={
            <button
              type="button"
              onClick={() => setField('quick_topics', [...(value.quick_topics || []), { label: '', message: '' }])}
              className={btnSecondary}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Template
            </button>
          }
        >
          <div className="space-y-2.5">
            {(value.quick_topics || []).map((t, idx) => (
              <div key={idx} className="grid grid-cols-12 items-center gap-2">
                <TextInput
                  value={t.label}
                  onChange={(e) =>
                    setField(
                      'quick_topics',
                      value.quick_topics.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r))
                    )
                  }
                  placeholder="Button label"
                  className="col-span-4"
                />
                <TextInput
                  value={t.message}
                  onChange={(e) =>
                    setField(
                      'quick_topics',
                      value.quick_topics.map((r, i) => (i === idx ? { ...r, message: e.target.value } : r))
                    )
                  }
                  placeholder="Pre-filled WhatsApp text"
                  className="col-span-7"
                />
                <button
                  type="button"
                  onClick={() => setField('quick_topics', value.quick_topics.filter((_, i) => i !== idx))}
                  className={`${btnDanger} col-span-1 p-2`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} path="/contact" />
    </div>
  );
}
