import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { adminApi } from '../api';
import { useAdminAuth } from '../components/AdminContext';
import type { ActivityLogRecord, AdminProductRow } from '../types';
import { AdminLoading, AdminPageHeader, btnPrimary, btnSecondary, SectionCard, StatusBadge } from '../components/AdminUI';
import { formatPrice } from '../../utils/format';

export function AdminDashboardPage() {
  const { can } = useAdminAuth();
  const [data, setData] = useState<{
    stats: Record<string, number>;
    recent_products: AdminProductRow[];
    recent_activity: ActivityLogRecord[];
    pending_drafts: { config_key: string; updated_at: string }[];
    last_published_at: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) return <AdminLoading label="Loading dashboard metrics..." />;

  const statCards = [
    { label: 'Total Products', value: data.stats.total_products ?? 0, to: '/admin/products' },
    { label: 'Published Products', value: data.stats.published_products ?? 0, to: '/admin/products?status=published' },
    { label: 'Draft Products', value: data.stats.draft_products ?? 0, to: '/admin/products?status=draft' },
    { label: 'Categories', value: data.stats.categories ?? 0, to: '/admin/categories' },
    { label: 'Brands', value: data.stats.brands ?? 0, to: '/admin/brands' },
    { label: 'Collections', value: data.stats.collections ?? 0, to: '/admin/collections' },
    { label: 'Active Banners', value: data.stats.active_banners ?? 0, to: '/admin/banners' },
    { label: 'Media Assets', value: data.stats.media_assets ?? 0, to: '/admin/media' },
  ];

  const quickActions = [
    { label: 'Add Product', to: '/admin/products/new', show: can('products') },
    { label: 'Manage Categories', to: '/admin/categories', show: can('categories') },
    { label: 'Manage Brands', to: '/admin/brands', show: can('brands') },
    { label: 'Manage Collections', to: '/admin/collections', show: can('collections') },
    { label: 'Attributes & Groups', to: '/admin/attributes', show: can('attributes') },
    { label: 'Visual Studio', to: '/admin/pages', show: can('homepage') },
    { label: 'Theme & Appearance', to: '/admin/appearance', show: can('theme') },
  ].filter((a) => a.show);

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        description="Real-time status of your KOLEKT digital catalog database and publishing pipeline."
        badge={
          data.pending_drafts.length > 0 ? (
            <StatusBadge tone="amber">{data.pending_drafts.length} Unpublished Draft(s)</StatusBadge>
          ) : (
            <StatusBadge tone="green">All Changes Published</StatusBadge>
          )
        }
        actions={
          <>
            <a href="/" target="_blank" rel="noopener noreferrer" className={btnSecondary}>
              View Public Website
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            {can('products') && (
              <Link to="/admin/products/new" className={btnPrimary}>
                <Plus className="h-3.5 w-3.5" />
                Add Product
              </Link>
            )}
          </>
        }
      />

      {/* Real Database Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statCards.map((s) => (
          <Link
            key={s.label}
            to={s.to}
            className="group rounded-xl border border-[#EAEAEA] bg-white p-4 transition-colors hover:border-[#171717]"
          >
            <p className="text-[11px] font-medium text-[#737373]">{s.label}</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight text-[#171717]">{s.value}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#D4D4D4] transition-transform group-hover:translate-x-0.5 group-hover:text-[#171717]" />
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions & Publishing Status */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard title="Quick Actions" className="lg:col-span-2">
          <div className="flex flex-wrap gap-2">
            {quickActions.map((a) => (
              <Link key={a.to} to={a.to} className={btnSecondary}>
                {a.label}
              </Link>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Publishing Status">
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#737373]">Pending Draft Configs</span>
              <span className="font-medium text-[#171717]">{data.pending_drafts.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#737373]">Last Published</span>
              <span className="font-medium text-[#171717]">
                {data.last_published_at ? new Date(data.last_published_at.replace(' ', 'T') + 'Z').toLocaleDateString() : 'Initial'}
              </span>
            </div>
            {data.pending_drafts.length > 0 && (
              <div className="border-t border-[#EAEAEA] pt-2.5">
                <p className="mb-1.5 text-[11px] font-medium text-[#737373]">Unpublished sections:</p>
                <div className="flex flex-wrap gap-1.5">
                  {data.pending_drafts.map((d) => (
                    <StatusBadge key={d.config_key} tone="amber">
                      {d.config_key.replace(/_/g, ' ')}
                    </StatusBadge>
                  ))}
                </div>
              </div>
            )}
            <Link to="/admin/revisions" className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#171717] hover:underline">
              Open Publish &amp; Revisions
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </SectionCard>
      </div>

      {/* Recently Updated Products & Recent Activity */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <SectionCard
          title="Recently Updated Products"
          className="lg:col-span-7"
          actions={
            can('products') ? (
              <Link to="/admin/products" className="text-xs font-medium text-[#737373] hover:text-[#171717]">
                View all
              </Link>
            ) : undefined
          }
        >
          <div className="divide-y divide-[#EAEAEA]">
            {data.recent_products.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#737373]">No products yet.</p>
            ) : (
              data.recent_products.map((p) => (
                <Link
                  key={p.id}
                  to={`/admin/products/${p.id}`}
                  className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:bg-[#FAFAFA]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-10 w-8 shrink-0 overflow-hidden rounded border border-[#EAEAEA] bg-[#F8F8F8]">
                      {p.primary_image && (
                        <img src={p.primary_image} alt={p.name} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#171717]">{p.name}</p>
                      <p className="truncate text-[11px] text-[#737373]">
                        {[p.brand_name, p.category_name, p.club_name].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="hidden text-xs font-medium text-[#171717] sm:inline">
                      {formatPrice(p.price, p.currency) || '—'}
                    </span>
                    <StatusBadge tone={p.status === 'published' ? 'green' : p.status === 'draft' ? 'amber' : 'neutral'}>
                      {p.status}
                    </StatusBadge>
                  </div>
                </Link>
              ))
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Recent Activity"
          className="lg:col-span-5"
          actions={
            can('activity') ? (
              <Link to="/admin/activity" className="text-xs font-medium text-[#737373] hover:text-[#171717]">
                All logs
              </Link>
            ) : undefined
          }
        >
          <div className="divide-y divide-[#EAEAEA]">
            {data.recent_activity.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#737373]">No recent activity recorded.</p>
            ) : (
              data.recent_activity.map((log) => (
                <div key={log.id} className="py-2.5">
                  <p className="text-xs font-medium text-[#171717]">{log.summary}</p>
                  <p className="mt-0.5 text-[11px] text-[#737373]">
                    {log.admin_name || log.admin_email || 'System'} ·{' '}
                    {new Date(log.created_at.replace(' ', 'T') + 'Z').toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
