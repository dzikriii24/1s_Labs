import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Edit3,
  FileText,
  Key,
  Lock,
  MessageSquare,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useBlastFlow } from '../../store/BlastFlowContext';
import { CLIENT_PERFORMANCE_CHART_DATA } from '../../data/mockData';
import {
  ChartCard,
  ConfirmationDialog,
  EmptyState,
  Modal,
  PageHeader,
  StatCard,
  StatusBadge,
} from '../../components/ui/ReusableComponents';
import { MessageTemplate } from '../../types';

// ============================================================================
// 6. CLIENT MESSAGE TEMPLATES PAGE
// ============================================================================
export const ClientTemplatesPage: React.FC = () => {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useBlastFlow();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [previewTpl, setPreviewTpl] = useState<MessageTemplate>(templates[0]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTpl, setEditingTpl] = useState<MessageTemplate | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] =
    useState<MessageTemplate['category']>('Marketing');
  const [formHeader, setFormHeader] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formFooter, setFormFooter] = useState('Balas STOP untuk berhenti berlangganan.');
  const [formCta, setFormCta] = useState('Kunjungi Website');

  const filtered = templates.filter((t) => {
    const matchesSearch =
      !search.trim() ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.content.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'ALL' || t.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const openCreateModal = () => {
    setEditingTpl(null);
    setFormName('');
    setFormCategory('Marketing');
    setFormHeader('Nusantara Official Offer');
    setFormContent(
      'Halo {{name}}, dapatkan penawaran spesial untuk {{company}} menggunakan kode voucher *{{promo_code}}* sebelum {{date}}.'
    );
    setFormFooter('Balas STOP untuk berhenti berlangganan.');
    setFormCta('Klaim Sekarang');
    setModalOpen(true);
  };

  const openEditModal = (tpl: MessageTemplate) => {
    setEditingTpl(tpl);
    setFormName(tpl.name);
    setFormCategory(tpl.category);
    setFormHeader(tpl.headerText || '');
    setFormContent(tpl.content);
    setFormFooter(tpl.footerText || '');
    setFormCta(tpl.ctaText || '');
    setModalOpen(true);
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formContent.trim()) return;

    const matches = Array.from(formContent.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)).map(
      (m) => m[1]
    );
    const uniqueVars = Array.from(new Set(matches));

    if (editingTpl) {
      const updated: MessageTemplate = {
        ...editingTpl,
        name: formName.trim(),
        category: formCategory,
        headerText: formHeader.trim(),
        content: formContent.trim(),
        footerText: formFooter.trim(),
        ctaText: formCta.trim(),
        variables: uniqueVars,
      };
      updateTemplate(updated);
      setPreviewTpl(updated);
    } else {
      addTemplate({
        name: formName.trim(),
        category: formCategory,
        headerText: formHeader.trim(),
        content: formContent.trim(),
        footerText: formFooter.trim(),
        ctaText: formCta.trim(),
        variables: uniqueVars,
        approvalStatus: 'Approved',
      });
    }
    setModalOpen(false);
  };

  const renderPreviewText = (content: string) =>
    content
      .replace(/\{\{name\}\}/g, 'Clarissa Tanoe')
      .replace(/\{\{company\}\}/g, 'LuxeStyle Group')
      .replace(/\{\{promo_code\}\}/g, 'VIP40NUSA')
      .replace(/\{\{city\}\}/g, 'Jakarta Pusat')
      .replace(/\{\{date\}\}/g, '30 Nov 2026');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Message Templates Library"
        description="Create and manage reusable WhatsApp message templates with dynamic personalization variables and interactive CTA buttons."
        badge={`${templates.length} Templates`}
        actions={
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Create Template
          </button>
        }
      />

      {/* Category & Search Bar */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              'ALL',
              'Marketing',
              'Seasonal Promo',
              'Utility',
              'Customer Retention',
              'Authentication',
            ] as const
          ).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#F8FAFC] text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search template name or content..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E2E8F0] text-xs"
          />
        </div>
      </div>

      {/* Main Split View: Template Cards List + Live Mobile Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.length === 0 ? (
            <div className="md:col-span-2">
              <EmptyState
                title="No templates found"
                description="Create a new template or clear your category search filter."
                actionLabel="Reset Filter"
                onAction={() => {
                  setSearch('');
                  setCategoryFilter('ALL');
                }}
              />
            </div>
          ) : (
            filtered.map((tpl) => {
              const isSelected = previewTpl?.id === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => setPreviewTpl(tpl)}
                  className={`bg-white rounded-2xl border p-5 cursor-pointer transition-all flex flex-col justify-between space-y-4 ${
                    isSelected
                      ? 'border-[#2563EB] ring-2 ring-[#2563EB]/10 shadow-card'
                      : 'border-[#E2E8F0] hover:border-slate-300 shadow-subtle'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#EFF6FF] text-[#2563EB]">
                        {tpl.category}
                      </span>
                      <StatusBadge status={tpl.approvalStatus} />
                    </div>
                    <h3 className="text-sm font-bold text-[#0F172A] mt-2.5">
                      {tpl.name}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1.5 line-clamp-3 leading-relaxed">
                      {tpl.content}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="flex flex-wrap gap-1">
                      {tpl.variables.map((v) => (
                        <span
                          key={v}
                          className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 text-[#0F172A]"
                        >
                          {`{{${v}}}`}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[11px] text-[#64748B]">
                        Used {tpl.usageCount.toLocaleString()}x
                      </span>
                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => openEditModal(tpl)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-blue-50"
                          title="Edit template"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(tpl.id)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
                          title="Delete template"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Live WhatsApp Device Preview */}
        {previewTpl && (
          <div className="lg:col-span-4 bg-[#0F172A] rounded-2xl p-5 text-white sticky top-24">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                  Interactive Handset Preview
                </span>
                <h4 className="text-sm font-bold">{previewTpl.name}</h4>
              </div>
              <StatusBadge status={previewTpl.approvalStatus} />
            </div>

            <div className="bg-white text-[#0F172A] rounded-2xl rounded-tl-sm p-4 space-y-2.5 shadow-lg">
              {previewTpl.headerText && (
                <p className="text-xs font-extrabold text-[#0F172A] pb-1.5 border-b border-slate-100">
                  {previewTpl.headerText}
                </p>
              )}
              <p className="text-xs leading-relaxed whitespace-pre-line">
                {renderPreviewText(previewTpl.content)}
              </p>
              {previewTpl.footerText && (
                <p className="text-[11px] text-[#64748B] pt-1">
                  {previewTpl.footerText}
                </p>
              )}
              {previewTpl.ctaText && (
                <div className="pt-2 border-t border-slate-100 text-center">
                  <span className="text-xs font-bold text-[#2563EB]">
                    ↗ {previewTpl.ctaText}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>Variables: {previewTpl.variables.length}</span>
              <Link
                to="/client/campaigns/new"
                className="text-blue-400 font-semibold hover:underline"
              >
                Use in Campaign Wizard →
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Template Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTpl ? 'Edit Message Template' : 'Create Message Template'}
        subtitle="Use double curly braces like {{name}} or {{promo_code}} for dynamic variables."
      >
        <form onSubmit={handleSaveTemplate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Template Name *
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Q4 Flash Sale Reminder"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Category
              </label>
              <select
                value={formCategory}
                onChange={(e) =>
                  setFormCategory(e.target.value as MessageTemplate['category'])
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm bg-white"
              >
                <option value="Marketing">Marketing</option>
                <option value="Seasonal Promo">Seasonal Promo</option>
                <option value="Utility">Utility</option>
                <option value="Customer Retention">Customer Retention</option>
                <option value="Authentication">Authentication</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Header Title (Optional)
            </label>
            <input
              type="text"
              value={formHeader}
              onChange={(e) => setFormHeader(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[#0F172A]">
                Message Body *
              </label>
              <div className="flex gap-1">
                {['name', 'company', 'promo_code', 'date'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setFormContent((p) => `${p} {{${v}}}`)}
                    className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] text-[10px] font-mono font-semibold"
                  >
                    +{`{{${v}}}`}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={4}
              required
              value={formContent}
              onChange={(e) => setFormContent(e.target.value)}
              className="w-full p-3.5 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Footer Note
              </label>
              <input
                type="text"
                value={formFooter}
                onChange={(e) => setFormFooter(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Action Button Label (CTA)
              </label>
              <input
                type="text"
                value={formCta}
                onChange={(e) => setFormCta(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#E2E8F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              {editingTpl ? 'Update Template' : 'Save Template'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) deleteTemplate(deleteTargetId);
        }}
        title="Delete Message Template?"
        description="This template will be removed from your library."
        confirmLabel="Delete Template"
        variant="danger"
      />
    </div>
  );
};

// ============================================================================
// 7. CLIENT CREDIT MANAGEMENT PAGE
// ============================================================================
export const ClientCreditsPage: React.FC = () => {
  const { clientCredits, transactions, settings } = useBlastFlow();
  const [calcRecipients, setCalcRecipients] = useState(10000);

  const clientTransactions = transactions.filter((t) => t.userRole === 'client');
  const totalUsedCredits = clientTransactions
    .filter((t) => t.type === 'Campaign Usage')
    .reduce((acc, t) => acc + Math.abs(t.credits), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Credit Management & Usage Ledger"
        description="Monitor your available messaging credits, per-message cost rates, estimated campaign costs, and itemized credit history."
        badge={`${clientCredits.toLocaleString()} Credits Available`}
        actions={
          <Link
            to="/client/topup"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm"
          >
            <Wallet className="w-4 h-4" />
            Top-Up Credits
          </Link>
        }
      />

      {/* Top Credit KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Current Credit Balance"
          value={clientCredits.toLocaleString()}
          subValue={`Worth Rp ${(clientCredits * settings.creditPriceIDR).toLocaleString('id-ID')}`}
          icon={CreditCard}
          accent="blue"
        />
        <StatCard
          label="Total Credits Consumed"
          value={totalUsedCredits.toLocaleString()}
          subValue="Across completed campaigns"
          icon={Send}
          accent="navy"
        />
        <StatCard
          label="Cost Per Message"
          value={`${settings.costPerMessageCredits} Credit`}
          subValue={`Rp ${settings.creditPriceIDR} / delivered message`}
          icon={MessageSquare}
          accent="green"
        />
        <StatCard
          label="Estimated Reach Capacity"
          value={`${clientCredits.toLocaleString()} Msgs`}
          subValue="Immediate broadcast capacity"
          icon={Sparkles}
          accent="amber"
        />
      </div>

      {/* Interactive Campaign Cost Estimator */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Interactive Campaign Cost Calculator
            </span>
            <h3 className="text-base font-bold text-[#0F172A]">
              Estimate Campaign Credit & Rupiah Cost
            </h3>
            <p className="text-xs text-[#64748B]">
              Drag the slider to calculate exact credit requirements for your next broadcast.
            </p>
            <div className="pt-2">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span>Target Audience Size:</span>
                <span className="text-[#2563EB] font-bold">
                  {calcRecipients.toLocaleString()} Recipients
                </span>
              </div>
              <input
                type="range"
                min={1000}
                max={100000}
                step={1000}
                value={calcRecipients}
                onChange={(e) => setCalcRecipients(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#64748B]">Required Credits</p>
              <p className="text-2xl font-extrabold text-[#0F172A]">
                {calcRecipients.toLocaleString()} Credits
              </p>
              <p className="text-xs font-semibold text-[#2563EB] mt-1">
                ≈ Rp {(calcRecipients * settings.creditPriceIDR).toLocaleString('id-ID')}
              </p>
            </div>
            <Link
              to="/client/topup"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              Buy Pack
            </Link>
          </div>
        </div>
      </div>

      {/* Credit History Ledger */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
        <h3 className="text-base font-bold text-[#0F172A] mb-4">
          Credit Mutation & Usage History
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3">Credits</th>
                <th className="py-3 px-3">Equivalent (IDR)</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {clientTransactions.map((trx) => (
                <tr key={trx.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono font-semibold text-[#0F172A]">
                    {trx.reference}
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={trx.type} />
                  </td>
                  <td className="py-3.5 px-3 text-[#64748B]">{trx.description}</td>
                  <td
                    className={`py-3.5 px-3 font-bold ${
                      trx.credits >= 0 ? 'text-[#16A34A]' : 'text-[#0F172A]'
                    }`}
                  >
                    {trx.credits >= 0
                      ? `+${trx.credits.toLocaleString()}`
                      : trx.credits.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3 font-medium text-[#0F172A]">
                    Rp {trx.amountIDR.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-3 text-[#64748B]">{trx.createdAt}</td>
                  <td className="py-3.5 px-4 text-right">
                    <StatusBadge status={trx.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 8. CLIENT TOP-UP PAGE
// ============================================================================
const TOPUP_PACKAGES = [
  { credits: 10000, priceIDR: 1500000, label: 'Starter Pack', bonus: 'Standard Rate' },
  { credits: 25000, priceIDR: 3650000, label: 'Growth Pack', bonus: 'Save Rp 100K' },
  { credits: 50000, priceIDR: 7200000, label: 'Business Bundle', bonus: 'Most Popular' },
  { credits: 100000, priceIDR: 13800000, label: 'Enterprise Volume', bonus: 'Best Value' },
];

const PAYMENT_METHODS = [
  'BCA Virtual Account (Instant)',
  'Mandiri Corporate Virtual Account',
  'BNI Virtual Account',
  'QRIS Enterprise / GoPay / OVO',
  'Corporate Visa / Mastercard',
];

export const ClientTopUpPage: React.FC = () => {
  const { clientCredits, transactions, simulateClientTopUp } = useBlastFlow();

  const [selectedPkg, setSelectedPkg] = useState(TOPUP_PACKAGES[2]);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [isProcessing, setIsProcessing] = useState(false);

  const topUpHistory = transactions.filter(
    (t) => t.userRole === 'client' && (t.type === 'Top-Up' || t.type === 'Bonus Credit')
  );

  const handleSimulatedPayment = () => {
    setIsProcessing(true);
    window.setTimeout(() => {
      simulateClientTopUp(selectedPkg.credits, selectedPkg.priceIDR, paymentMethod);
      setIsProcessing(false);
    }, 700);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Top-Up Messaging Credits"
        description="Purchase messaging credit bundles via simulated instant payment channels. All billing flows are prototype simulations."
        badge={`Balance: ${clientCredits.toLocaleString()} Credits`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Package & Payment Selector */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle space-y-4">
            <h3 className="text-base font-bold text-[#0F172A]">
              1. Select Credit Bundle Amount
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TOPUP_PACKAGES.map((pkg) => {
                const isSelected = selectedPkg.credits === pkg.credits;
                return (
                  <button
                    key={pkg.credits}
                    type="button"
                    onClick={() => setSelectedPkg(pkg)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#EFF6FF] border-[#2563EB] shadow-card'
                        : 'bg-white border-[#E2E8F0] hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F172A]">
                        {pkg.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white text-[#2563EB] border border-[#BFDBFE]">
                        {pkg.bonus}
                      </span>
                    </div>
                    <p className="text-2xl font-extrabold text-[#0F172A] mt-2">
                      {pkg.credits.toLocaleString()} Credits
                    </p>
                    <p className="text-xs font-semibold text-[#2563EB] mt-1">
                      Rp {pkg.priceIDR.toLocaleString('id-ID')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle space-y-4">
            <h3 className="text-base font-bold text-[#0F172A]">
              2. Select Simulated Payment Method
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((pm) => (
                <button
                  key={pm}
                  type="button"
                  onClick={() => setPaymentMethod(pm)}
                  className={`p-3.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between ${
                    paymentMethod === pm
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                      : 'bg-white border-[#E2E8F0] text-[#0F172A]'
                  }`}
                >
                  <span>{pm}</span>
                  {paymentMethod === pm && <CheckCircle2 className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Order Summary Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-card space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Simulated Checkout
            </span>
            <h3 className="text-lg font-bold text-[#0F172A] mt-1">Order Summary</h3>
          </div>

          <div className="space-y-2.5 text-xs border-y border-[#E2E8F0] py-4">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Selected Package:</span>
              <span className="font-bold text-[#0F172A]">{selectedPkg.label}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Credits Added:</span>
              <span className="font-bold text-[#2563EB]">
                +{selectedPkg.credits.toLocaleString()} Credits
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Payment Channel:</span>
              <span className="font-semibold text-[#0F172A]">{paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Platform Admin Fee:</span>
              <span className="font-semibold text-[#16A34A]">Rp 0 (Waived)</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-xs font-bold text-[#0F172A]">Total Payment:</span>
            <span className="text-xl font-extrabold text-[#2563EB]">
              Rp {selectedPkg.priceIDR.toLocaleString('id-ID')}
            </span>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={handleSimulatedPayment}
            className="w-full py-3 px-4 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:opacity-60 shadow-sm transition-all"
          >
            {isProcessing
              ? 'Simulating Payment Verification...'
              : 'Pay & Credit Account Instantly (Simulated)'}
          </button>

          <p className="text-[11px] text-[#64748B] text-center">
            Prototype simulation: Clicking above immediately credits your demo balance and logs an invoice.
          </p>
        </div>
      </div>

      {/* Top-Up Transaction History */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
        <h3 className="text-base font-bold text-[#0F172A] mb-4">
          Top-Up & Invoice History
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                <th className="py-3 px-4">Invoice Ref</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3">Credits Added</th>
                <th className="py-3 px-3">Amount Paid</th>
                <th className="py-3 px-3">Payment Method</th>
                <th className="py-3 px-3">Timestamp</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {topUpHistory.map((trx) => (
                <tr key={trx.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono font-semibold text-[#0F172A]">
                    {trx.reference}
                  </td>
                  <td className="py-3.5 px-3 text-[#0F172A]">{trx.description}</td>
                  <td className="py-3.5 px-3 font-bold text-[#16A34A]">
                    +{trx.credits.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-[#0F172A]">
                    Rp {trx.amountIDR.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-3 text-[#64748B]">{trx.paymentMethod}</td>
                  <td className="py-3.5 px-3 text-[#64748B]">{trx.createdAt}</td>
                  <td className="py-3.5 px-4 text-right">
                    <StatusBadge status={trx.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 9. CLIENT ANALYTICS PAGE
// ============================================================================
export const ClientAnalyticsPage: React.FC = () => {
  const { campaigns, addToast } = useBlastFlow();
  const [dateRange, setDateRange] = useState<'7d' | '10d' | '30d'>('10d');

  const chartSlice = useMemo(() => {
    if (dateRange === '7d') return CLIENT_PERFORMANCE_CHART_DATA.slice(-7);
    return CLIENT_PERFORMANCE_CHART_DATA;
  }, [dateRange]);

  const totalMessages = campaigns.reduce((acc, c) => acc + c.sentCount, 0);
  const totalDelivered = campaigns.reduce((acc, c) => acc + c.deliveredCount, 0);
  const totalFailed = campaigns.reduce((acc, c) => acc + c.failedCount, 0);
  const deliveryRate =
    totalMessages > 0 ? ((totalDelivered / totalMessages) * 100).toFixed(2) : '98.80';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campaign & Engagement Analytics"
        description="Deep-dive into delivery ratios, read receipts, audience engagement responses, and credit utilization across time ranges."
        actions={
          <>
            <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1">
              {(
                [
                  { id: '7d', label: 'Last 7 Days' },
                  { id: '10d', label: 'Last 10 Days' },
                  { id: '30d', label: 'Q4 Full View' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  onClick={() => setDateRange(r.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    dateRange === r.id
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <button
              onClick={() =>
                addToast(
                  'Analytics Report Exported',
                  'Downloaded Q4 WhatsApp Delivery & Read Telemetry CSV.',
                  'success'
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB]" />
              Export Report
            </button>
          </>
        }
      />

      {/* 5 Required Analytics KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Total Campaigns"
          value={campaigns.length}
          subValue="All broadcast types"
          icon={Send}
          accent="navy"
        />
        <StatCard
          label="Total Messages"
          value={totalMessages.toLocaleString()}
          subValue="Dispatched messages"
          icon={MessageSquare}
          accent="blue"
        />
        <StatCard
          label="Successful Delivery"
          value={totalDelivered.toLocaleString()}
          subValue="Confirmed handset receipt"
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          label="Failed Messages"
          value={totalFailed.toLocaleString()}
          subValue="Invalid / timeout numbers"
          icon={BarChart3}
          accent="red"
        />
        <StatCard
          label="Delivery Rate"
          value={`${deliveryRate}%`}
          subValue="Industry benchmark: 95%"
          icon={Sparkles}
          accent="green"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Campaign Performance Over Time"
            subtitle="Comparison of Sent vs. Delivered vs. Read messages"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartSlice}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="sent"
                    name="Sent"
                    stroke="#0F172A"
                    fill="#E2E8F0"
                  />
                  <Area
                    type="monotone"
                    dataKey="delivered"
                    name="Delivered"
                    stroke="#2563EB"
                    fill="#DBEAFE"
                  />
                  <Area
                    type="monotone"
                    dataKey="read"
                    name="Read"
                    stroke="#16A34A"
                    fill="#DCFCE7"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-5">
          <ChartCard
            title="Contact Engagement & Replies"
            subtitle="Inbound customer replies and CTA clicks per day"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSlice}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar
                    dataKey="replied"
                    name="Customer Replies"
                    fill="#16A34A"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 10. CLIENT SETTINGS PAGE
// ============================================================================
export const ClientSettingsPage: React.FC = () => {
  const { settings, updateSettings, addToast } = useBlastFlow();
  const [activeTab, setActiveTab] = useState<
    'profile' | 'company' | 'notifications' | 'security' | 'api'
  >('profile');

  const [profile, setProfile] = useState(settings.clientProfile);
  const [emailNotif, setEmailNotif] = useState(settings.emailNotifications);
  const [waAlerts, setWaAlerts] = useState(settings.whatsappAlerts);
  const [dailyDigest, setDailyDigest] = useState(settings.dailyDigestReport);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      clientProfile: profile,
      emailNotifications: emailNotif,
      whatsappAlerts: waAlerts,
      dailyDigestReport: dailyDigest,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspace & Account Settings"
        description="Configure your personal profile, company details, alert preferences, security controls, and webhook API endpoints."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Settings Sidebar Tabs */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E2E8F0] p-2.5 space-y-1">
          {[
            { id: 'profile', label: 'Personal Profile', icon: Settings },
            { id: 'company', label: 'Company Information', icon: Building2 },
            { id: 'notifications', label: 'Notification Settings', icon: MessageSquare },
            { id: 'security', label: 'Security & Access', icon: Lock },
            { id: 'api', label: 'API Configuration', icon: Key },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Settings Form Area */}
        <div className="lg:col-span-9 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle">
          <form onSubmit={handleSave} className="space-y-5">
            {activeTab === 'profile' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Personal Profile Settings
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profile.fullName}
                      onChange={(e) =>
                        setProfile({ ...profile, fullName: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile({ ...profile, email: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile({ ...profile, phone: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'company' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Company & Business Profile
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      Registered Company Name
                    </label>
                    <input
                      type="text"
                      value={profile.companyName}
                      onChange={(e) =>
                        setProfile({ ...profile, companyName: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      Industry Vertical
                    </label>
                    <input
                      type="text"
                      value={profile.industry}
                      onChange={(e) =>
                        setProfile({ ...profile, industry: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      Business Address
                    </label>
                    <input
                      type="text"
                      value={profile.address}
                      onChange={(e) =>
                        setProfile({ ...profile, address: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Notification & Alert Preferences
                </h3>
                <div className="space-y-3 text-xs">
                  <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer">
                    <div>
                      <p className="font-bold text-[#0F172A]">
                        Email Campaign Completion Reports
                      </p>
                      <p className="text-[#64748B]">
                        Receive automated delivery & read summary after every broadcast
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={emailNotif}
                      onChange={(e) => setEmailNotif(e.target.checked)}
                      className="w-4 h-4 accent-[#2563EB]"
                    />
                  </label>
                  <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer">
                    <div>
                      <p className="font-bold text-[#0F172A]">
                        WhatsApp Node Disconnection Alerts
                      </p>
                      <p className="text-[#64748B]">
                        Instant alert if a connected WhatsApp account requires reconnection
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={waAlerts}
                      onChange={(e) => setWaAlerts(e.target.checked)}
                      className="w-4 h-4 accent-[#2563EB]"
                    />
                  </label>
                  <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer">
                    <div>
                      <p className="font-bold text-[#0F172A]">
                        Low Credit Balance Warning
                      </p>
                      <p className="text-[#64748B]">
                        Notify finance team when credits fall below 5,000
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={dailyDigest}
                      onChange={(e) => setDailyDigest(e.target.checked)}
                      className="w-4 h-4 accent-[#2563EB]"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Security & Session Controls
                </h3>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">
                      Two-Factor Authentication (2FA)
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Protect campaign approvals and credit top-ups with OTP verification.
                    </p>
                  </div>
                  <StatusBadge status="Active" />
                </div>
              </div>
            )}

            {activeTab === 'api' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#0F172A]">
                  REST API & Webhook Configuration (Placeholder)
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Workspace Secret API Key
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={profile.apiKeyMasked}
                      className="flex-1 px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-xs font-mono bg-[#F8FAFC]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        addToast(
                          'API Key Copied',
                          'Simulated workspace API key copied to clipboard.',
                          'info'
                        )
                      }
                      className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold hover:bg-slate-50 inline-flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Inbound Delivery & Reply Webhook Endpoint
                  </label>
                  <input
                    type="url"
                    value={profile.webhookEndpoint}
                    onChange={(e) =>
                      setProfile({ ...profile, webhookEndpoint: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-xs font-mono"
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#E2E8F0] flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
              >
                Save Configuration
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

