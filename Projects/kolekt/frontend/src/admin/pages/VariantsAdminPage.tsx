import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import type { AdminVariantRow } from '../types';
import {
  AdminLoading,
  AdminPageHeader,
  btnDanger,
  btnSecondary,
  ConfirmDialog,
  StatusBadge,
  TextInput,
  useToast,
} from '../components/AdminUI';
import { formatPrice } from '../../utils/format';

export function VariantsAdminPage() {
  const { toast } = useToast();
  const [variants, setVariants] = useState<AdminVariantRow[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [delTarget, setDelTarget] = useState<AdminVariantRow | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getVariants(q.trim() || undefined)
      .then((res) => setVariants(res.variants))
      .catch((err) => toast(err.message || 'Failed to load variants.', 'error'))
      .finally(() => setLoading(false));
  }, [q, toast]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const toggleAvailability = async (v: AdminVariantRow) => {
    try {
      await adminApi.updateVariant(v.id, {
        ...v,
        is_available: !v.is_available,
      });
      setVariants((prev) =>
        prev.map((row) => (row.id === v.id ? { ...row, is_available: !row.is_available } : row))
      );
      toast('Variant stock updated.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Product Variants"
        description="Overview of all configurable options (sizes, volumes, colors, storage, editions) across your product catalog."
        actions={
          <Link to="/admin/products" className={btnSecondary}>
            Manage Products
          </Link>
        }
      />

      <div className="mb-4 flex items-center justify-between gap-3">
        <TextInput
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search product, variant group, label, or SKU..."
          className="max-w-sm"
        />
        <span className="text-xs text-[#737373]">{variants.length} variant(s)</span>
      </div>

      {loading ? (
        <AdminLoading />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Option Group</th>
                  <th className="px-3 py-3">Label</th>
                  <th className="px-3 py-3">SKU</th>
                  <th className="px-3 py-3">Price Override</th>
                  <th className="px-3 py-3">Availability</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {variants.map((v) => (
                  <tr key={v.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-medium text-[#171717]">
                      <Link to={`/admin/products/${v.product_id}`} className="hover:underline">
                        {v.product_name}
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-[#737373]">{v.category_name}</td>
                    <td className="px-3 py-3">
                      <StatusBadge tone="neutral">{v.variant_group}</StatusBadge>
                    </td>
                    <td className="px-3 py-3 font-medium text-[#171717]">{v.variant_label}</td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#525252]">
                      {v.sku || '—'}
                    </td>
                    <td className="px-3 py-3 text-[#525252]">
                      {v.price_override !== null ? formatPrice(v.price_override, 'IDR') : '—'}
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => toggleAvailability(v)}
                        className="cursor-pointer"
                      >
                        <StatusBadge tone={v.is_available ? 'green' : 'neutral'}>
                          {v.is_available ? 'In Stock' : 'Out of Stock'}
                        </StatusBadge>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Link
                          to={`/admin/products/${v.product_id}`}
                          className={`${btnSecondary} px-2.5 py-1`}
                        >
                          Edit Product
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDelTarget(v)}
                          className={`${btnDanger} px-2 py-1`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {variants.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-xs text-[#737373]">
                      No product variants found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(delTarget)}
        title="Delete Variant"
        message={`Delete "${delTarget?.variant_group}: ${delTarget?.variant_label}" from "${delTarget?.product_name}"?`}
        confirmLabel="Delete Variant"
        danger
        onCancel={() => setDelTarget(null)}
        onConfirm={async () => {
          if (!delTarget) return;
          await adminApi.deleteVariant(delTarget.id);
          toast('Variant deleted.');
          setDelTarget(null);
          load();
        }}
      />
    </div>
  );
}
