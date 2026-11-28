import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Send,
  X,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { GenericStatusBadge } from '../components/Badges';
import { BacklinkCampaignRecord, PublicationJobRecord } from '../types';
import { formatDateTime } from '../utils/format';

export const AutoPublishingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCampaignId = Number(searchParams.get('campaign_id') || 0);

  const [campaigns, setCampaigns] = useState<BacklinkCampaignRecord[]>([]);
  const [jobs, setJobs] = useState<PublicationJobRecord[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<number>(initialCampaignId);
  const [mode, setMode] = useState('draft');
  const [scheduledAt, setScheduledAt] = useState('');
  const [editorialConsent, setEditorialConsent] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [verifyingId, setVerifyingId] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadPublishingData = async () => {
    try {
      const [cRes, jRes] = await Promise.all([
        apiRequest<{ campaigns: BacklinkCampaignRecord[] }>('/api/backlinks/campaigns'),
        apiRequest<{ jobs: PublicationJobRecord[] }>('/api/backlinks/jobs'),
      ]);
      const camps = cRes.campaigns || [];
      setCampaigns(camps);
      setJobs(jRes.jobs || []);
      if (camps.length > 0 && !camps.some((c) => c.id === selectedCampaignId)) {
        setSelectedCampaignId(camps[0].id);
        setMode(camps[0].publish_mode || 'draft');
        setEditorialConsent(camps[0].editorial_approved);
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Failed to load publishing queue.' });
    }
  };

  useEffect(() => {
    loadPublishingData();
  }, []);

  const selectedCampaign = campaigns.find((c) => c.id === selectedCampaignId) || null;

  useEffect(() => {
    if (selectedCampaign) {
      setMode(selectedCampaign.publish_mode || 'draft');
      setEditorialConsent(selectedCampaign.editorial_approved);
    }
  }, [selectedCampaignId]);

  const handleExecutePublish = async () => {
    if (!selectedCampaign) return;
    setPublishing(true);
    setBanner(null);
    try {
      const res = await apiRequest<{ message: string; job: PublicationJobRecord }>(
        '/api/backlinks/publish',
        {
          method: 'POST',
          body: JSON.stringify({
            campaign_id: selectedCampaign.id,
            publish_mode: mode,
            scheduled_at: mode === 'future' && scheduledAt ? scheduledAt : undefined,
            confirm_publish: true,
            editorial_approved: editorialConsent,
          }),
        }
      );
      setConfirmOpen(false);
      setBanner({ type: 'success', text: res.message });
      await loadPublishingData();
    } catch (err: any) {
      setConfirmOpen(false);
      setBanner({ type: 'error', text: err.message || 'Auto-publishing failed.' });
      await loadPublishingData();
    } finally {
      setPublishing(false);
    }
  };

  const handleVerifyJob = async (jobId: number) => {
    setVerifyingId(jobId);
    setBanner(null);
    try {
      const res = await apiRequest<{ verification: any; job: PublicationJobRecord }>(
        `/api/backlinks/jobs/${jobId}/verify`,
        { method: 'POST' }
      );
      setBanner({
        type: res.verification?.ok ? 'success' : 'error',
        text: res.verification?.ok
          ? `Verified WP Post #${res.job.wp_post_id}: ${res.verification.verification_status}`
          : res.verification?.error || 'Verification failed.',
      });
      await loadPublishingData();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Verification error.' });
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex items-start gap-3">
        <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-200 shrink-0">
          <Send className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">WordPress Auto-Publishing Engine</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Executes content validation, backlink relevance checks, preview verification, and REST API publication to authorized WordPress sites in Draft, Pending Review, Scheduled, or Direct Publish modes.
          </p>
        </div>
      </div>

      {banner && (
        <div
          className={`p-4 rounded-xl border text-xs font-medium flex items-center justify-between ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{banner.text}</span>
          <button onClick={() => setBanner(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Pre-flight Publishing Console */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-4 text-xs">
          <h3 className="text-sm font-bold text-slate-900">1. Configure Publication Dispatch</h3>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Select Backlink Campaign</label>
            <select
              value={selectedCampaignId || ''}
              onChange={(e) => setSelectedCampaignId(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-medium"
            >
              {campaigns.length === 0 && <option value="">No campaigns available</option>}
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.domain} ({c.status})
                </option>
              ))}
            </select>
          </div>

          {selectedCampaign && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Publication Mode</label>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="draft">Draft (Save quietly in WP)</option>
                    <option value="pending">Pending Review (Editor review)</option>
                    <option value="future">Scheduled (Future timestamp)</option>
                    <option value="publish">Publish Live Now</option>
                  </select>
                </div>
                <div>
                  <span className="block font-semibold text-slate-700 mb-1">Relevance Score</span>
                  <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-emerald-700">
                    {selectedCampaign.relevance_score}/100 ({selectedCampaign.validation?.word_count || 0} words)
                  </div>
                </div>
              </div>

              {mode === 'future' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Schedule Timestamp (UTC)</label>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              )}

              <label className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editorialConsent}
                  onChange={(e) => setEditorialConsent(e.target.checked)}
                  className="mt-0.5 rounded text-brand-600"
                />
                <span>
                  Editorial Consent Verified: I confirm authorized website owner / editorial permission to submit this content via WordPress REST API.
                </span>
              </label>

              <button
                onClick={() => setConfirmOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 shadow-sm"
              >
                <Send className="w-4 h-4" />
                <span>Validate &amp; Submit to WordPress ({mode})</span>
              </button>
            </>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-3 text-xs">
          <h3 className="text-sm font-bold text-slate-900">2. Article &amp; Backlink Preview</h3>
          {selectedCampaign ? (
            <>
              <div className="font-bold text-slate-900 text-sm">{selectedCampaign.article_title}</div>
              <div className="text-[11px] text-slate-500">
                Link: <span className="font-mono text-brand-600">{selectedCampaign.target_url}</span> · Anchor: &ldquo;{selectedCampaign.anchor_text}&rdquo; ({selectedCampaign.rel_attribute})
              </div>
              <div
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 max-h-64 overflow-y-auto leading-relaxed text-slate-800 space-y-2"
                dangerouslySetInnerHTML={{ __html: selectedCampaign.preview_html || selectedCampaign.article_content }}
              />
            </>
          ) : (
            <div className="py-12 text-center text-slate-400">Select or create a Backlink Campaign first.</div>
          )}
        </div>
      </div>

      {/* Publication Jobs History */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Publication Execution History</h3>
          <button
            onClick={loadPublishingData}
            className="text-xs font-semibold text-brand-600 hover:underline inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Job / Campaign</th>
                <th className="py-3.5 px-4">Website</th>
                <th className="py-3.5 px-4">WP Post ID &amp; Mode</th>
                <th className="py-3.5 px-4">Published URL</th>
                <th className="py-3.5 px-4">Verification</th>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4 text-right">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {jobs.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-slate-400">No publications submitted yet.</td></tr>
              ) : (
                jobs.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">#{j.id} · {j.campaign_name}</div>
                      {j.error_message && <div className="text-[11px] text-rose-600">{j.error_message}</div>}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-800">{j.domain}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-slate-900">
                        {j.wp_post_id ? `Post #${j.wp_post_id}` : '—'}
                      </span>
                      <div className="mt-1"><GenericStatusBadge status={j.wp_post_status || j.requested_mode} /></div>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      {j.published_url ? (
                        <a
                          href={j.published_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-brand-600 hover:underline truncate max-w-full"
                        >
                          <span className="truncate">{j.published_url}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <GenericStatusBadge status={j.verification_status} />
                      {j.http_status && <span className="ml-1.5 font-mono text-[11px] text-slate-500">HTTP {j.http_status}</span>}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                      {j.created_at ? formatDateTime(j.created_at) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {j.wp_post_id && (
                        <button
                          onClick={() => handleVerifyJob(j.id)}
                          disabled={verifyingId === j.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{verifyingId === j.id ? 'Checking...' : 'Verify'}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Publication Dialog */}
      {confirmOpen && selectedCampaign && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">Confirm WordPress REST Submission</h3>
                <p className="text-slate-600 mt-1">
                  Submit <strong>{selectedCampaign.article_title}</strong> to{' '}
                  <span className="font-mono font-semibold">{selectedCampaign.domain}</span> as{' '}
                  <strong className="uppercase">{mode}</strong>?
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleExecutePublish}
                disabled={publishing}
                className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-50"
              >
                {publishing ? 'Submitting via WP REST API...' : 'Confirm & Execute'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

