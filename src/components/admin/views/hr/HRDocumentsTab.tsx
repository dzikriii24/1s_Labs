import React, { useState, useEffect } from 'react';
import {
  FileText,
  FileSignature,
  Download,
  PenTool,
  Settings,
  CheckCircle2,
  RefreshCw,
  Eye,
  X,
  Save,
  ShieldCheck
} from 'lucide-react';
import { api, HRContract } from '../../../../services/api';
import { SignaturePad } from '../../../ui/SignaturePad';
import { downloadContractAsPdf } from '../../../../utils/pdfExporter';
import notify from '../../../../lib/notify';

export const HRDocumentsTab: React.FC = () => {
  const [subTab, setSubTab] = useState<'contracts' | 'templates'>('contracts');
  const [contracts, setContracts] = useState<HRContract[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [docTypeFilter, setDocTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Preview & PM Sign Modal
  const [selectedContract, setSelectedContract] = useState<HRContract | null>(null);
  const [pmSignatureData, setPmSignatureData] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState(false);

  // Template Editing State
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [clausesObj, setClausesObj] = useState<Record<string, string>>({});
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [cRes, tRes] = await Promise.all([
        api.hr.getContracts({
          doc_type: docTypeFilter === 'all' ? undefined : docTypeFilter,
          status: statusFilter === 'all' ? undefined : statusFilter
        }),
        api.hr.getDocumentTemplates()
      ]);
      if (cRes.success) setContracts(cRes.contracts || []);
      if (tRes.success) {
        setTemplates(tRes.templates || []);
        if (!editingTemplate && tRes.templates && tRes.templates.length > 0) {
          selectTemplateForEdit(tRes.templates[0]);
        }
      }
    } catch (err) {
      console.warn('Failed to load HR documents:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [docTypeFilter, statusFilter]);

  const selectTemplateForEdit = (tmpl: any) => {
    setEditingTemplate(tmpl);
    try {
      setClausesObj(JSON.parse(tmpl.clauses_json || '{}'));
    } catch {
      setClausesObj({});
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;
    setIsSavingTemplate(true);
    try {
      const res = await api.hr.updateDocumentTemplate(editingTemplate.template_code, {
        title: editingTemplate.title,
        version: editingTemplate.version,
        first_party_name: editingTemplate.first_party_name,
        first_party_title: editingTemplate.first_party_title,
        first_party_company: editingTemplate.first_party_company,
        first_party_address: editingTemplate.first_party_address,
        clauses_json: clausesObj,
        is_approved_by_owner: editingTemplate.is_approved_by_owner
      });
      if (res.success) {
        notify.success('Template dokumen legal berhasil diperbarui!');
        fetchData();
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal menyimpan template.');
    } finally {
      setIsSavingTemplate(false);
    }
  };

  const handlePmSign = async () => {
    if (!selectedContract || !pmSignatureData) {
      notify.error('Gambar tanda tangan Project Manager terlebih dahulu.');
      return;
    }
    setIsSigning(true);
    try {
      const res = await api.hr.pmSignContract(selectedContract.id, {
        signature_image_data: pmSignatureData,
        signer_name: 'Dzikri Rabbani',
        signer_title: 'Project Manager – 1sLabs'
      });
      if (res.success) {
        notify.success(res.message);
        setSelectedContract(null);
        setPmSignatureData(null);
        fetchData();
      }
    } catch (err: any) {
      notify.error(err.message || 'Gagal menandatangani dokumen.');
    } finally {
      setIsSigning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
            HR Documents Vault (NDA &amp; SPK) &amp; Legal Templates
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Pusat arsip dokumen Non-Disclosure Agreement (NDA) dan Surat Perjanjian Kerja (SPK), tanda tangan Project Manager, serta pengaturan klausul template.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-zinc-100 p-1.5 rounded-2xl text-xs font-semibold">
          <button
            onClick={() => setSubTab('contracts')}
            className={`px-3.5 py-2 rounded-xl transition cursor-pointer inline-flex items-center gap-1.5 ${
              subTab === 'contracts' ? 'bg-zinc-900 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <FileSignature className="w-3.5 h-3.5" />
            Dokumen Kontrak ({contracts.length})
          </button>
          <button
            onClick={() => setSubTab('templates')}
            className={`px-3.5 py-2 rounded-xl transition cursor-pointer inline-flex items-center gap-1.5 ${
              subTab === 'templates' ? 'bg-zinc-900 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Template Klausul NDA &amp; SPK
          </button>
        </div>
      </div>

      {subTab === 'contracts' ? (
        <div className="space-y-4">
          {/* Filters */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <select
                value={docTypeFilter}
                onChange={e => setDocTypeFilter(e.target.value)}
                className="p-2 text-xs rounded-xl border border-zinc-200 bg-white font-semibold"
              >
                <option value="all">Semua Jenis Dokumen (NDA &amp; SPK)</option>
                <option value="NDA">NDA (Non-Disclosure Agreement)</option>
                <option value="SPK">SPK (Surat Perjanjian Kerja)</option>
              </select>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="p-2 text-xs rounded-xl border border-zinc-200 bg-white font-semibold"
              >
                <option value="all">Semua Status Tanda Tangan</option>
                <option value="pending_candidate_signature">Pending Candidate Signature</option>
                <option value="pending_pm_signature">Pending Project Manager Signature</option>
                <option value="fully_signed">Fully Signed (Kandidat &amp; PM)</option>
              </select>
            </div>

            <button
              onClick={fetchData}
              className="p-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Contracts Table */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-600">
                <thead className="bg-zinc-50/80 text-[11px] font-bold text-zinc-500 uppercase tracking-wider border-b border-zinc-100">
                  <tr>
                    <th className="px-5 py-3.5">Nomor Dokumen &amp; Jenis</th>
                    <th className="px-4 py-3.5">Kandidat / Pekerja</th>
                    <th className="px-4 py-3.5">Versi</th>
                    <th className="px-4 py-3.5">Tanda Tangan Kandidat</th>
                    <th className="px-4 py-3.5">Tanda Tangan PM (Dzikri Rabbani)</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-zinc-400">
                        Memuat arsip dokumen...
                      </td>
                    </tr>
                  ) : contracts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-zinc-400">
                        Belum ada dokumen NDA atau SPK yang diterbitkan. Dokumen otomatis dibuat saat link onboarding kandidat digenerate.
                      </td>
                    </tr>
                  ) : (
                    contracts.map(c => (
                      <tr key={c.id} className="hover:bg-zinc-50/70">
                        <td className="px-5 py-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-900 text-white mr-2">
                            {c.doc_type}
                          </span>
                          <span className="font-mono font-bold text-zinc-900">{c.document_number}</span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="font-bold text-zinc-900">{c.candidate_name}</div>
                          <div className="text-[11px] text-zinc-400">{c.position_name} &bull; {c.candidate_email}</div>
                        </td>
                        <td className="px-4 py-4 font-mono font-bold">v{c.version}.0</td>
                        <td className="px-4 py-4">
                          {c.candidate_signed_at ? (
                            <span className="text-emerald-700 font-semibold">
                              ✓ {new Date(c.candidate_signed_at).toLocaleString('id-ID')}
                            </span>
                          ) : (
                            <span className="text-amber-600">Menunggu Kandidat</span>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          {c.pm_signed_at ? (
                            <span className="text-emerald-700 font-semibold">
                              ✓ {new Date(c.pm_signed_at).toLocaleString('id-ID')}
                            </span>
                          ) : (
                            <span className="text-amber-600 font-bold">Menunggu TTD PM</span>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              c.status === 'fully_signed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {c.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setSelectedContract(c);
                                setPmSignatureData(null);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <PenTool className="w-3 h-3" />
                              {c.pm_signed_at ? 'Preview' : 'TTD PM'}
                            </button>
                            <button
                              onClick={() => downloadContractAsPdf(c.rendered_html, c.document_number, c.doc_type)}
                              className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Download className="w-3 h-3" />
                              PDF
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Template Configuration Editor */
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <div className="flex items-center gap-2">
              {templates.map(t => (
                <button
                  key={t.template_code}
                  onClick={() => selectTemplateForEdit(t)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    editingTemplate?.template_code === t.template_code
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  Template {t.doc_type} (v{t.version})
                </button>
              ))}
            </div>
            <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full font-semibold">
              ✓ Configurable Legal Template – 1sLabs
            </span>
          </div>

          {editingTemplate && (
            <form onSubmit={handleSaveTemplate} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Nama Pihak Pertama (1sLabs)</label>
                  <input
                    type="text"
                    value={editingTemplate.first_party_name}
                    onChange={e => setEditingTemplate({ ...editingTemplate, first_party_name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-zinc-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Jabatan Pihak Pertama</label>
                  <input
                    type="text"
                    value={editingTemplate.first_party_title}
                    onChange={e => setEditingTemplate({ ...editingTemplate, first_party_title: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-zinc-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Nama Perusahaan</label>
                  <input
                    type="text"
                    value={editingTemplate.first_party_company}
                    onChange={e => setEditingTemplate({ ...editingTemplate, first_party_company: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-zinc-200"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-zinc-900 uppercase tracking-wider">
                  Konfigurasi Pasal &amp; Klausul ({editingTemplate.doc_type})
                </h4>
                {Object.entries(clausesObj).map(([key, val]) => (
                  <div key={key}>
                    <label className="block font-semibold text-zinc-700 mb-1 capitalize">
                      {key.replace(/_/g, ' ')}
                    </label>
                    <textarea
                      rows={3}
                      value={val}
                      onChange={e => setClausesObj({ ...clausesObj, [key]: e.target.value })}
                      className="w-full p-3 rounded-xl border border-zinc-200 bg-white leading-relaxed"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-3 border-t border-zinc-100">
                <button
                  type="submit"
                  disabled={isSavingTemplate}
                  className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {isSavingTemplate ? 'Menyimpan...' : 'Simpan Konfigurasi Template'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Preview & PM Sign Modal */}
      {selectedContract && (
        <div className="fixed inset-0 z-60 bg-zinc-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-zinc-200 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
              <div>
                <h3 className="text-sm font-bold text-zinc-900">
                  Dokumen {selectedContract.doc_type} – {selectedContract.candidate_name}
                </h3>
                <p className="text-xs font-mono text-zinc-500">{selectedContract.document_number}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => downloadContractAsPdf(selectedContract.rendered_html, selectedContract.document_number, selectedContract.doc_type)}
                  className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </button>
                <button onClick={() => setSelectedContract(null)} className="p-1.5 text-zinc-400 hover:text-zinc-700">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-zinc-100 space-y-6">
              <div
                className="bg-white rounded-2xl shadow-sm overflow-hidden"
                dangerouslySetInnerHTML={{ __html: selectedContract.rendered_html }}
              />

              <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">
                    Tanda Tangan Digital Project Manager (Dzikri Rabbani – Project Manager – 1s Labs)
                  </h4>
                </div>
                <SignaturePad key={`pm-sig-doc-${selectedContract.id}`} onChange={setPmSignatureData} />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedContract(null)}
                    className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={handlePmSign}
                    disabled={!pmSignatureData || isSigning}
                    className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-xs font-bold cursor-pointer"
                  >
                    {isSigning ? 'Menyimpan...' : 'Setujui & Tandatangani sebagai Project Manager'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

