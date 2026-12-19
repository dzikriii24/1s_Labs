import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Plus, Star, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import type {
  AdminAttributeDefinition,
  AdminBrand,
  AdminCategory,
  AdminCollection,
  AdminMasterOption,
  AdminSizeChart,
  MasterGroupKey,
} from '../types';
import {
  AdminLoading,
  AdminModal,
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
  attribute_id?: number | null;
  attr_key?: string | null;
  attribute_name: string;
  attribute_value: string;
  unit?: string | null;
  show_on_detail?: boolean;
  show_on_card?: boolean;
}

interface VariantFormRow {
  variant_group: string;
  variant_label: string;
  sku: string;
  is_available: boolean;
  price_override: string;
}

function normalizeLoadedPrice(raw: unknown): string {
  if (raw === null || raw === undefined || raw === '') return '';
  const num = Number(raw);
  if (Number.isNaN(num)) return '';
  return Number.isInteger(num) ? String(num) : String(num);
}

function formatRupiahInput(rawDigits: string): string {
  const digits = rawDigits.replace(/[^\d]/g, '');
  if (!digits) return '';
  const trimmed = digits.replace(/^0+(?=\d)/, '');
  return trimmed.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function stripNonDigits(val: string): string {
  return val.replace(/[^\d]/g, '').replace(/^0+(?=\d)/, '');
}

type QuickCreateTarget =
  | { kind: 'category' }
  | { kind: 'brand' }
  | { kind: 'collection' }
  | {
      kind: 'master';
      group: MasterGroupKey;
      fieldKey: 'stock_status' | 'condition_status' | 'authenticity_status';
      title: string;
    };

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
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [sizeCharts, setSizeCharts] = useState<AdminSizeChart[]>([]);
  const [masters, setMasters] = useState<Record<MasterGroupKey, AdminMasterOption[]>>({
    product_type: [],
    season: [],
    stock_status: [],
    condition_status: [],
    authenticity_status: [],
    currency: [],
    attribute_key: [],
    size_preset: [],
  });

  // Category-driven dynamic attributes schema + current values keyed by attr_key
  const [categorySchema, setCategorySchema] = useState<AdminAttributeDefinition[]>([]);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const [dynamicValues, setDynamicValues] = useState<Record<string, string>>({});

  // Extra unlinked custom specifications
  const [customSpecs, setCustomSpecs] = useState<AttrFormRow[]>([]);

  // Inline Quick-Create Modal
  const [quickCreate, setQuickCreate] = useState<QuickCreateTarget | null>(null);
  const [qcLabel, setQcLabel] = useState('');
  const [qcExtra, setQcExtra] = useState('');
  const [qcSaving, setQcSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    sku: '',
    category_id: '',
    brand_id: '',
    size_chart_id: '',
    short_description: '',
    description: '',
    price: '',
    currency: 'IDR',
    stock_status: 'Available',
    condition_status: 'New',
    authenticity_status: 'Official Merchandise',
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
  const [variants, setVariants] = useState<VariantFormRow[]>([]);
  const [collectionIds, setCollectionIds] = useState<number[]>([]);
  const [colSearch, setColSearch] = useState('');

  useEffect(() => {
    Promise.allSettled([
      adminApi.getCategories(),
      adminApi.getBrands(),
      adminApi.getCollections(),
      adminApi.getSizeCharts(),
      adminApi.getMasters(undefined, true),
    ]).then(([c, b, col, sc, m]) => {
      if (c.status === 'fulfilled') {
        setCategories(c.value.categories);
        if (!isEdit && c.value.categories[0]) {
          setForm((prev) => ({
            ...prev,
            category_id: prev.category_id || String(c.value.categories[0].id),
          }));
        }
      } else {
        toast('Unable to load Categories.', 'error');
      }
      if (b.status === 'fulfilled') setBrands(b.value.brands);
      if (col.status === 'fulfilled') setCollections(col.value.collections);
      if (sc.status === 'fulfilled') setSizeCharts(sc.value.size_charts);
      if (m.status === 'fulfilled') setMasters(m.value.grouped);
    });
  }, [isEdit, toast]);

  // Fetch dynamic category attribute schema whenever selected category changes
  useEffect(() => {
    const cid = Number(form.category_id);
    if (!cid) {
      setCategorySchema([]);
      return;
    }
    let alive = true;
    setSchemaLoading(true);
    adminApi
      .getCategoryAttributes(cid)
      .then((res) => {
        if (!alive) return;
        setCategorySchema(res.attributes);
        setDynamicValues((prev) => {
          const next = { ...prev };
          for (const def of res.attributes) {
            if (!(def.attr_key in next) && def.default_value) {
              next[def.attr_key] = def.default_value;
            }
          }
          return next;
        });
      })
      .catch(() => {
        if (alive) setCategorySchema([]);
      })
      .finally(() => {
        if (alive) setSchemaLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [form.category_id]);

  // Load product when editing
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
          size_chart_id: p.size_chart_id ? String(p.size_chart_id) : '',
          short_description: String(p.short_description ?? ''),
          description: String(p.description ?? ''),
          price: normalizeLoadedPrice(p.price),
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

        const rawAttrs = (p.attributes as Record<string, unknown>[]) ?? [];
        const dynMap: Record<string, string> = {};
        const extraRows: AttrFormRow[] = [];
        for (const a of rawAttrs) {
          const key = a.attr_key ? String(a.attr_key) : '';
          const val = String(a.attribute_value ?? '');
          if (key) {
            dynMap[key] = val;
          } else {
            extraRows.push({
              attribute_name: String(a.attribute_name ?? ''),
              attribute_value: val,
              unit: a.unit ? String(a.unit) : null,
              show_on_detail: a.show_on_detail !== undefined ? Boolean(a.show_on_detail) : true,
              show_on_card: Boolean(a.show_on_card),
            });
          }
        }
        // Fallback legacy columns into dynamic map if not present in attributes
        if (!dynMap.season && p.season) dynMap.season = String(p.season);
        if (!dynMap.product_type && p.product_type) dynMap.product_type = String(p.product_type);
        if (!dynMap.color && p.color) dynMap.color = String(p.color);
        if (!dynMap.material && p.material) dynMap.material = String(p.material);

        setDynamicValues(dynMap);
        setCustomSpecs(extraRows);

        setVariants(
          ((p.variants as Record<string, unknown>[]) ?? []).map((v) => ({
            variant_group: String(v.variant_group ?? 'Option'),
            variant_label: String(v.variant_label ?? ''),
            sku: String(v.sku ?? ''),
            is_available: Boolean(v.is_available),
            price_override: normalizeLoadedPrice(v.price_override),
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
    const nextStatus = overrideStatus ?? form.status;
    if (!form.name.trim()) {
      toast('Product name is required.', 'error');
      return;
    }
    if (!form.category_id) {
      toast('Please select a category.', 'error');
      return;
    }

    // Validate required attributes for selected category only when publishing
    if (nextStatus === 'published') {
      for (const def of categorySchema) {
        if (def.is_required && !(dynamicValues[def.attr_key] || '').trim()) {
          toast(`"${def.name}" is required by this category before publishing.`, 'error');
          return;
        }
      }
    }

    const compiledAttrs: AttrFormRow[] = [];
    for (const def of categorySchema) {
      const val = (dynamicValues[def.attr_key] || '').trim();
      if (!val) continue;
      compiledAttrs.push({
        attribute_id: def.id,
        attr_key: def.attr_key,
        attribute_name: def.name,
        attribute_value: val,
        unit: def.unit,
        show_on_detail: def.show_on_detail,
        show_on_card: def.show_on_card,
      });
    }
    for (const c of customSpecs) {
      if (c.attribute_name.trim() && c.attribute_value.trim()) {
        compiledAttrs.push(c);
      }
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        status: nextStatus,
        category_id: Number(form.category_id),
        brand_id: form.brand_id ? Number(form.brand_id) : null,
        size_chart_id: form.size_chart_id ? Number(form.size_chart_id) : null,
        price: form.price !== '' ? Number(form.price) : null,
        season: dynamicValues.season || null,
        product_type: dynamicValues.product_type || null,
        color: dynamicValues.color || null,
        material: dynamicValues.material || null,
        images,
        attributes: compiledAttrs,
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

  const openQuickCreate = (target: QuickCreateTarget) => {
    setQcLabel('');
    setQcExtra('');
    setQuickCreate(target);
  };

  const handleQuickCreateSubmit = async () => {
    if (!quickCreate || !qcLabel.trim()) return toast('Name is required.', 'error');
    setQcSaving(true);
    try {
      if (quickCreate.kind === 'category') {
        const res = await adminApi.createCategory({
          name: qcLabel.trim(),
          description: qcExtra.trim() || null,
          is_active: true,
          is_featured: true,
        });
        const list = await adminApi.getCategories();
        setCategories(list.categories);
        setField('category_id', String(res.id));
        toast(`Category "${qcLabel.trim()}" added.`);
      } else if (quickCreate.kind === 'brand') {
        const res = await adminApi.createBrand({
          name: qcLabel.trim(),
          country: qcExtra.trim() || null,
          is_active: true,
          is_featured: true,
        });
        const list = await adminApi.getBrands();
        setBrands(list.brands);
        setField('brand_id', String(res.id));
        toast(`Brand "${qcLabel.trim()}" added.`);
      } else if (quickCreate.kind === 'collection') {
        const res = await adminApi.createCollection({
          name: qcLabel.trim(),
          collection_type: qcExtra.trim() || 'curated',
          filter_type: 'manual',
          is_active: true,
          is_featured: true,
        });
        const list = await adminApi.getCollections();
        setCollections(list.collections);
        setCollectionIds((prev) => [...prev, res.id]);
        toast(`Collection "${qcLabel.trim()}" added.`);
      } else if (quickCreate.kind === 'master') {
        const res = await adminApi.createMaster({
          group_key: quickCreate.group,
          label: qcLabel.trim(),
          value: qcLabel.trim(),
          is_active: true,
        });
        setMasters((prev) => ({
          ...prev,
          [quickCreate.group]: [...(prev[quickCreate.group] || []), res.option],
        }));
        setField(quickCreate.fieldKey, res.option.value);
        toast(`Added "${res.option.label}" to master data.`);
      }
      setQuickCreate(null);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create item.', 'error');
    } finally {
      setQcSaving(false);
    }
  };

  const applySizePreset = (csvValues: string) => {
    const labels = csvValues
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (labels.length === 0) return;
    setVariants(
      labels.map((lbl) => ({
        variant_group: 'Size',
        variant_label: lbl,
        sku: '',
        is_available: true,
        price_override: '',
      }))
    );
    toast(`Applied preset: ${labels.join(' / ')}`);
  };

  const renderMasterSelect = (
    label: string,
    fieldKey: 'stock_status' | 'condition_status' | 'authenticity_status',
    group: MasterGroupKey,
    placeholder: string
  ) => {
    const opts = masters[group] || [];
    const current = form[fieldKey];
    const hasCustom = Boolean(current) && !opts.some((o) => o.value === current);

    return (
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="block text-xs font-medium text-[#171717]">{label}</label>
          <button
            type="button"
            onClick={() => openQuickCreate({ kind: 'master', group, fieldKey, title: label })}
            className="text-[11px] font-medium text-[#737373] hover:text-[#171717] hover:underline"
          >
            + New
          </button>
        </div>
        <SelectInput value={current} onChange={(e) => setField(fieldKey, e.target.value)}>
          <option value="">{placeholder}</option>
          {hasCustom && <option value={current}>{current} (Current)</option>}
          {opts.map((opt) => (
            <option key={opt.id} value={opt.value}>{opt.label}</option>
          ))}
        </SelectInput>
      </div>
    );
  };

  const renderDynamicInput = (def: AdminAttributeDefinition) => {
    const val = dynamicValues[def.attr_key] ?? '';
    const setDyn = (next: string) =>
      setDynamicValues((prev) => ({ ...prev, [def.attr_key]: next }));

    if (def.data_type === 'boolean') {
      return (
        <ToggleSwitch
          checked={val === 'Yes' || val === 'true' || val === '1'}
          onChange={(checked) => setDyn(checked ? 'Yes' : 'No')}
          label={def.name}
          description={def.description || undefined}
        />
      );
    }

    if (def.data_type === 'select') {
      const hasCustom = Boolean(val) && !def.options.includes(val);
      return (
        <SelectInput value={val} onChange={(e) => setDyn(e.target.value)}>
          <option value="">Select {def.name.toLowerCase()}...</option>
          {hasCustom && <option value={val}>{val} (Custom)</option>}
          {def.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </SelectInput>
      );
    }

    if (def.data_type === 'multiselect') {
      const selected = val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      return (
        <div className="flex flex-wrap gap-1.5 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-2">
          {def.options.map((opt) => {
            const active = selected.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  const next = active
                    ? selected.filter((x) => x !== opt)
                    : [...selected, opt];
                  setDyn(next.join(', '));
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#171717] text-white'
                    : 'border border-[#EAEAEA] bg-white text-[#525252] hover:border-[#171717]'
                }`}
              >
                {opt}
              </button>
            );
          })}
          {def.options.length === 0 && (
            <TextInput
              value={val}
              onChange={(e) => setDyn(e.target.value)}
              placeholder="Comma-separated values..."
            />
          )}
        </div>
      );
    }

    if (def.data_type === 'color') {
      const safeHex = /^#[0-9a-fA-F]{6}$/.test(val) ? val : '#171717';
      return (
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={safeHex}
            onChange={(e) => setDyn(e.target.value.toUpperCase())}
            className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-[#EAEAEA] bg-white p-0.5"
          />
          <TextInput
            value={val}
            onChange={(e) => setDyn(e.target.value)}
            placeholder="Color name or #HEX"
          />
        </div>
      );
    }

    if (def.data_type === 'measurement') {
      return (
        <div className="flex items-center gap-2">
          <TextInput
            value={val}
            onChange={(e) => setDyn(e.target.value)}
            placeholder={def.description || `Enter ${def.name.toLowerCase()}...`}
          />
          {def.unit && (
            <span className="shrink-0 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-2.5 py-2 text-xs font-medium text-[#525252]">
              {def.unit}
            </span>
          )}
        </div>
      );
    }

    const htmlType =
      def.data_type === 'number' || def.data_type === 'decimal'
        ? 'number'
        : def.data_type === 'date'
          ? 'date'
          : def.data_type === 'url'
            ? 'url'
            : 'text';

    return (
      <TextInput
        type={htmlType}
        step={def.data_type === 'decimal' ? 'any' : undefined}
        value={val}
        onChange={(e) => setDyn(e.target.value)}
        placeholder={def.description || `Enter ${def.name.toLowerCase()}...`}
      />
    );
  };

  if (loading) return <AdminLoading label="Loading product..." />;

  const manualCollections = collections.filter((c) => c.filter_type === 'manual');
  const filteredCollections = manualCollections.filter((col) =>
    colSearch.trim()
      ? col.name.toLowerCase().includes(colSearch.trim().toLowerCase()) ||
        (col.collection_type || '').toLowerCase().includes(colSearch.trim().toLowerCase())
      : true
  );
  const currencyOpts =
    masters.currency.length > 0
      ? masters.currency
      : [
          { id: -1, group_key: 'currency' as const, label: 'IDR', value: 'IDR', sort_order: 1, is_active: true },
          { id: -2, group_key: 'currency' as const, label: 'USD', value: 'USD', sort_order: 2, is_active: true },
          { id: -3, group_key: 'currency' as const, label: 'EUR', value: 'EUR', sort_order: 3, is_active: true },
        ];

  return (
    <div>
      <AdminPageHeader
        title={isEdit ? form.name || 'Edit Product' : 'Add Product'}
        description="Universal product editor — adapts dynamically to the selected category's configured attributes, variants, and collections."
        actions={
          <>
            <Link to="/admin/products" className={btnSecondary}>
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
            <Link to="/admin/attributes" className={btnSecondary}>
              Attribute Templates
            </Link>
            {isEdit && form.slug && (
              <a
                href={`/product/${form.slug}?preview=1`}
                target="_blank"
                rel="noopener noreferrer"
                className={btnSecondary}
              >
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
          <SectionCard title="General Product Information">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Product Name" required className="sm:col-span-2">
                <TextInput
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="Enter product name"
                />
              </FormField>
              <FormField label="Slug" hint="Leave blank to auto-generate from name.">
                <TextInput
                  value={form.slug}
                  onChange={(e) => setField('slug', e.target.value)}
                  placeholder="auto-generated-slug"
                />
              </FormField>
              <FormField label="SKU (optional)">
                <TextInput
                  value={form.sku}
                  onChange={(e) => setField('sku', e.target.value)}
                  placeholder="e.g. SKU-1024"
                />
              </FormField>
              <FormField label="Short Description" className="sm:col-span-2">
                <TextInput
                  value={form.short_description}
                  onChange={(e) => setField('short_description', e.target.value)}
                  placeholder="Concise summary for snippets and previews"
                />
              </FormField>
              <FormField label="Full Description" className="sm:col-span-2">
                <TextArea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  placeholder="Detailed product description..."
                />
              </FormField>
            </div>
          </SectionCard>

          <SectionCard
            title="Product Gallery"
            description="Upload from Media Library or add image URLs with alt text and optional source attribution."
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
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3 sm:grid-cols-12"
                  >
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <img
                        src={img.image_url}
                        alt={img.alt_text}
                        className="h-16 w-14 rounded-lg border border-[#EAEAEA] bg-white object-cover"
                      />
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, idx - 1)}
                          disabled={idx === 0}
                          className="rounded p-1 hover:bg-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, idx + 1)}
                          disabled={idx === images.length - 1}
                          className="rounded p-1 hover:bg-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:col-span-8 sm:grid-cols-2">
                      <TextInput
                        value={img.alt_text}
                        onChange={(e) =>
                          setImages((p) => p.map((r, i) => (i === idx ? { ...r, alt_text: e.target.value } : r)))
                        }
                        placeholder="Alt text"
                      />
                      <TextInput
                        value={img.attribution}
                        onChange={(e) =>
                          setImages((p) => p.map((r, i) => (i === idx ? { ...r, attribution: e.target.value } : r)))
                        }
                        placeholder="Attribution (optional)"
                      />
                      <TextInput
                        value={img.image_url}
                        onChange={(e) =>
                          setImages((p) => p.map((r, i) => (i === idx ? { ...r, image_url: e.target.value } : r)))
                        }
                        placeholder="Image URL"
                        className="sm:col-span-2"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-1.5 sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(idx)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium ${
                          img.is_primary
                            ? 'bg-[#171717] text-white'
                            : 'border border-[#EAEAEA] bg-white text-[#525252]'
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

          {/* Dynamic Category Attribute Schema Panel */}
          <SectionCard
            title="Category Attributes"
            description="Automatically adapts to the attribute groups assigned to the selected category."
            actions={
              <Link to="/admin/attributes" className={btnSecondary}>
                Configure Attributes
              </Link>
            }
          >
            {schemaLoading ? (
              <p className="text-xs text-[#737373]">Loading attributes for selected category...</p>
            ) : categorySchema.length === 0 ? (
              <p className="text-xs text-[#737373]">
                No category-specific attribute group assigned to this category. You can assign attribute groups in{' '}
                <Link to="/admin/attributes" className="font-medium text-[#171717] underline">
                  Attributes &amp; Groups
                </Link>{' '}
                or add custom specifications below.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {categorySchema.map((def) => (
                  <div
                    key={def.id}
                    className={
                      def.data_type === 'multiselect' || def.data_type === 'boolean'
                        ? 'sm:col-span-2'
                        : ''
                    }
                  >
                    {def.data_type === 'boolean' ? (
                      <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
                        {renderDynamicInput(def)}
                      </div>
                    ) : (
                      <FormField
                        label={`${def.name}${def.unit ? ` (${def.unit})` : ''}`}
                        required={def.is_required}
                        hint={def.group_name ? `Group: ${def.group_name}` : undefined}
                      >
                        {renderDynamicInput(def)}
                      </FormField>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Additional Custom Specs */}
            <div className="mt-6 border-t border-[#EAEAEA] pt-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-[#171717]">Additional Custom Specifications</h4>
                  <p className="text-[11px] text-[#737373]">Optional one-off key/value specs shown on Product Detail.</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCustomSpecs((p) => [
                      ...p,
                      { attribute_name: '', attribute_value: '', show_on_detail: true, show_on_card: false },
                    ])
                  }
                  className={btnSecondary}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Spec Row
                </button>
              </div>
              <div className="space-y-2">
                {customSpecs.length === 0 ? (
                  <p className="text-xs text-[#A3A3A3]">No additional custom spec rows.</p>
                ) : (
                  customSpecs.map((a, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <TextInput
                        value={a.attribute_name}
                        onChange={(e) =>
                          setCustomSpecs((p) =>
                            p.map((r, i) => (i === idx ? { ...r, attribute_name: e.target.value } : r))
                          )
                        }
                        placeholder="Specification name (e.g. Warranty)"
                      />
                      <TextInput
                        value={a.attribute_value}
                        onChange={(e) =>
                          setCustomSpecs((p) =>
                            p.map((r, i) => (i === idx ? { ...r, attribute_value: e.target.value } : r))
                          )
                        }
                        placeholder="Value (e.g. 2 Years Official)"
                      />
                      <button
                        type="button"
                        onClick={() => setCustomSpecs((p) => p.filter((_, i) => i !== idx))}
                        className={`${btnDanger} p-2`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Product Variants & Options"
            description="Configure sellable options such as Size, Volume, Storage, Color, or Edition with optional SKU and price overrides."
            actions={
              <button
                type="button"
                onClick={() =>
                  setVariants((p) => [
                    ...p,
                    { variant_group: 'Option', variant_label: '', sku: '', is_available: true, price_override: '' },
                  ])
                }
                className={btnSecondary}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Variant
              </button>
            }
          >
            {masters.size_preset.length > 0 && (
              <div className="mb-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[#737373]">Quick presets:</span>
                {masters.size_preset.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applySizePreset(p.value)}
                    className="rounded-md border border-[#EAEAEA] bg-[#F8F8F8] px-2.5 py-1 text-[11px] font-medium text-[#171717] hover:border-[#171717]"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2">
              {variants.length === 0 ? (
                <p className="text-xs text-[#737373]">
                  No variants configured (product will use main price &amp; availability).
                </p>
              ) : (
                variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center gap-2">
                    <TextInput
                      value={v.variant_group}
                      onChange={(e) =>
                        setVariants((p) =>
                          p.map((r, i) => (i === idx ? { ...r, variant_group: e.target.value } : r))
                        )
                      }
                      placeholder="Group (Size, Volume...)"
                      className="col-span-3"
                    />
                    <TextInput
                      value={v.variant_label}
                      onChange={(e) =>
                        setVariants((p) =>
                          p.map((r, i) => (i === idx ? { ...r, variant_label: e.target.value } : r))
                        )
                      }
                      placeholder="Value (M, 100 ml, 256 GB)"
                      className="col-span-3"
                    />
                    <TextInput
                      value={v.sku}
                      onChange={(e) =>
                        setVariants((p) =>
                          p.map((r, i) => (i === idx ? { ...r, sku: e.target.value } : r))
                        )
                      }
                      placeholder="SKU"
                      className="col-span-2"
                    />
                    <div className="relative col-span-2">
                      {form.currency === 'IDR' && (
                        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[#737373]">
                          Rp
                        </span>
                      )}
                      <TextInput
                        type="text"
                        inputMode="numeric"
                        value={
                          form.currency === 'IDR'
                            ? formatRupiahInput(v.price_override)
                            : v.price_override
                        }
                        onChange={(e) => {
                          const nextVal =
                            form.currency === 'IDR'
                              ? stripNonDigits(e.target.value)
                              : e.target.value.replace(/[^\d.]/g, '');
                          setVariants((p) =>
                            p.map((r, i) => (i === idx ? { ...r, price_override: nextVal } : r))
                          );
                        }}
                        placeholder={form.currency === 'IDR' ? '0' : 'Override'}
                        className={form.currency === 'IDR' ? 'pl-8 tabular-nums' : 'tabular-nums'}
                      />
                    </div>
                    <label className="col-span-1 flex items-center justify-center text-[11px] text-[#525252]" title="In Stock">
                      <input
                        type="checkbox"
                        checked={v.is_available}
                        onChange={(e) =>
                          setVariants((p) =>
                            p.map((r, i) => (i === idx ? { ...r, is_available: e.target.checked } : r))
                          )
                        }
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setVariants((p) => p.filter((_, i) => i !== idx))}
                      className={`${btnDanger} col-span-1 p-2`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </SectionCard>

          <SectionCard title="SEO Metadata">
            <div className="space-y-4">
              <FormField label="SEO Title">
                <TextInput
                  value={form.seo_title}
                  onChange={(e) => setField('seo_title', e.target.value)}
                  placeholder="Defaults to product name"
                />
              </FormField>
              <FormField label="SEO Description">
                <TextArea
                  rows={2}
                  value={form.seo_description}
                  onChange={(e) => setField('seo_description', e.target.value)}
                  placeholder="Defaults to product description"
                />
              </FormField>
            </div>
          </SectionCard>
        </div>

        {/* Side Column */}
        <div className="space-y-6 lg:col-span-4">
          <SectionCard title="Organization & Visibility">
            <div className="space-y-4">
              <FormField label="Publication Status">
                <SelectInput
                  value={form.status}
                  onChange={(e) => setField('status', e.target.value as 'published' | 'draft' | 'archived')}
                >
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="archived">Archived</option>
                </SelectInput>
              </FormField>

              <ToggleSwitch
                label="Featured Product"
                description="Show in Homepage Featured sections."
                checked={form.is_featured}
                onChange={(v) => setField('is_featured', v)}
              />

              {/* Category */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-medium text-[#171717]">
                    Category<span className="ml-0.5 text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <Link to="/admin/categories" className="text-[11px] text-[#737373] hover:text-[#171717] hover:underline">
                      Manage
                    </Link>
                    <button
                      type="button"
                      onClick={() => openQuickCreate({ kind: 'category' })}
                      className="text-[11px] font-medium text-[#171717] hover:underline"
                    >
                      + New
                    </button>
                  </div>
                </div>
                <SelectInput value={form.category_id} onChange={(e) => setField('category_id', e.target.value)}>
                  <option value="">Select category...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parent_id ? '↳ ' : ''}
                      {c.name}
                      {!c.is_active ? ' (Disabled)' : ''}
                    </option>
                  ))}
                </SelectInput>
              </div>

              {/* Brand */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-medium text-[#171717]">Brand / Maker</label>
                  <div className="flex items-center gap-2">
                    <Link to="/admin/brands" className="text-[11px] text-[#737373] hover:text-[#171717] hover:underline">
                      Manage
                    </Link>
                    <button
                      type="button"
                      onClick={() => openQuickCreate({ kind: 'brand' })}
                      className="text-[11px] font-medium text-[#171717] hover:underline"
                    >
                      + New
                    </button>
                  </div>
                </div>
                <SelectInput value={form.brand_id} onChange={(e) => setField('brand_id', e.target.value)}>
                  <option value="">None</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </SelectInput>
              </div>

              {/* Universal Collections Multi-Select */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-medium text-[#171717]">
                    Collections ({collectionIds.length})
                  </label>
                  <div className="flex items-center gap-2">
                    <Link to="/admin/collections" className="text-[11px] text-[#737373] hover:text-[#171717] hover:underline">
                      Manage
                    </Link>
                    <button
                      type="button"
                      onClick={() => openQuickCreate({ kind: 'collection' })}
                      className="text-[11px] font-medium text-[#171717] hover:underline"
                    >
                      + New
                    </button>
                  </div>
                </div>
                <TextInput
                  value={colSearch}
                  onChange={(e) => setColSearch(e.target.value)}
                  placeholder="Filter collections..."
                  className="mb-2"
                />
                <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-2.5">
                  {filteredCollections.map((col) => (
                    <label key={col.id} className="flex items-center gap-2 text-xs text-[#171717]">
                      <input
                        type="checkbox"
                        checked={collectionIds.includes(col.id)}
                        onChange={(e) =>
                          setCollectionIds((prev) =>
                            e.target.checked ? [...prev, col.id] : prev.filter((x) => x !== col.id)
                          )
                        }
                      />
                      <span className="truncate">{col.name}</span>
                      <span className="ml-auto shrink-0 text-[10px] capitalize text-[#737373]">
                        {(col.collection_type || 'curated').replace(/_/g, ' ')}
                      </span>
                    </label>
                  ))}
                  {filteredCollections.length === 0 && (
                    <p className="text-[11px] text-[#737373]">No matching collections.</p>
                  )}
                </div>
              </div>

              {/* Size / Specification Guide Override */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-medium text-[#171717]">Size / Fit Guide (optional)</label>
                  <Link to="/admin/size-charts" className="text-[11px] text-[#737373] hover:text-[#171717] hover:underline">
                    Manage
                  </Link>
                </div>
                <SelectInput value={form.size_chart_id} onChange={(e) => setField('size_chart_id', e.target.value)}>
                  <option value="">Inherit (Brand → Category → None)</option>
                  {sizeCharts.map((sc) => (
                    <option key={sc.id} value={sc.id}>{sc.name}</option>
                  ))}
                </SelectInput>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Pricing & Stock Status">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <FormField
                  label="Price (optional)"
                  hint={form.price ? `Formatted: ${form.currency === 'IDR' ? 'Rp ' + formatRupiahInput(form.price) : form.currency + ' ' + form.price}` : undefined}
                  className="col-span-2"
                >
                  <div className="relative">
                    {form.currency === 'IDR' && (
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#737373]">
                        Rp
                      </span>
                    )}
                    <TextInput
                      type="text"
                      inputMode="numeric"
                      value={
                        form.currency === 'IDR'
                          ? formatRupiahInput(form.price)
                          : form.price
                      }
                      onChange={(e) => {
                        const nextVal =
                          form.currency === 'IDR'
                            ? stripNonDigits(e.target.value)
                            : e.target.value.replace(/[^\d.]/g, '');
                        setField('price', nextVal);
                      }}
                      placeholder={form.currency === 'IDR' ? '10.000' : 'Optional'}
                      className={form.currency === 'IDR' ? 'pl-9 tabular-nums' : 'tabular-nums'}
                    />
                  </div>
                </FormField>
                <FormField label="Currency">
                  <SelectInput value={form.currency} onChange={(e) => setField('currency', e.target.value)}>
                    {currencyOpts.map((c) => (
                      <option key={c.id} value={c.value}>{c.value}</option>
                    ))}
                  </SelectInput>
                </FormField>
              </div>

              {renderMasterSelect('Availability', 'stock_status', 'stock_status', 'Select availability...')}
              {renderMasterSelect('Condition', 'condition_status', 'condition_status', 'Select condition...')}
              {renderMasterSelect('Authenticity Status', 'authenticity_status', 'authenticity_status', 'Select authenticity...')}

              <FormField label="Badge (optional)">
                <TextInput
                  value={form.badge}
                  onChange={(e) => setField('badge', e.target.value)}
                  placeholder="Optional label (e.g. New, Limited)"
                />
              </FormField>
            </div>
          </SectionCard>

          <SectionCard title="Links & Inquiries">
            <div className="space-y-4">
              <FormField label="External Purchase URL (optional)">
                <TextInput
                  value={form.external_url}
                  onChange={(e) => setField('external_url', e.target.value)}
                  placeholder="https://..."
                />
              </FormField>
              <FormField label="Contact / WhatsApp Override (optional)">
                <TextInput
                  value={form.whatsapp_number}
                  onChange={(e) => setField('whatsapp_number', e.target.value)}
                  placeholder="Defaults to global company number"
                />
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

      {/* Inline Quick Create Master Modal */}
      <AdminModal
        open={quickCreate !== null}
        title={
          quickCreate?.kind === 'category'
            ? 'Quick Add Category'
            : quickCreate?.kind === 'brand'
              ? 'Quick Add Brand'
              : quickCreate?.kind === 'collection'
                ? 'Quick Add Collection'
                : `Add ${quickCreate?.title || 'Master Option'}`
        }
        onClose={() => setQuickCreate(null)}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setQuickCreate(null)} className={btnSecondary}>
              Cancel
            </button>
            <button type="button" disabled={qcSaving} onClick={handleQuickCreateSubmit} className={btnPrimary}>
              {qcSaving ? 'Saving...' : 'Create & Select'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Name / Label" required>
            <TextInput
              autoFocus
              value={qcLabel}
              onChange={(e) => setQcLabel(e.target.value)}
              placeholder={
                quickCreate?.kind === 'category'
                  ? 'e.g. Perfumes, Electronics, Footwear'
                  : quickCreate?.kind === 'brand'
                    ? 'e.g. Dior, Sony, Nike'
                    : quickCreate?.kind === 'collection'
                      ? 'e.g. Summer Drop, Luxury Series'
                      : 'Enter option value...'
              }
            />
          </FormField>

          {quickCreate?.kind === 'category' && (
            <FormField label="Short Description (optional)">
              <TextInput value={qcExtra} onChange={(e) => setQcExtra(e.target.value)} />
            </FormField>
          )}
          {quickCreate?.kind === 'brand' && (
            <FormField label="Country / Origin (optional)">
              <TextInput value={qcExtra} onChange={(e) => setQcExtra(e.target.value)} placeholder="e.g. France" />
            </FormField>
          )}
          {quickCreate?.kind === 'collection' && (
            <FormField label="Collection Type">
              <TextInput
                value={qcExtra}
                onChange={(e) => setQcExtra(e.target.value)}
                placeholder="curated / series / drop"
              />
            </FormField>
          )}
        </div>
      </AdminModal>
    </div>
  );
}
