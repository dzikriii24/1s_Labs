import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Link2, Search, Upload } from 'lucide-react';
import { adminApi } from '../api';
import type { MediaAsset } from '../types';
import { AdminModal, btnPrimary, btnSecondary, FormField, Spinner, TextInput, useToast } from './AdminUI';

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
  title?: string;
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  title = 'Select Media Asset',
}: MediaPickerModalProps) {
  const { toast } = useToast();
  const [tab, setTab] = useState<'library' | 'upload' | 'external'>('library');
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [extUrl, setExtUrl] = useState('');
  const [extAlt, setExtAlt] = useState('');
  const [extSource, setExtSource] = useState('');
  const [extAttr, setExtAttr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getMedia({ q, limit: 48 })
      .then((res) => setAssets(res.assets))
      .catch((err) => toast(err.message || 'Failed to load media library.', 'error'))
      .finally(() => setLoading(false));
  }, [q, toast]);

  useEffect(() => {
    if (open && tab === 'library') {
      const t = window.setTimeout(load, 120);
      return () => window.clearTimeout(t);
    }
  }, [open, tab, load]);

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadMedia(Array.from(fileList));
      toast(`Uploaded ${res.assets.length} image(s).`);
      if (res.assets[0]) {
        onSelect(res.assets[0]);
        onClose();
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleExternal = async () => {
    if (!extUrl.trim()) return;
    setUploading(true);
    try {
      const res = await adminApi.addExternalMedia({
        url: extUrl.trim(),
        alt_text: extAlt.trim() || undefined,
        source_url: extSource.trim() || undefined,
        attribution: extAttr.trim() || undefined,
        permission_status: 'authorized',
      });
      toast('External image added.');
      onSelect(res.asset);
      onClose();
      setExtUrl('');
      setExtAlt('');
      setExtSource('');
      setExtAttr('');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not add external URL.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <AdminModal open={open} title={title} onClose={onClose} size="lg">
      <div className="mb-4 flex items-center gap-1 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] p-1 w-fit">
        {[
          { key: 'library' as const, label: 'Media Library' },
          { key: 'upload' as const, label: 'Upload File' },
          { key: 'external' as const, label: 'External URL' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === t.key ? 'bg-white text-[#171717] shadow-xs' : 'text-[#737373] hover:text-[#171717]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'library' && (
        <div className="space-y-4">
          <div className="relative max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
            <TextInput
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search file name or alt text..."
              className="pl-8"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : assets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#EAEAEA] py-12 text-center text-xs text-[#737373]">
              No matching images in the library.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {assets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset);
                    onClose();
                  }}
                  className="group relative overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] text-left transition-all hover:border-[#171717]"
                >
                  <div className="aspect-square w-full overflow-hidden p-1.5">
                    <img
                      src={asset.url}
                      alt={asset.alt_text || asset.file_name}
                      className="h-full w-full rounded-md object-contain"
                    />
                  </div>
                  <div className="border-t border-[#EAEAEA] bg-white px-2 py-1.5">
                    <p className="truncate text-[10px] font-medium text-[#171717]">{asset.file_name}</p>
                  </div>
                  <span className="absolute right-1.5 top-1.5 hidden h-5 w-5 items-center justify-center rounded-full bg-[#171717] text-white group-hover:flex">
                    <Check className="h-3 w-3" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'upload' && (
        <div
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D4D4D4] bg-[#F8F8F8] px-6 py-12 text-center"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleUpload(e.dataTransfer.files);
          }}
        >
          <Upload className="h-8 w-8 text-[#737373]" />
          <p className="mt-3 text-sm font-medium text-[#171717]">Drop an image here or browse</p>
          <p className="mt-1 text-xs text-[#737373]">JPG, PNG, WEBP, or GIF · Max 8 MB</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className={`${btnPrimary} mt-4`}
          >
            {uploading && <Spinner className="h-3.5 w-3.5 text-white" />}
            Choose Image
          </button>
        </div>
      )}

      {tab === 'external' && (
        <div className="space-y-4">
          <FormField label="Image URL" required hint="Direct HTTPS image URL (e.g. official CDN or authorized source).">
            <TextInput
              value={extUrl}
              onChange={(e) => setExtUrl(e.target.value)}
              placeholder="https://..."
            />
          </FormField>
          <FormField label="Alt Text">
            <TextInput
              value={extAlt}
              onChange={(e) => setExtAlt(e.target.value)}
              placeholder="Describe the image"
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Source URL (optional)">
              <TextInput
                value={extSource}
                onChange={(e) => setExtSource(e.target.value)}
                placeholder="https://..."
              />
            </FormField>
            <FormField label="Attribution (optional)">
              <TextInput
                value={extAttr}
                onChange={(e) => setExtAttr(e.target.value)}
                placeholder="Official Brand Press"
              />
            </FormField>
          </div>
          {extUrl && (
            <div className="rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-3">
              <img src={extUrl} alt="Preview" className="mx-auto max-h-40 rounded-lg object-contain" />
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className={btnSecondary}>
              Cancel
            </button>
            <button type="button" disabled={uploading || !extUrl.trim()} onClick={handleExternal} className={btnPrimary}>
              <Link2 className="h-3.5 w-3.5" />
              Add &amp; Select
            </button>
          </div>
        </div>
      )}
    </AdminModal>
  );
}

/** Compact image field with preview + Media Library picker + manual URL input */
export function ImageUrlField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-[#171717]">{label}</label>
      <div className="flex items-start gap-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] p-1">
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-contain" />
          ) : (
            <span className="text-[10px] text-[#A3A3A3]">None</span>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <TextInput
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/... or https://..."
            />
            <button type="button" onClick={() => setOpen(true)} className={`${btnSecondary} shrink-0`}>
              Library
            </button>
          </div>
          {hint && <p className="text-[11px] text-[#737373]">{hint}</p>}
        </div>
      </div>
      <MediaPickerModal
        open={open}
        onClose={() => setOpen(false)}
        onSelect={(asset) => onChange(asset.url)}
      />
    </div>
  );
}
