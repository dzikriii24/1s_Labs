import { useCallback, useEffect, useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import { adminApi } from '../api';
import { useAdminAuth } from '../components/AdminContext';
import type { CmsConfigEntry, RevisionRecord } from '../types';
import {
  AdminLoading,
  AdminPageHeader,
  btnPrimary,
  btnSecondary,
  ConfirmDialog,
  SectionCard,
  SelectInput,
  StatusBadge,
  useToast,
} from '../components/AdminUI';

export function RevisionsAdminPage() {
  const { toast } = useToast();
  const { refreshDraftCount } = useAdminAuth();
  const [configs, setConfigs] = useState<Record<string, CmsConfigEntry>>({});
  const [revisions, setRevisions] = useState<RevisionRecord[]>([]);
  const [filterKey, setFilterKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<RevisionRecord | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([adminApi.getAllConfig(), adminApi.getRevisions(filterKey || undefined)])
      .then(([cfg, rev]) => {
        setConfigs(cfg.configs);
        setRevisions(rev.revisions);
      })
      .catch((err) => toast(err.message || 'Failed to load revisions.', 'error'))
      .finally(() => setLoading(false));
  }, [filterKey, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const draftList = Object.values(configs).filter((c) => c.has_draft);

  const publishAll = async () => {
    setBusy(true);
    try {
      const res = await adminApi.publishAll();
      toast(`Published ${res.published_keys.length} module(s) live.`);
      await refreshDraftCount();
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Publish failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <AdminLoading label="Loading revisions..." />;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Publish Center & Revision History"
        description="Review unpublished drafts across all CMS modules, publish atomically, or restore previous snapshots."
        actions={
          draftList.length > 0 ? (
            <button type="button" disabled={busy} onClick={publishAll} className={btnPrimary}>
              Publish All Drafts ({draftList.length})
            </button>
          ) : undefined
        }
      />

      <SectionCard title="Current Configuration Modules">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {Object.values(configs).map((c) => (
            <div key={c.key} className="flex items-center justify-between rounded-xl border border-[#EAEAEA] px-3.5 py-2.5 text-xs">
              <div>
                <p className="font-semibold capitalize text-[#171717]">{c.key.replace(/_/g, ' ')}</p>
                <p className="text-[11px] text-[#737373]">
                  {c.published_at ? `Published ${new Date(c.published_at.replace(' ', 'T') + 'Z').toLocaleString()}` : 'Initial'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {c.has_draft ? (
                  <>
                    <StatusBadge tone="amber">Draft</StatusBadge>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.publishConfig(c.key as never);
                        toast(`Published ${c.key}.`);
                        await refreshDraftCount();
                        load();
                      }}
                      className="rounded border border-[#171717] px-2 py-0.5 text-[11px] font-medium hover:bg-[#171717] hover:text-white"
                    >
                      Publish
                    </button>
                  </>
                ) : (
                  <StatusBadge tone="green">Live</StatusBadge>
                )}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Revision Snapshots"
        actions={
          <SelectInput value={filterKey} onChange={(e) => setFilterKey(e.target.value)} className="w-48">
            <option value="">All CMS Modules</option>
            {Object.keys(configs).map((k) => (
              <option key={k} value={k}>{k.replace(/_/g, ' ')}</option>
            ))}
          </SelectInput>
        }
      >
        {revisions.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#737373]">
            No historical snapshots yet. Snapshots are created automatically whenever you publish configuration updates.
          </p>
        ) : (
          <div className="divide-y divide-[#EAEAEA]">
            {revisions.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <History className="h-3.5 w-3.5 text-[#737373]" />
                    <span className="font-semibold capitalize text-[#171717]">{r.config_key.replace(/_/g, ' ')}</span>
                    <StatusBadge tone="neutral">{r.action}</StatusBadge>
                    <span className="text-[11px] text-[#A3A3A3]">#{r.id}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#737373]">
                    {r.note || 'Snapshot'} · {r.created_by_email || 'System'} · {new Date(r.created_at.replace(' ', 'T') + 'Z').toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await adminApi.restoreRevision(r.id, 'draft');
                      toast(`Restored #${r.id} into draft.`);
                      await refreshDraftCount();
                      load();
                    }}
                    className={btnSecondary}
                  >
                    Load to Draft
                  </button>
                  <button type="button" onClick={() => setRestoreTarget(r)} className={btnPrimary}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore Live
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <ConfirmDialog
        open={restoreTarget !== null}
        title="Restore Snapshot Live?"
        message={`This will restore snapshot #${restoreTarget?.id} (${restoreTarget?.config_key}) and immediately publish it to the public website.`}
        confirmLabel="Restore & Publish"
        onCancel={() => setRestoreTarget(null)}
        onConfirm={async () => {
          if (!restoreTarget) return;
          await adminApi.restoreRevision(restoreTarget.id, 'publish');
          toast('Configuration restored & published.');
          setRestoreTarget(null);
          await refreshDraftCount();
          load();
        }}
      />
    </div>
  );
}
