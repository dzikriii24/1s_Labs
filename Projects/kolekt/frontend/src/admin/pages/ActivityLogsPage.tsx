import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { adminApi } from '../api';
import type { ActivityLogRecord } from '../types';
import { AdminLoading, AdminPageHeader, btnSecondary, SelectInput, StatusBadge, TextInput, useToast } from '../components/AdminUI';

export function ActivityLogsPage() {
  const { toast } = useToast();
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 30, total: 0, total_pages: 0 });
  const [q, setQ] = useState('');
  const [resourceType, setResourceType] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getActivity({ q, resource_type: resourceType, page, limit: 30 })
      .then((res) => {
        setLogs(res.logs);
        setPagination(res.pagination);
      })
      .catch((err) => toast(err.message || 'Failed to load logs.', 'error'))
      .finally(() => setLoading(false));
  }, [q, resourceType, page, toast]);

  useEffect(() => {
    const t = window.setTimeout(load, 150);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div>
      <AdminPageHeader
        title="Activity Logs"
        description="Audit trail of administrator logins, catalog mutations, theme edits, navigation updates, and publishing events."
      />

      <div className="mb-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-[#EAEAEA] bg-white p-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
          <TextInput
            type="search"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Search summary or admin..."
            className="pl-8"
          />
        </div>
        <SelectInput
          value={resourceType}
          onChange={(e) => {
            setPage(1);
            setResourceType(e.target.value);
          }}
          className="w-44"
        >
          <option value="">All Resources</option>
          <option value="auth">Authentication</option>
          <option value="product">Products</option>
          <option value="category">Categories</option>
          <option value="brand">Brands</option>
          <option value="club">Clubs &amp; Teams</option>
          <option value="banner">Banners</option>
          <option value="navigation">Navigation</option>
          <option value="page">Pages</option>
          <option value="cms_config">CMS Publishing</option>
          <option value="media">Media Library</option>
        </SelectInput>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        {loading ? (
          <AdminLoading />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-3 py-3">Administrator</th>
                  <th className="px-3 py-3">Action</th>
                  <th className="px-3 py-3">Resource</th>
                  <th className="px-4 py-3">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-[#737373]">No audit events recorded yet.</td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAFAFA]">
                      <td className="whitespace-nowrap px-4 py-3 text-[11px] text-[#737373]">
                        {new Date(log.created_at.replace(' ', 'T') + 'Z').toLocaleString()}
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-[#171717]">{log.admin_name || 'System'}</p>
                        {log.admin_email && <p className="text-[11px] text-[#737373]">{log.admin_email}</p>}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge tone={log.action.includes('failed') || log.action.includes('deleted') ? 'red' : 'neutral'}>
                          {log.action.replace(/_/g, ' ')}
                        </StatusBadge>
                      </td>
                      <td className="px-3 py-3 text-[#525252]">
                        {log.resource_type}
                        {log.resource_id ? ` #${log.resource_id}` : ''}
                      </td>
                      <td className="px-4 py-3 text-[#171717]">{log.summary}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {pagination.total_pages > 1 && (
          <div className="flex items-center justify-between border-t border-[#EAEAEA] bg-[#F8F8F8] px-4 py-3 text-xs text-[#737373]">
            <span>Page {pagination.page} of {pagination.total_pages}</span>
            <div className="flex gap-1.5">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={btnSecondary}>Previous</button>
              <button type="button" disabled={page >= pagination.total_pages} onClick={() => setPage((p) => p + 1)} className={btnSecondary}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
