import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Copy, Download, ExternalLink, Plus, Search, Trash2, Upload } from 'lucide-react';
import { adminApi } from '../api';
import type { AdminBrand, AdminCategory, AdminProductRow } from '../types';
import {
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  ConfirmDialog,
  SelectInput,
  StatusBadge,
  TextInput,
  useToast,
} from '../components/AdminUI';
import { formatPrice } from '../../utils/format';

export function ProductsAdminPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, total_pages: 0 });
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkCatId, setBulkCatId] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<number[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ created: number; errors: string[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const q = searchParams.get('q') || '';
  const status = searchParams.get('status') || '';
  const categoryId = searchParams.get('category_id') || '';
  const brandId = searchParams.get('brand_id') || '';
  const sort = searchParams.get('sort') || 'updated_desc';
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const updateParam = (patch: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (!v) next.delete(k);
      else next.set(k, v);
    });
    if (!('page' in patch)) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getProducts({ q, status, category_id: categoryId, brand_id: brandId, sort, page, limit: 15 })
      .then((res) => {
        setProducts(res.products);
        setPagination(res.pagination);
        setSelectedIds([]);
      })
      .catch((err) => toast(err.message || 'Failed to load products.', 'error'))
      .finally(() => setLoading(false));
  }, [q, status, categoryId, brandId, sort, page, toast]);

  useEffect(() => {
    adminApi.getCategories().then((r) => setCategories(r.categories)).catch(() => {});
    adminApi.getBrands().then((r) => setBrands(r.brands)).catch(() => {});
  }, []);

  useEffect(() => {
    const t = window.setTimeout(load, 150);
    return () => window.clearTimeout(t);
  }, [load]);

  const toggleAll = () => {
    if (selectedIds.length === products.length) setSelectedIds([]);
    else setSelectedIds(products.map((p) => p.id));
  };

  const toggleOne = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const runBulk = async (action: string, catId?: number) => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      const res = await adminApi.bulkProducts(selectedIds, action, catId);
      toast(`Updated ${res.affected} product(s).`);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Bulk action failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    try {
      if (confirmDelete.length === 1) {
        await adminApi.deleteProduct(confirmDelete[0]);
      } else {
        await adminApi.bulkProducts(confirmDelete, 'delete');
      }
      toast(`Deleted ${confirmDelete.length} product(s).`);
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = async (id: number) => {
    try {
      await adminApi.duplicateProduct(id);
      toast('Product duplicated as draft.');
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Duplicate failed.', 'error');
    }
  };

  const handleCsvImport = async (file: File | undefined) => {
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    try {
      const res = await adminApi.importProductsCsv(file);
      setImportResult({ created: res.created, errors: res.errors });
      toast(`Imported ${res.created} product(s).`);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Import failed.', 'error');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Products"
        description={`Manage all ${pagination.total} catalog products, pricing, images, specifications, and publication status.`}
        actions={
          <>
            <button type="button" onClick={() => { setImportResult(null); setImportOpen(true); }} className={btnSecondary}>
              <Upload className="h-3.5 w-3.5" />
              Import CSV
            </button>
            <a href="/api/admin/products/export" className={btnSecondary}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </a>
            <Link to="/admin/products/new" className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </Link>
          </>
        }
      />

      {/* Filter Bar */}
      <div className="mb-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-[#EAEAEA] bg-white p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
          <TextInput
            type="search"
            value={q}
            onChange={(e) => updateParam({ q: e.target.value })}
            placeholder="Search name, SKU, club, brand..."
            className="pl-8"
          />
        </div>
        <SelectInput value={status} onChange={(e) => updateParam({ status: e.target.value })} className="w-36">
          <option value="">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </SelectInput>
        <SelectInput value={categoryId} onChange={(e) => updateParam({ category_id: e.target.value })} className="w-44">
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </SelectInput>
        <SelectInput value={brandId} onChange={(e) => updateParam({ brand_id: e.target.value })} className="w-40">
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </SelectInput>
        <SelectInput value={sort} onChange={(e) => updateParam({ sort: e.target.value })} className="w-40">
          <option value="updated_desc">Recently Updated</option>
          <option value="newest">Newest Created</option>
          <option value="name_asc">Name A–Z</option>
          <option value="price_asc">Price Low–High</option>
          <option value="price_desc">Price High–Low</option>
        </SelectInput>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#171717] bg-[#171717] px-4 py-2.5 text-xs text-white">
          <span className="font-medium">{selectedIds.length} product(s) selected</span>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy} onClick={() => runBulk('publish')} className="rounded-md bg-white/15 px-2.5 py-1 hover:bg-white/25">
              Publish
            </button>
            <button type="button" disabled={busy} onClick={() => runBulk('draft')} className="rounded-md bg-white/15 px-2.5 py-1 hover:bg-white/25">
              Set Draft
            </button>
            <div className="flex items-center gap-1">
              <select
                value={bulkCatId}
                onChange={(e) => setBulkCatId(e.target.value)}
                className="h-7 rounded-md bg-white px-2 text-[11px] text-[#171717]"
              >
                <option value="">Move to category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {bulkCatId && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runBulk('assign_category', Number(bulkCatId))}
                  className="rounded-md bg-white px-2.5 py-1 font-medium text-[#171717]"
                >
                  Apply
                </button>
              )}
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmDelete(selectedIds)}
              className="rounded-md bg-red-600 px-2.5 py-1 hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        {loading ? (
          <AdminLoading label="Loading products..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={products.length > 0 && selectedIds.length === products.length}
                      onChange={toggleAll}
                      aria-label="Select all products"
                      className="rounded border-[#D4D4D4]"
                    />
                  </th>
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Category / Club</th>
                  <th className="px-3 py-3">Season / Type</th>
                  <th className="px-3 py-3">Price</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[#737373]">
                      No products match the current filters.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleOne(p.id)}
                          aria-label={`Select ${p.name}`}
                          className="rounded border-[#D4D4D4]"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-9 shrink-0 overflow-hidden rounded border border-[#EAEAEA] bg-[#F8F8F8]">
                            {p.primary_image && (
                              <img src={p.primary_image} alt={p.name} className="h-full w-full object-cover" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link to={`/admin/products/${p.id}`} className="block max-w-[260px] truncate font-semibold text-[#171717] hover:underline">
                              {p.name}
                            </Link>
                            <p className="text-[11px] text-[#737373]">
                              {p.brand_name || 'No brand'}
                              {p.sku ? ` · ${p.sku}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[#525252]">
                        <p>{p.category_name}</p>
                        {p.club_name && <p className="text-[11px] text-[#737373]">{p.club_name}</p>}
                      </td>
                      <td className="px-3 py-3 text-[#525252]">
                        <p>{p.season || '—'}</p>
                        {p.product_type && <p className="text-[11px] text-[#737373]">{p.product_type}</p>}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-[#171717]">
                        {formatPrice(p.price, p.currency) || '—'}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          <StatusBadge tone={p.status === 'published' ? 'green' : p.status === 'draft' ? 'amber' : 'neutral'}>
                            {p.status}
                          </StatusBadge>
                          {p.is_featured && <StatusBadge tone="dark">Featured</StatusBadge>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <a
                            href={`/product/${p.slug}?preview=1`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Preview"
                            className="rounded-md p-1.5 text-[#737373] hover:bg-[#F3F3F3] hover:text-[#171717]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(p.id)}
                            title="Duplicate"
                            className="rounded-md p-1.5 text-[#737373] hover:bg-[#F3F3F3] hover:text-[#171717]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <Link to={`/admin/products/${p.id}`} className={`${btnSecondary} px-2.5 py-1`}>
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete([p.id])}
                            title="Delete"
                            className={`${btnDanger} px-2 py-1`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="flex items-center justify-between border-t border-[#EAEAEA] bg-[#F8F8F8] px-4 py-3 text-xs text-[#737373]">
            <span>
              Page {pagination.page} of {pagination.total_pages} ({pagination.total} items)
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateParam({ page: String(pagination.page - 1) })}
                className={btnSecondary}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.total_pages}
                onClick={() => updateParam({ page: String(pagination.page + 1) })}
                className={btnSecondary}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete Product(s)"
        message={`Are you sure you want to permanently delete ${confirmDelete?.length ?? 0} product(s)? This removes associated images, attributes, and variants.`}
        confirmLabel="Delete Permanently"
        danger
        busy={busy}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* CSV Import Modal */}
      <AdminModal open={importOpen} title="Import Products from CSV" onClose={() => setImportOpen(false)} size="md">
        <p className="text-xs leading-relaxed text-[#525252]">
          Download the validated CSV template, fill in product rows using existing category/brand/club slugs, and upload below. Imported rows default to <strong>draft</strong> unless specified.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href="/api/admin/products/import-template" className={btnSecondary}>
            <Download className="h-3.5 w-3.5" />
            Download CSV Template
          </a>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => handleCsvImport(e.target.files?.[0])}
          />
          <button type="button" disabled={importing} onClick={() => fileRef.current?.click()} className={btnPrimary}>
            <Upload className="h-3.5 w-3.5" />
            {importing ? 'Importing...' : 'Upload CSV File'}
          </button>
        </div>

        {importResult && (
          <div className="mt-4 rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-3 text-xs">
            <p className="font-semibold text-[#171717]">Created {importResult.created} product(s).</p>
            {importResult.errors.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-red-700">
                {importResult.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </AdminModal>
    </div>
  );
}
