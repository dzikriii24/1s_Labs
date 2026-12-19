import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Plus, Star, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import type { AdminBrand, AdminCategory, AdminClub, AdminCollection, AdminSizeChart } from '../types';
import {
  AdminLoading,
  AdminPageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  FormField,
  SectionCard,
  SelectInput,
  Spinner,
  TextArea,
  TextInput,
  ToggleSwitch,
  useToast,
} from '../components/AdminUI';
import { MediaPickerModal } from '../components/MediaPickerModal';

interface ImageFormRow {
  image_url: string;
  alt_text: string;
  source_url: string;
  source_platform: string;
  attribution: string;
  permission_status: 'official' | 'licensed' | 'creative_commons' | 'authorized' | 'pending' | 'unverified';
  is_primary: boolean;
}

interface AttrFormRow {
  attribute_name: string;
  attribute_value: string;
}

interface VariantFormRow {
  variant_group: string;
  variant_label: string;
  is_available: boolean;
  price_override: string;
}

export function ProductEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [clubs, setClubs] = useState<AdminClub[]>([]);
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [sizeCharts, setSizeCharts] = useState<AdminSizeChart[]>([]);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    sku: '',
    category_id: '',
    brand_id: '',
    club_id: '',
    size_chart_id: '',
    season: '',
    product_type: '',
    color: '',
    material: '',
    short_description: '',
    description: '',
    price: '',
    currency: 'IDR',
    stock_status: 'Available',
    condition_status: 'Brand New',
    authenticity_status: 'Official Replica',
    external_url: '',
    whatsapp_number: '',
    seo_title: '',
    seo_description: '',
    badge: '',
    status: 'draft' as 'published' | 'draft' | 'archived',
    is_featured: false,
  });

  const [images, setImages] = useState<ImageFormRow[]>([]);
  const [newImgUrl, setNewImgUrl] = useState('');
  const [attributes, setAttributes] = useState<AttrFormRow[]>([]);
  const [variants, setVariants] = useState<VariantFormRow[]>([
    { variant_group: 'Size', variant_label: 'S', is_available: true, price_override: '' },
    { variant_group: 'Size', variant_label: 'M', is_available: true, price_override: '' },
    { variant_group: 'Size', variant_label: 'L', is_available: true, price_override: '' },
    { variant_group: 'Size', variant_label: 'XL', is_available: true, price_override: '' },
  ]);
  const [collectionIds, setCollectionIds] = useState<number[]>([]);

  useEffect(() => {
    Promise.all([
      adminApi.getCategories(),
      adminApi.getBrands(),
      adminApi.getClubs(),
      adminApi.getCollections(),
      adminApi.getSizeCharts(),
    ]).then(([c, b, cl, col, sc]) => {
      setCategories(c.categories);
      setBrands(b.brands);
      setClubs(cl.clubs);
      setCollections(col.collections);
      setSizeCharts(sc.size_charts);
      if (!isEdit && c.categories[0]) {
        setForm((prev) => ({ ...prev, category_id: prev.category_id || String(c.categories[0].id) }));
      }
    });
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit || !id) return;
    setLoading(true);
    adminApi
      .getProduct(Number(id))
      .then((res) => {
        const p = res.product as Record<string, unknown>;
        setForm({
          name: String(p.name ?? ''),
          slug: String(p.slug ?? ''),
          sku: String(p.sku ?? ''),
          category_id: p.category_id ? String(p.category_id) : '',
          brand_id: p.brand_id ? String(p.brand_id) : '',
          club_id: p.club_id ? String(p.club_id) : '',
          size_chart_id: p.size_chart_id ? String(p.size_chart_id) : '',
          season: String(p.season ?? ''),
          product_type: String(p.product_type ?? ''),
          color: String(p.color ?? ''),
          material: String(p.material ?? ''),
          short_description: String(p.short_description ?? ''),
          description: String(p.description ?? ''),
          price: p.price !== null && p.price !== undefined ? String(p.price) : '',
          currency: String(p.currency ?? 'IDR'),
          stock_status: String(p.stock_status ?? ''),
          condition_status: String(p.condition_status ?? ''),
          authenticity_status: String(p.authenticity_status ?? ''),
          external_url: String(p.external_url ?? ''),
          whatsapp_number: String(p.whatsapp_number ?? ''),
          seo_title: String(p.seo_title ?? ''),
          seo_description: String(p.seo_description ?? ''),
          badge: String(p.badge ?? ''),
          status: (p.status as 'published' | 'draft' | 'archived') || 'published',
          is_featured: Boolean(p.is_featured),
        });
        setImages(
          ((p.images as Record<string, unknown>[]) ?? []).map((img) => ({
            image_url: String(img.image_url ?? ''),
            alt_text: String(img.alt_text ?? ''),
            source_url: String(img.source_url ?? ''),
            source_platform: String(img.source_platform ?? ''),
            attribution: String(img.attribution ?? ''),
            permission_status: (img.permission_status as ImageFormRow['permission_status']) || 'authorized',
            is_primary: Boolean(img.is_primary),
          }))
        );
        setAttributes(
          ((p.attributes as Record<string, unknown>[]) ?? []).map((a) => ({
            attribute_name: String(a.attribute_name ?? ''),
            attribute_value: String(a.attribute_value ?? ''),
          }))
        );
        setVariants(
          ((p.variants as Record<string, unknown>[]) ?? []).map((v) => ({
            variant_group: String(v.variant_group ?? 'Size'),
            variant_label: String(v.variant_label ?? ''),
            is_available: Boolean(v.is_available),
            price_override: v.price_override !== null && v.price_override !== undefined ? String(v.price_override) : '',
          }))
        );
        setCollectionIds(((p.collection_ids as number[]) ?? []).map(Number));
      })
      .catch((err) => toast(err.message || 'Product not found.', 'error'))
      .finally(() => setLoading(false));
  }, [id, isEdit, toast]);

  const setField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const addImageRow = (url: string, alt = '', attr = '') => {
    if (!url.trim()) return;
    setImages((prev) => [
      ...prev,
      {
        image_url: url.trim(),
        alt_text: alt || form.name,
        source_url: '',
        source_platform: '',
        attribution: attr,
        permission_status: 'authorized',
        is_primary: prev.length === 0,
      },
    ]);
  };

  const setPrimaryImage = (idx: number) => {
    setImages((prev) => prev.map((img, i) => ({ ...img, is_primary: i === idx })));
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const handleSave = async (overrideStatus?: 'published' | 'draft' | 'archived') => {
    if (!form.name.trim()) {
      toast('Product name is required.', 'error');
      return;
    }
    if (!form.category_id) {
      toast('Please select a category.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        status: overrideStatus ?? form.status,
        category_id: Number(form.category_id),
        brand_id: form.brand_id ? Number(form.brand_id) : null,
        club_id: form.club_id ? Number(form.club_id) : null,
        size_chart_id: form.size_chart_id ? Number(form.size_chart_id) : null,
        price: form.price !== '' ? Number(form.price) : null,
        images,
        attributes: attributes.filter((a) => a.attribute_name.trim() && a.attribute_value.trim()),
        variants: variants.filter((v) => v.variant_label.trim()),
        collection_ids: collectionIds,
      };
      if (isEdit && id) {
        await adminApi.updateProduct(Number(id), payload);
        if (overrideStatus) setField('status', overrideStatus);
        toast('Product updated.');
      } else {
        const res = await adminApi.createProduct(payload);
        toast('Product created.');
        navigate(`/admin/products/${res.id}`, { replace: true });
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLoading label="Loading product..." />;

  const manualCollections = collections.filter((c) => c.filter_type === 'manual');

  return (
    <div>
      <AdminPageHeader
        title={isEdit ? form.name || 'Edit Product' : 'Add Product'}
        description="Football-specific attributes are optional so this catalog supports any physical product type."
        actions={
          <>
            <Link to="/admin/products" className={btnSecondary}>
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
            {isEdit && form.slug && (
              <a href={`/product/${form.slug}?preview=1`} target="_blank" rel="noopener noreferrer" className={btnSecondary}>
                <ExternalLink className="h-3.5 w-3.5" />
                Preview
              </a>
            )}
            <button type="button" disabled={saving} onClick={() => handleSave('draft')} className={btnSecondary}>
              Save Draft
            </button>
            <button type="button" disabled={saving} onClick={() => handleSave('published')} className={btnPrimary}>
              {saving && <Spinner className="h-3.5 w-3.5 text-white" />}
              {isEdit && form.status === 'published' ? 'Save Changes' : 'Save & Publish'}
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-8">
          <SectionCard title="Basic Information">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Product Name" required className="sm:col-span-2">
                <TextInput value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="e.g. Manchester United Home Jersey 2024/25" />
              </FormField>
              <FormField label="Slug" hint="Leave blank to auto-generate from name.">
                <TextInput value={form.slug} onChange={(e) => setField('slug', e.target.value)} placeholder="manchester-united-home-2024-25" />
              </FormField>
              <FormField label="SKU / Product Code (optional)">
                <TextInput value={form.sku} onChange={(e) => setField('sku', e.target.value)} placeholder="e.g. IU1397" />
              </FormField>
              <FormField label="Short Description" className="sm:col-span-2">
                <TextInput value={form.short_description} onChange={(e) => setField('short_description', e.target.value)} placeholder="Concise summary for SEO/snippets" />
              </FormField>
              <FormField label="Full Description" className="sm:col-span-2">
                <TextArea rows={4} value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Detailed product narrative..." />
              </FormField>
            </div>
          </SectionCard>

          <SectionCard
            title="Product Images"
            description="Upload images from Media Library or add authorized external URLs (e.g. official CDNs or supplied Pinterest URLs with attribution)."
            actions={
              <button type="button" onClick={() => setPickerOpen(true)} className={btnSecondary}>
                <Plus className="h-3.5 w-3.5" />
                Media Library / Upload
              </button>
            }
          >
            <div className="mb-4 flex gap-2">
              <TextInput
                value={newImgUrl}
                onChange={(e) => setNewImgUrl(e.target.value)}
                placeholder="Paste image URL (https://... or /images/...)"
              />
              <button
                type="button"
                onClick={() => {
                  addImageRow(newImgUrl);
                  setNewImgUrl('');
                }}
                className={`${btnSecondary} shrink-0`}
              >
                Add URL
              </button>
            </div>

            {images.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#EAEAEA] py-8 text-center text-xs text-[#737373]">
                No images added yet. Use Media Library or paste an authorized image URL.
              </div>
            ) : (
              <div className="space-y-3">
                {images.map((img, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3 sm:grid-cols-12">
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <img src={img.image_url} alt={img.alt_text} className="h-16 w-14 rounded-lg border border-[#EAEAEA] bg-white object-cover" />
                      <div className="flex flex-col gap-1">
                        <button type="button" onClick={() => moveImage(idx, idx - 1)} disabled={idx === 0} className="rounded p-1 hover:bg-white disabled:opacity-30">
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button type="button" onClick={() => moveImage(idx, idx + 1)} disabled={idx === images.length - 1} className="rounded p-1 hover:bg-white disabled:opacity-30">
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:col-span-8 sm:grid-cols-2">
                      <TextInput
                        value={img.alt_text}
                        onChange={(e) => setImages((p) => p.map((r, i) => (i === idx ? { ...r, alt_text: e.target.value } : r)))}
                        placeholder="Alt text"
                      />
                      <SelectInput
                        value={img.permission_status}
                        onChange={(e) =>
                          setImages((p) =>
                            p.map((r, i) => (i === idx ? { ...r, permission_status: e.target.value as ImageFormRow['permission_status'] } : r))
                          )
                        }
                      >
                        <option value="official">Official</option>
                        <option value="authorized">Authorized</option>
                        <option value="licensed">Licensed</option>
                        <option value="creative_commons">Creative Commons</option>
                        <option value="pending">Pending</option>
                        <option value="unverified">Unverified</option>
                      </SelectInput>
                      <TextInput
                        value={img.source_url}
                        onChange={(e) => setImages((p) => p.map((r, i) => (i === idx ? { ...r, source_url: e.target.value } : r)))}
                        placeholder="Source URL (optional)"
                      />
                      <TextInput
                        value={img.attribution}
                        onChange={(e) => setImages((p) => p.map((r, i) => (i === idx ? { ...r, attribution: e.target.value } : r)))}
                        placeholder="Attribution (optional)"
                      />
                    </div>

                    <div className="flex items-start justify-end gap-1.5 sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(idx)}
                        title="Set primary image"
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                          img.is_primary ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#EAEAEA] bg-white text-[#525252]'
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        {img.is_primary ? 'Primary' : 'Main'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setImages((p) => p.filter((_, i) => i !== idx))}
                        className={`${btnDanger} p-1.5`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Dynamic Attributes & Specifications"
            description="Supports jerseys (Fabric Technology, Fit), perfumes (Volume, Notes), or fashion (Material, Cut)."
            actions={
              <button
                type="button"
                onClick={() => setAttributes((p) => [...p, { attribute_name: '', attribute_value: '' }])}
                className={btnSecondary}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Attribute
              </button>
            }
          >
            <div className="space-y-2">
              {attributes.length === 0 ? (
                <p className="text-xs text-[#737373]">No custom attributes yet.</p>
              ) : (
                attributes.map((a, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <TextInput
                      value={a.attribute_name}
                      onChange={(e) => setAttributes((p) => p.map((r, i) => (i === idx ? { ...r, attribute_name: e.target.value } : r)))}
                      placeholder="Name (e.g. Fabric Technology)"
                    />
                    <TextInput
                      value={a.attribute_value}
                      onChange={(e) => setAttributes((p) => p.map((r, i) => (i === idx ? { ...r, attribute_value: e.target.value } : r)))}
                      placeholder="Value (e.g. AEROREADY)"
                    />
                    <button type="button" onClick={() => setAttributes((p) => p.filter((_, i) => i !== idx))} className={`${btnDanger} p-2`}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </SectionCard>

          <SectionCard
            title="Variants & Sizes"
            description="Configure selectable sizes, volumes, or editions with optional availability and price override."
            actions={
              <button
                type="button"
                onClick={() => setVariants((p) => [...p, { variant_group: 'Size', variant_label: '', is_available: true, price_override: '' }])}
                className={btnSecondary}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Variant
              </button>
            }
          >
            <div className="space-y-2">
              {variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-12 items-center gap-2">
                  <TextInput
                    value={v.variant_group}
                    onChange={(e) => setVariants((p) => p.map((r, i) => (i === idx ? { ...r, variant_group: e.target.value } : r)))}
                    placeholder="Group"
                    className="col-span-3"
                  />
                  <TextInput
                    value={v.variant_label}
                    onChange={(e) => setVariants((p) => p.map((r, i) => (i === idx ? { ...r, variant_label: e.target.value } : r)))}
                    placeholder="Label (M, 100ml)"
                    className="col-span-3"
                  />
                  <TextInput
                    type="number"
                    value={v.price_override}
                    onChange={(e) => setVariants((p) => p.map((r, i) => (i === idx ? { ...r, price_override: e.target.value } : r)))}
                    placeholder="Price override"
                    className="col-span-3"
                  />
                  <label className="col-span-2 flex items-center gap-1.5 text-[11px] text-[#525252]">
                    <input
                      type="checkbox"
                      checked={v.is_available}
                      onChange={(e) => setVariants((p) => p.map((r, i) => (i === idx ? { ...r, is_available: e.target.checked } : r)))}
                    />
                    In stock
                  </label>
                  <button type="button" onClick={() => setVariants((p) => p.filter((_, i) => i !== idx))} className={`${btnDanger} col-span-1 p-2`}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="SEO Metadata">
            <div className="space-y-4">
              <FormField label="SEO Title">
                <TextInput value={form.seo_title} onChange={(e) => setField('seo_title', e.target.value)} placeholder="Defaults to product name" />
              </FormField>
              <FormField label="SEO Description">
                <TextArea rows={2} value={form.seo_description} onChange={(e) => setField('seo_description', e.target.value)} placeholder="Defaults to product description" />
              </FormField>
            </div>
          </SectionCard>
        </div>

        {/* Side Column */}
        <div className="space-y-6 lg:col-span-4">
          <SectionCard title="Status & Organization">
            <div className="space-y-4">
              <FormField label="Publication Status">
                <SelectInput value={form.status} onChange={(e) => setField('status', e.target.value as 'published' | 'draft' | 'archived')}>
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="archived">Archived</option>
                </SelectInput>
              </FormField>

              <ToggleSwitch
                label="Featured Product"
                description="Show in Homepage Featured section."
                checked={form.is_featured}
                onChange={(v) => setField('is_featured', v)}
              />

              <FormField label="Category" required>
                <SelectInput value={form.category_id} onChange={(e) => setField('category_id', e.target.value)}>
                  <option value="">Select category...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </SelectInput>
              </FormField>

              <FormField label="Brand / Manufacturer">
                <SelectInput value={form.brand_id} onChange={(e) => setField('brand_id', e.target.value)}>
                  <option value="">None</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </SelectInput>
              </FormField>

              <FormField label="Club / National Team (optional)">
                <SelectInput value={form.club_id} onChange={(e) => setField('club_id', e.target.value)}>
                  <option value="">None</option>
                  {clubs.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.entity_type === 'national_team' ? 'National' : 'Club'})
                    </option>
                  ))}
                </SelectInput>
              </FormField>

              <FormField label="Size Chart Override (optional)" hint="Leave empty to inherit from Brand → Category → Default.">
                <SelectInput value={form.size_chart_id} onChange={(e) => setField('size_chart_id', e.target.value)}>
                  <option value="">Inherit default chart</option>
                  {sizeCharts.map((sc) => (
                    <option key={sc.id} value={sc.id}>{sc.name}</option>
                  ))}
                </SelectInput>
              </FormField>

              {manualCollections.length > 0 && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#171717]">Manual Collections</label>
                  <div className="space-y-1.5">
                    {manualCollections.map((col) => (
                      <label key={col.id} className="flex items-center gap-2 text-xs text-[#525252]">
                        <input
                          type="checkbox"
                          checked={collectionIds.includes(col.id)}
                          onChange={(e) =>
                            setCollectionIds((prev) =>
                              e.target.checked ? [...prev, col.id] : prev.filter((x) => x !== col.id)
                            )
                          }
                        />
                        {col.name}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </SectionCard>

          <SectionCard title="Pricing & Details">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <FormField label="Price" className="col-span-2">
                  <TextInput type="number" min={0} value={form.price} onChange={(e) => setField('price', e.target.value)} placeholder="1299000" />
                </FormField>
                <FormField label="Currency">
                  <SelectInput value={form.currency} onChange={(e) => setField('currency', e.target.value)}>
                    <option value="IDR">IDR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </SelectInput>
                </FormField>
              </div>
              <FormField label="Availability">
                <TextInput value={form.stock_status} onChange={(e) => setField('stock_status', e.target.value)} placeholder="Available / Pre-Order / Sold Out" />
              </FormField>
              <FormField label="Condition">
                <TextInput value={form.condition_status} onChange={(e) => setField('condition_status', e.target.value)} placeholder="Brand New" />
              </FormField>
              <FormField label="Authenticity Status">
                <TextInput value={form.authenticity_status} onChange={(e) => setField('authenticity_status', e.target.value)} placeholder="Official Replica" />
              </FormField>
              <FormField label="Badge (hidden by default)">
                <TextInput value={form.badge} onChange={(e) => setField('badge', e.target.value)} placeholder="Optional badge label" />
              </FormField>
            </div>
          </SectionCard>

          <SectionCard title="Jersey & Optional Specs">
            <div className="space-y-4">
              <FormField label="Season">
                <TextInput value={form.season} onChange={(e) => setField('season', e.target.value)} placeholder="2024/2025" />
              </FormField>
              <FormField label="Product / Kit Type">
                <TextInput value={form.product_type} onChange={(e) => setField('product_type', e.target.value)} placeholder="Home Jersey" />
              </FormField>
              <FormField label="Colorway">
                <TextInput value={form.color} onChange={(e) => setField('color', e.target.value)} placeholder="Red / White" />
              </FormField>
              <FormField label="Material">
                <TextInput value={form.material} onChange={(e) => setField('material', e.target.value)} placeholder="100% Recycled Polyester" />
              </FormField>
              <FormField label="WhatsApp Override (optional)">
                <TextInput value={form.whatsapp_number} onChange={(e) => setField('whatsapp_number', e.target.value)} placeholder="Defaults to global company WhatsApp" />
              </FormField>
              <FormField label="External Reference URL (optional)">
                <TextInput value={form.external_url} onChange={(e) => setField('external_url', e.target.value)} placeholder="https://..." />
              </FormField>
            </div>
          </SectionCard>
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => addImageRow(asset.url, asset.alt_text || form.name, asset.attribution || '')}
      />
    </div>
  );
}
