import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  Plus,
  Radar,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { GenericStatusBadge } from '../components/Badges';
import { BacklinkCampaignRecord, WordPressConnectionFullRecord } from '../types';
import { formatDateTime } from '../utils/format';

export const BacklinkCampaignsPage: React.FC = () => {
  const navigate = useNavigate();

  const [campaigns, setCampaigns] = useState<BacklinkCampaignRecord[]>([]);
  const [connections, setConnections] = useState<WordPressConnectionFullRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Create Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [connectionId, setConnectionId] = useState<number>(0);
  const [targetUrl, setTargetUrl] = useState('');
  const [anchorText, setAnchorText] = useState('');
  const [placementType, setPlacementType] = useState('contextual');
  const [relAttr, setRelAttr] = useState('dofollow');
  const [articleTitle, setArticleTitle] = useState('');
  const [targetKeywords, setTargetKeywords] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [articleContent, setArticleContent] = useState('');
  const [publishMode, setPublishMode] = useState('draft');
  const [scheduledAt, setScheduledAt] = useState('');
  const [editorialApproved, setEditorialApproved] = useState(false);

  const [previewResult, setPreviewResult] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [inspectCampaign, setInspectCampaign] = useState<BacklinkCampaignRecord | null>(null);

  const verifiedConns = connections.filter((c) => c.connection_status === 'Verified');

  const loadData = async () => {
    setLoading(true);
    try {
      const [cRes, connRes] = await Promise.all([
        apiRequest<{ campaigns: BacklinkCampaignRecord[] }>('/api/backlinks/campaigns'),
        apiRequest<{ connections: WordPressConnectionFullRecord[] }>('/api/backlinks/connections'),
      ]);
      setCampaigns(cRes.campaigns || []);
      const allConns = connRes.connections || [];
      setConnections(allConns);
      const firstVerified = allConns.find((c) => c.connection_status === 'Verified');
      if (firstVerified && !connectionId) setConnectionId(firstVerified.id);
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Failed to load campaigns.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedConn = connections.find((c) => c.id === connectionId);

  const handleAnalyzePreview = async () => {
    if (!selectedConn) return;
    setBanner(null);
    try {
      const res = await apiRequest('/api/backlinks/campaigns/preview', {
        method: 'POST',
        body: JSON.stringify({
          name: name || 'Preview',
          domain_id: selectedConn.domain_id,
          connection_id: selectedConn.id,
          target_url: targetUrl,
          anchor_text: anchorText,
          placement_type: placementType,
          rel_attribute: relAttr,
          article_title: articleTitle,
          target_keywords: targetKeywords,
          article_content: articleContent,
          publish_mode: publishMode,
        }),
      });
      setPreviewResult(res);
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Relevance preview failed.' });
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConn) return;
    setSubmitting(true);
    setBanner(null);
    try {
      const res = await apiRequest<{ message: string }>('/api/backlinks/campaigns', {
        method: 'POST',
        body: JSON.stringify({
          name,
          domain_id: selectedConn.domain_id,
          connection_id: selectedConn.id,
          target_url: targetUrl,
          anchor_text: anchorText,
          placement_type: placementType,
          rel_attribute: relAttr,
          article_title: articleTitle,
          target_keywords: targetKeywords || undefined,
          article_content: articleContent,
          category_name: categoryName || undefined,
          publish_mode: publishMode,
          scheduled_at: publishMode === 'future' && scheduledAt ? scheduledAt : undefined,
          editorial_approved: editorialApproved,
        }),
      });
      setBanner({ type: 'success', text: res.message });
      setCreateOpen(false);
      setPreviewResult(null);
      setName('');
      setTargetUrl('');
      setAnchorText('');
      setArticleTitle('');
      setArticleContent('');
      await loadData();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Failed to create campaign.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      const res = await apiRequest<{ message: string }>(`/api/backlinks/campaigns/${id}/approve`, {
        method: 'PUT',
      });
      setBanner({ type: 'success', text: res.message });
      await loadData();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Approval failed.' });
    }
  };

  const handleDelete = async (id: number, cName: string) => {
    if (!window.confirm(`Delete campaign '${cName}'?`)) return;
    try {
      const res = await apiRequest<{ message: string }>(`/api/backlinks/campaigns/${id}`, {
        method: 'DELETE',
      });
      setBanner({ type: 'success', text: res.message });
      await loadData();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Delete failed.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-200 shrink-0">
            <Radar className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Backlink Placement &amp; Campaign Manager
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 max-w-3xl">
              Configure contextual, editorial, resource page, or reference placements with real topical relevance analysis, HTML preview, and editorial authorization prior to publishing.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/backlinks/connections"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Manage WP Connections ({verifiedConns.length})
          </Link>
          <button
            onClick={() => setCreateOpen(true)}
            disabled={verifiedConns.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>Create Backlink Campaign</span>
          </button>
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

      {/* Campaigns Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Campaign &amp; Article</th>
                <th className="py-3.5 px-4">Connected Site</th>
                <th className="py-3.5 px-4">Anchor &amp; Destination</th>
                <th className="py-3.5 px-4">Placement &amp; Rel</th>
                <th className="py-3.5 px-4">Relevance</th>
                <th className="py-3.5 px-4">Editorial &amp; Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center text-slate-400">Loading campaigns...</td></tr>
              ) : campaigns.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-slate-400">No backlink campaigns yet. Create one targeting a verified WordPress connection.</td></tr>
              ) : (
                campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{c.name}</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-xs">{c.article_title}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-800">{c.domain}</td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-brand-700">&ldquo;{c.anchor_text}&rdquo;</div>
                      <div className="font-mono text-[11px] text-slate-500 truncate">{c.target_url}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="capitalize font-medium text-slate-800">{c.placement_type.replace('_', ' ')}</span>
                      <div className="mt-1"><GenericStatusBadge status={c.rel_attribute} /></div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold">
                      <span className={c.relevance_score >= 70 ? 'text-emerald-700' : 'text-amber-700'}>
                        {c.relevance_score}/100
                      </span>
                    </td>
                    <td className="py-3.5 px-4 space-y-1">
                      <div><GenericStatusBadge status={c.status} /></div>
                      <div className="text-[10px] text-slate-500">
                        {c.editorial_approved ? 'Editorial Approved' : 'Awaiting Editorial Approval'} · Mode: {c.publish_mode}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => setInspectCampaign(c)}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
                        title="Preview Placement"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-600" />
                      </button>
                      {!c.editorial_approved && (
                        <button
                          onClick={() => handleApprove(c.id)}
                          className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                          title="Approve Editorial Placement"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => navigate(`/backlinks/publishing?campaign_id=${c.id}`)}
                        className="p-1.5 rounded-lg bg-brand-600 text-white hover:bg-brand-700"
                        title="Send to Auto-Publishing"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id, c.name)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                        title="Delete Campaign"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Campaign Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-sm font-bold text-slate-900">Create Authorized Backlink Campaign</h3>
              <button onClick={() => setCreateOpen(false)}><X className="w-4 h-4 text-slate-500" /></button>
            </div>
            <form onSubmit={handleCreateCampaign} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Campaign Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="WordPress Security Best Practices Reference"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Verified WordPress Connection *</label>
                  <select
                    value={connectionId}
                    onChange={(e) => setConnectionId(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    {verifiedConns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.website_name || c.domain} ({c.authenticated_username} · {c.verified_role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Destination URL *</label>
                  <input
                    type="url"
                    required
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://1slabs.my.id/solutions/wpscout"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contextual Anchor Text *</label>
                  <input
                    type="text"
                    required
                    value={anchorText}
                    onChange={(e) => setAnchorText(e.target.value)}
                    placeholder="WordPress security posture monitoring"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Placement Type</label>
                  <select
                    value={placementType}
                    onChange={(e) => setPlacementType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="contextual">Contextual Backlink</option>
                    <option value="editorial">Editorial Backlink</option>
                    <option value="resource_page">Resource Page</option>
                    <option value="article_reference">Article Reference</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Link Rel Attribute</label>
                  <select
                    value={relAttr}
                    onChange={(e) => setRelAttr(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="dofollow">dofollow</option>
                    <option value="nofollow">nofollow</option>
                    <option value="sponsored">sponsored</option>
                    <option value="ugc">ugc</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Mode</label>
                  <select
                    value={publishMode}
                    onChange={(e) => setPublishMode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="draft">Draft</option>
                    <option value="pending">Pending Review</option>
                    <option value="future">Scheduled</option>
                    <option value="publish">Publish</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Keywords</label>
                  <input
                    type="text"
                    value={targetKeywords}
                    onChange={(e) => setTargetKeywords(e.target.value)}
                    placeholder="wordpress, security, seo"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              {publishMode === 'future' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Schedule Date/Time (UTC)</label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Article Title *</label>
                  <input
                    type="text"
                    required
                    value={articleTitle}
                    onChange={(e) => setArticleTitle(e.target.value)}
                    placeholder="Hardening Modern WordPress Installations in 2026"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">WP Category (optional)</label>
                  <input
                    type="text"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="Security"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Editorial Content * (use optional <code>{'{{backlink}}'}</code> token or let WPScout place naturally)
                </label>
                <textarea
                  rows={5}
                  required
                  value={articleContent}
                  onChange={(e) => setArticleContent(e.target.value)}
                  placeholder="Maintaining secure WordPress deployments requires continuous monitoring of core updates, plugin vulnerability disclosures, and defensive HTTP headers..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <label className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editorialApproved}
                  onChange={(e) => setEditorialApproved(e.target.checked)}
                  className="mt-0.5 rounded text-brand-600"
                />
                <span>
                  I confirm editorial consent &amp; authorization to schedule/publish this backlink placement on the selected WordPress website.
                </span>
              </label>

              {previewResult && (
                <div className="p-4 rounded-xl border border-brand-200 bg-brand-50/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      Relevance Score: {previewResult.relevance_score}/100 ({previewResult.word_count} words)
                    </span>
                    <GenericStatusBadge status={previewResult.valid ? 'Ready' : 'Issues Found'} />
                  </div>
                  <p className="text-slate-600">{previewResult.notes}</p>
                  <div
                    className="p-3 rounded-lg bg-white border border-slate-200 prose prose-xs max-w-none"
                    dangerouslySetInnerHTML={{ __html: previewResult.preview_html }}
                  />
                </div>
              )}

              <div className="flex flex-wrap justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleAnalyzePreview}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-brand-200 bg-brand-50 text-brand-700 font-semibold hover:bg-brand-100"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Analyze Relevance &amp; Preview</span>
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-50"
                  >
                    {submitting ? 'Saving Campaign...' : 'Save Backlink Campaign'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Campaign Preview Drawer */}
      {inspectCampaign && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{inspectCampaign.article_title}</h3>
                <p className="text-[11px] text-slate-500">
                  Target: {inspectCampaign.domain} · Relevance: {inspectCampaign.relevance_score}/100
                </p>
              </div>
              <button onClick={() => setInspectCampaign(null)}><X className="w-4 h-4" /></button>
            </div>
            <div
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 leading-relaxed text-slate-800"
              dangerouslySetInnerHTML={{ __html: inspectCampaign.preview_html || inspectCampaign.article_content }}
            />
            <div className="text-[11px] text-slate-500">{inspectCampaign.relevance_notes}</div>
          </div>
        </div>
      )}
    </div>
  );
};

