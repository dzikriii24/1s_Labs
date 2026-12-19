import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, Link2, Search, Trash2, Upload } from 'lucide-react';
import { adminApi, AdminApiError } from '../api';
import type { MediaAsset } from '../types';
import {
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  ConfirmDialog,
  FormField,
  SelectInput,
  StatusBadge,
  TextInput,
  useToast,
} from '../components/AdminUI';

export function MediaLibraryPage() {
  const { toast } = useToast();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [filterExt, setFilterExt] = useState('');
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<MediaAsset | null>(null);
  const [usages, setUsages] = useState<{ resource: string; count: number }[]>([]);
  const [extOpen, setExtOpen] = useState(false);
  const [extForm, setExtForm] = useState({ url: '', file_name: '', alt_text: '', source_url: '', source_platform: '', attribution: '', permission_status: 'authorized' });
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [delConfirm, setDelConfirm] = useState<{ asset: MediaAsset; force: boolean } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getMedia({ q, external: filterExt, limit: 60 })
      .then((res) => setAssets(res.assets))
      .catch((err) => toast(err.message || 'Failed to load media.', 'error'))
      .finally(() => setLoading(false));
  }, [q, filterExt, toast]);

  useEffect(() => {
    const t = window.setTimeout(load, 150);
    return () => window.clearTimeout(t);
  }, [load]);

  const openAsset = (asset: MediaAsset) => {
    setSelected({ ...asset });
    setUsages([]);
    adminApi.getMediaUsage(asset.id).then((r) => setUsages(r.usages)).catch(() => {});
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadMedia(Array.from(files));
      toast(`Uploaded ${res.assets.length} file(s).`);
      if (res.errors.length) toast(res.errors[0], 'error');
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAddExternal = async () => {
    if (!extForm.url.trim()) return toast('URL is required.', 'error');
    try {
      await adminApi.addExternalMedia(extForm);
      toast('External media added.');
      setExtOpen(false);
      setExtForm({ url: '', file_name: '', alt_text: '', source_url: '', source_platform: '', attribution: '', permission_status: 'authorized' });
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to add URL.', 'error');
    }
  };

  const copyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  const handleDelete = async () => {
    if (!delConfirm) return;
    try {
      await adminApi.deleteMedia(delConfirm.asset.id, delConfirm.force);
      toast('Media deleted.');
      setDelConfirm(null);
      setSelected(null);
      load();
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 409) {
        const list = (err.data.usages as { resource: string; count: number }[]) || [];
        setUsages(list);
        setDelConfirm({ asset: delConfirm.asset, force: true });
        toast('Asset is currently in use. Confirm force delete to proceed.', 'error');
      } else {
        toast(err instanceof Error ? err.message : 'Delete failed.', 'error');
      }
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Media Library"
        description="Centralized image repository for products, banners, categories, brands, clubs, and pages. Supports JPG, PNG, WEBP, GIF (max 8 MB) and attributed external URLs."
        actions={
          <>
            <button type="button" onClick={() => setExtOpen(true)} className={btnSecondary}>
              <Link2 className="h-3.5 w-3.5" />
              Add External URL
            </button>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
            <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className={btnPrimary}>
              <Upload className="h-3.5 w-3.5" />
              {uploading ? 'Uploading...' : 'Upload Images'}
            </button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-[#EAEAEA] bg-white p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
          <TextInput type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search file name, alt text, attribution..." className="pl-8" />
        </div>
        <SelectInput value={filterExt} onChange={(e) => setFilterExt(e.target.value)} className="w-40">
          <option value="">All Assets</option>
          <option value="0">Local &amp; Uploaded</option>
          <option value="1">External URLs</option>
        </SelectInput>
      </div>

      {loading ? (
        <AdminLoading />
      ) : assets.length === 0 ? (
        <div
          className="rounded-2xl border-2 border-dashed border-[#D4D4D4] bg-white py-16 text-center text-xs text-[#737373]"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleUpload(e.dataTransfer.files);
          }}
        >
          No media assets found. Drag and drop images here or click Upload Images.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {assets.map((asset) => (
            <div
              key={asset.id}
              onClick={() => openAsset(asset)}
              className="group cursor-pointer overflow-hidden rounded-xl border border-[#EAEAEA] bg-white transition-all hover:border-[#171717]"
            >
              <div className="aspect-square w-full bg-[#F8F8F8] p-2">
                <img src={asset.url} alt={asset.alt_text || asset.file_name} className="h-full w-full rounded object-contain" />
              </div>
              <div className="border-t border-[#EAEAEA] px-2.5 py-2">
                <p className="truncate text-[11px] font-medium text-[#171717]">{asset.file_name}</p>
                <div className="mt-1 flex items-center justify-between text-[10px] text-[#737373]">
                  <span>{asset.is_external ? 'External' : asset.file_size ? `${Math.round(asset.file_size / 1024)} KB` : 'Asset'}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      copyUrl(asset);
                    }}
                    className="hover:text-[#171717]"
                    title="Copy URL"
                  >
                    {copiedId === asset.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Asset Detail / Edit Modal */}
      <AdminModal
        open={selected !== null}
        title={selected?.file_name || 'Media Details'}
        onClose={() => setSelected(null)}
        size="lg"
        footer={
          selected && (
            <>
              <button type="button" onClick={() => setDelConfirm({ asset: selected, force: false })} className={`${btnDanger} mr-auto`}>
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
              <button type="button" onClick={() => setSelected(null)} className={btnSecondary}>Cancel</button>
              <button
                type="button"
                onClick={async () => {
                  await adminApi.updateMedia(selected.id, selected);
                  toast('Metadata updated.');
                  setSelected(null);
                  load();
                }}
                className={btnPrimary}
              >
                Save Changes
              </button>
            </>
          )
        }
      >
        {selected && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-3">
                <img src={selected.url} alt={selected.alt_text || selected.file_name} className="max-h-full max-w-full object-contain" />
              </div>
              <div className="mt-3 flex items-center gap-2">
                <TextInput value={selected.url} readOnly className="font-mono text-[10px]" />
                <button type="button" onClick={() => copyUrl(selected)} className={`${btnSecondary} shrink-0`}>
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-3 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3 text-[11px]">
                <p className="font-semibold text-[#171717]">Used In:</p>
                {usages.length === 0 ? (
                  <p className="mt-1 text-[#737373]">Not referenced by any active record.</p>
                ) : (
                  <ul className="mt-1 space-y-1">
                    {usages.map((u, i) => (
                      <li key={i} className="flex items-center justify-between text-[#525252]">
                        <span>{u.resource}</span>
                        <StatusBadge tone="neutral">{u.count}</StatusBadge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className="space-y-3 sm:col-span-7">
              <FormField label="File Name">
                <TextInput value={selected.file_name} onChange={(e) => setSelected({ ...selected, file_name: e.target.value })} />
              </FormField>
              <FormField label="Alt Text">
                <TextInput value={selected.alt_text || ''} onChange={(e) => setSelected({ ...selected, alt_text: e.target.value })} />
              </FormField>
              <FormField label="Source URL">
                <TextInput value={selected.source_url || ''} onChange={(e) => setSelected({ ...selected, source_url: e.target.value })} />
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Source Platform">
                  <TextInput value={selected.source_platform || ''} onChange={(e) => setSelected({ ...selected, source_platform: e.target.value })} />
                </FormField>
                <FormField label="Attribution">
                  <TextInput value={selected.attribution || ''} onChange={(e) => setSelected({ ...selected, attribution: e.target.value })} />
                </FormField>
              </div>
              <FormField label="Permission Status">
                <SelectInput
                  value={selected.permission_status}
                  onChange={(e) => setSelected({ ...selected, permission_status: e.target.value as MediaAsset['permission_status'] })}
                >
                  <option value="official">Official</option>
                  <option value="authorized">Authorized</option>
                  <option value="licensed">Licensed</option>
                  <option value="creative_commons">Creative Commons</option>
                  <option value="pending">Pending</option>
                  <option value="unverified">Unverified</option>
                </SelectInput>
              </FormField>
            </div>
          </div>
        )}
      </AdminModal>

      {/* External URL Modal */}
      <AdminModal
        open={extOpen}
        title="Add External Image URL"
        onClose={() => setExtOpen(false)}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setExtOpen(false)} className={btnSecondary}>Cancel</button>
            <button type="button" onClick={handleAddExternal} className={btnPrimary}>Add Image</button>
          </>
        }
      >
        <div className="space-y-3">
          <FormField label="Image URL" required>
            <TextInput value={extForm.url} onChange={(e) => setExtForm({ ...extForm, url: e.target.value })} placeholder="https://..." />
          </FormField>
          <FormField label="File Name / Label">
            <TextInput value={extForm.file_name} onChange={(e) => setExtForm({ ...extForm, file_name: e.target.value })} />
          </FormField>
          <FormField label="Alt Text">
            <TextInput value={extForm.alt_text} onChange={(e) => setExtForm({ ...extForm, alt_text: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Source URL">
              <TextInput value={extForm.source_url} onChange={(e) => setExtForm({ ...extForm, source_url: e.target.value })} />
            </FormField>
            <FormField label="Attribution">
              <TextInput value={extForm.attribution} onChange={(e) => setExtForm({ ...extForm, attribution: e.target.value })} />
            </FormField>
          </div>
        </div>
      </AdminModal>

      <ConfirmDialog
        open={delConfirm !== null}
        title={delConfirm?.force ? 'Force Delete Asset In Use?' : 'Delete Media Asset?'}
        message={
          delConfirm?.force
            ? `This image is still referenced in ${usages.map((u) => `${u.resource} (${u.count})`).join(', ')}. Force deleting it may cause broken image links on the public site.`
            : 'Remove this image from the media library?'
        }
        confirmLabel={delConfirm?.force ? 'Force Delete' : 'Delete'}
        danger
        onCancel={() => setDelConfirm(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
