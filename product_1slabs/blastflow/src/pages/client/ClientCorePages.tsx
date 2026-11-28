import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Database,
  Download,
  Edit3,
  Eye,
  FileText,
  Filter,
  Layers,
  MessageSquare,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Users,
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
import { WhatsAppConnectModal } from '../../components/ui/WhatsAppConnectModal';
import { CampaignRecord, ContactRecord } from '../../types';

// ============================================================================
// 1. CLIENT OVERVIEW PAGE
// ============================================================================
export const ClientOverviewPage: React.FC = () => {
  const {
    contacts,
    campaigns,
    clientCredits,
    whatsappAccounts,
    simulateCampaignExecution,
  } = useBlastFlow();

  const clientAccounts = whatsappAccounts.filter((w) => w.ownerRole === 'client');
  const activeAccounts = clientAccounts.filter((w) => w.status === 'Connected');

  const totalSent = campaigns.reduce((acc, c) => acc + c.sentCount, 0);
  const totalDelivered = campaigns.reduce((acc, c) => acc + c.deliveredCount, 0);
  const deliveryRate = totalSent > 0 ? ((totalDelivered / totalSent) * 100).toFixed(1) : '98.8';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Campaign Workspace"
        description="Monitor WhatsApp campaign performance, contact engagement, connected WABA nodes, and credit balance in real time."
        badge="PT Nusantara Retailindo"
        actions={
          <>
            <Link
              to="/client/contacts"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-slate-50"
            >
              <Users className="w-4 h-4 text-[#2563EB]" />
              Manage Contacts
            </Link>
            <Link
              to="/client/campaigns/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Create Campaign
            </Link>
          </>
        }
      />

      {/* 6 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Total Contacts"
          value={contacts.length.toLocaleString()}
          subValue="6 active segments"
          trend={{ value: '+14.2%', positive: true }}
          icon={Users}
          accent="blue"
        />
        <StatCard
          label="Total Campaigns"
          value={campaigns.length}
          subValue="4 completed, 1 running"
          trend={{ value: '+3 this week', positive: true }}
          icon={Send}
          accent="navy"
        />
        <StatCard
          label="Messages Sent"
          value={totalSent.toLocaleString()}
          subValue="Cumulative outbound"
          trend={{ value: '+19.5%', positive: true }}
          icon={MessageSquare}
          accent="blue"
        />
        <StatCard
          label="Successful Deliveries"
          value={`${deliveryRate}%`}
          subValue={`${totalDelivered.toLocaleString()} delivered`}
          trend={{ value: 'SLA Optimal', positive: true }}
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          label="Available Credits"
          value={clientCredits.toLocaleString()}
          subValue="1 Credit / msg"
          trend={{ value: 'Top-Up Ready', positive: true }}
          icon={CreditCard}
          accent="amber"
        />
        <StatCard
          label="Active WA Accounts"
          value={`${activeAccounts.length} / ${clientAccounts.length}`}
          subValue="Tier 3 WABA Ready"
          trend={{ value: '98% Health', positive: true }}
          icon={Smartphone}
          accent="green"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <ChartCard
            title="Campaign Performance & Delivery Telemetry"
            subtitle="Daily outbound messages sent, delivered, and read across connected WhatsApp Business accounts"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={CLIENT_PERFORMANCE_CHART_DATA}>
                  <defs>
                    <linearGradient id="colorDelivered" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRead" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16A34A" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      borderColor: '#E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="delivered"
                    name="Delivered"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorDelivered)"
                  />
                  <Area
                    type="monotone"
                    dataKey="read"
                    name="Read Receipts"
                    stroke="#16A34A"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRead)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-4">
          <ChartCard
            title="Daily Credit Usage"
            subtitle="Messaging credits consumed per day"
            rightContent={
              <Link
                to="/client/topup"
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                + Top-Up
              </Link>
            }
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CLIENT_PERFORMANCE_CHART_DATA.slice(-7)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      borderColor: '#E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="credits"
                    name="Credits Used"
                    fill="#2563EB"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Bottom Row: Recent Campaigns + WhatsApp Connection Overview & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Campaigns */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">Recent Campaigns</h3>
              <p className="text-xs text-[#64748B]">
                Live status and delivery progress for recent outbound broadcasts
              </p>
            </div>
            <Link
              to="/client/campaigns"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              View All Campaigns →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                  <th className="py-3 pr-4">Campaign</th>
                  <th className="py-3 px-3">Segment</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Progress</th>
                  <th className="py-3 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {campaigns.slice(0, 5).map((cmp) => (
                  <tr key={cmp.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-[#0F172A]">{cmp.name}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {cmp.whatsappAccountNumber} • {cmp.scheduledDate}
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="font-medium text-[#0F172A]">
                        {cmp.targetGroupName}
                      </span>
                      <p className="text-[11px] text-[#64748B]">
                        {cmp.totalRecipients.toLocaleString()} recipients
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={cmp.status} />
                    </td>
                    <td className="py-3.5 px-3 w-36">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-semibold text-[#0F172A]">
                          {cmp.progressPercent}%
                        </span>
                        <span className="text-[#64748B]">
                          {cmp.deliveredCount.toLocaleString()} deliv.
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            cmp.status === 'Failed'
                              ? 'bg-[#DC2626]'
                              : cmp.status === 'Completed'
                              ? 'bg-[#16A34A]'
                              : 'bg-[#2563EB]'
                          }`}
                          style={{ width: `${cmp.progressPercent}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      {cmp.status !== 'Completed' && (
                        <button
                          onClick={() => simulateCampaignExecution(cmp.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#EFF6FF] text-[#2563EB] hover:bg-[#2563EB] hover:text-white transition-colors"
                        >
                          <Play className="w-3 h-3" />
                          Simulate
                        </button>
                      )}
                      {cmp.status === 'Completed' && (
                        <Link
                          to="/client/campaigns"
                          className="text-[11px] font-semibold text-[#64748B] hover:text-[#0F172A]"
                        >
                          Report
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: WhatsApp Connection Overview & Recent Activity */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#0F172A]">
                WhatsApp Connections
              </h3>
              <Link
                to="/client/whatsapp-accounts"
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="space-y-2.5">
              {clientAccounts.map((wa) => (
                <div
                  key={wa.id}
                  className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A] truncate">
                      {wa.displayName}
                    </p>
                    <p className="text-[11px] font-mono text-[#64748B]">
                      {wa.maskedNumber} • Health {wa.healthScore}%
                    </p>
                  </div>
                  <StatusBadge status={wa.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
            <h3 className="text-sm font-bold text-[#0F172A] mb-3">Recent Activity</h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#16A34A] mt-1.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    VIP Year-End Campaign Completed
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    4,764 messages delivered via Nusantara Retail Official
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    50,000 Credits Top-Up Settled
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Paid via BCA Virtual Account (INV-20261126-8821)
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#D97706] mt-1.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    CRM Webhook Audience Synced
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    14,820 contacts verified in Nusantara Loyalty Master
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. CLIENT WHATSAPP ACCOUNTS PAGE
// ============================================================================
export const ClientWhatsAppAccountsPage: React.FC = () => {
  const {
    whatsappAccounts,
    addWhatsAppAccount,
    toggleWhatsAppStatus,
    removeWhatsAppAccount,
  } = useBlastFlow();

  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const clientAccounts = whatsappAccounts.filter((w) => w.ownerRole === 'client');

  return (
    <div className="space-y-6">
      <PageHeader
        title="WhatsApp Business Accounts"
        description="Connect and manage official WhatsApp Business Platform (Cloud API) numbers and dedicated gateway nodes for campaign routing."
        badge="Official WABA Concept"
        actions={
          <button
            onClick={() => setConnectModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Connect WhatsApp Account
          </button>
        }
      />

      {/* Integration Architecture Info Banner */}
      <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#0F172A]">
              WhatsApp Business Platform (Cloud API) Integration Architecture
            </h4>
            <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
              In production deployment, accounts authenticate via Meta Embedded Signup OAuth with automated webhook registration, template sync, and real-time quality tier monitoring.
            </p>
          </div>
        </div>
        <button
          onClick={() => setConnectModalOpen(true)}
          className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-[#2563EB] border border-[#BFDBFE] hover:bg-blue-50 shrink-0"
        >
          Simulate New Handshake
        </button>
      </div>

      {/* Connected Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {clientAccounts.map((wa) => (
          <div
            key={wa.id}
            className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-subtle flex flex-col justify-between space-y-5"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center font-bold">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A]">{wa.displayName}</h3>
                    <p className="text-xs font-mono text-[#64748B]">{wa.maskedNumber}</p>
                  </div>
                </div>
                <StatusBadge status={wa.status} />
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#64748B] block text-[11px]">Account Owner</span>
                  <span className="font-semibold text-[#0F172A]">{wa.ownerName}</span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px]">Quality Tier</span>
                  <span className="font-semibold text-[#16A34A]">{wa.qualityRating}</span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px]">Integration Type</span>
                  <span className="font-medium text-[#0F172A] truncate block">
                    {wa.integrationType}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px]">Today / Daily Limit</span>
                  <span className="font-semibold text-[#0F172A]">
                    {wa.messagesSentToday.toLocaleString()} / {wa.dailyLimit.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Connection Health Progress */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[#64748B]">Connection Health Score</span>
                  <span className="font-bold text-[#0F172A]">{wa.healthScore}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      wa.healthScore >= 90
                        ? 'bg-[#16A34A]'
                        : wa.healthScore >= 75
                        ? 'bg-[#D97706]'
                        : 'bg-[#DC2626]'
                    }`}
                    style={{ width: `${wa.healthScore}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
              <button
                onClick={() => toggleWhatsAppStatus(wa.id)}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  wa.status === 'Connected'
                    ? 'border-amber-200 bg-amber-50 text-[#D97706] hover:bg-amber-100'
                    : 'border-emerald-200 bg-emerald-50 text-[#16A34A] hover:bg-emerald-100'
                }`}
              >
                {wa.status === 'Connected' ? 'Simulate Disconnect' : 'Reconnect Node'}
              </button>
              <button
                onClick={() => setDeleteTargetId(wa.id)}
                className="p-2 rounded-xl text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 border border-[#E2E8F0]"
                title="Remove account"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <WhatsAppConnectModal
        isOpen={connectModalOpen}
        onClose={() => setConnectModalOpen(false)}
        ownerRole="client"
        onConnect={addWhatsAppAccount}
      />

      <ConfirmationDialog
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) removeWhatsAppAccount(deleteTargetId);
        }}
        title="Remove WhatsApp Business Account?"
        description="This will unlink the simulated WhatsApp Business account from your workspace. Scheduled campaigns using this number will require reassignment."
        confirmLabel="Remove Account"
        variant="danger"
      />
    </div>
  );
};

// ============================================================================
// 3. CLIENT CONTACT DATABASE PAGE
// ============================================================================
export const ClientContactsPage: React.FC = () => {
  const {
    contacts,
    groups,
    databases,
    addContact,
    updateContact,
    deleteContact,
    importContactsBatch,
    deduplicateContacts,
    addContactGroup,
    addToast,
  } = useBlastFlow();

  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('ALL');
  const [selectedOptIn, setSelectedOptIn] = useState('ALL');
  const [selectedTag, setSelectedTag] = useState('ALL');

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactRecord | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [groupModalOpen, setGroupModalOpen] = useState(false);

  // Contact Form State
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formCity, setFormCity] = useState('Jakarta Selatan');
  const [formGroupId, setFormGroupId] = useState(groups[0]?.id || 'GRP-01');
  const [formTags, setFormTags] = useState('VIP, Retail');
  const [formOptIn, setFormOptIn] = useState<ContactRecord['optInStatus']>('Opted-In');

  // Group Form State
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');

  // CSV Sample Text
  const [csvText, setCsvText] = useState(
    `Agus Salim,+62 812-7788-9901,agus.salim@mitra.co.id,PT Mitra Solusi,Jakarta Selatan,VIP\nRatna Sari,+62 813-6655-4433,ratna@kreatifindo.id,KreatifIndo Studio,Bandung,Promo\nHendrik Tan,+62 811-3322-1100,hendrik@sinarlogistik.com,Sinar Logistik,Surabaya,B2B`
  );

  // Detect duplicates count
  const duplicateCount = useMemo(() => {
    const seen = new Set<string>();
    let dupes = 0;
    for (const c of contacts) {
      const norm = c.phone.replace(/[^0-9]/g, '');
      if (seen.has(norm)) dupes++;
      else seen.add(norm);
    }
    return dupes;
  }, [contacts]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    contacts.forEach((c) => c.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [contacts]);

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q);
      const matchesGroup = selectedGroup === 'ALL' || c.groupId === selectedGroup;
      const matchesOptIn = selectedOptIn === 'ALL' || c.optInStatus === selectedOptIn;
      const matchesTag = selectedTag === 'ALL' || c.tags.includes(selectedTag);
      return matchesSearch && matchesGroup && matchesOptIn && matchesTag;
    });
  }, [contacts, search, selectedGroup, selectedOptIn, selectedTag]);

  const openAddModal = () => {
    setEditingContact(null);
    setFormName('');
    setFormPhone('+62 812-');
    setFormEmail('');
    setFormCompany('');
    setFormCity('Jakarta Selatan');
    setFormGroupId(groups[0]?.id || 'GRP-01');
    setFormTags('VIP, Jakarta');
    setFormOptIn('Opted-In');
    setContactModalOpen(true);
  };

  const openEditModal = (contact: ContactRecord) => {
    setEditingContact(contact);
    setFormName(contact.name);
    setFormPhone(contact.phone);
    setFormEmail(contact.email);
    setFormCompany(contact.company);
    setFormCity(contact.city);
    setFormGroupId(contact.groupId);
    setFormTags(contact.tags.join(', '));
    setFormOptIn(contact.optInStatus);
    setContactModalOpen(true);
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim()) return;
    const grp = groups.find((g) => g.id === formGroupId) || groups[0];
    const parsedTags = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingContact) {
      updateContact({
        ...editingContact,
        name: formName.trim(),
        phone: formPhone.trim(),
        email: formEmail.trim(),
        company: formCompany.trim(),
        city: formCity.trim(),
        groupId: grp.id,
        groupName: grp.name,
        tags: parsedTags.length ? parsedTags : ['General'],
        optInStatus: formOptIn,
      });
    } else {
      addContact({
        name: formName.trim(),
        phone: formPhone.trim(),
        email: formEmail.trim() || 'contact@company.co.id',
        company: formCompany.trim() || 'Corporate Lead',
        city: formCity.trim() || 'Jakarta',
        databaseId: databases[0]?.id || 'DB-01',
        groupId: grp.id,
        groupName: grp.name,
        tags: parsedTags.length ? parsedTags : ['New Lead'],
        source: 'Manual Entry',
        optInStatus: formOptIn,
      });
    }
    setContactModalOpen(false);
  };

  const handleExportCSV = () => {
    const headers = ['ID,Name,Phone,Email,Company,City,Group,OptInStatus,Tags'];
    const rows = filteredContacts.map(
      (c) =>
        `"${c.id}","${c.name}","${c.phone}","${c.email}","${c.company}","${c.city}","${c.groupName}","${c.optInStatus}","${c.tags.join(';')}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `blastflow-contacts-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast(
      'CSV Export Downloaded',
      `Exported ${filteredContacts.length} contact records to CSV.`,
      'success'
    );
  };

  const handleImportCSV = () => {
    const lines = csvText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const grp = groups[0];
    const batch = lines.map((line) => {
      const parts = line.split(',').map((p) => p.trim());
      return {
        name: parts[0] || 'Imported Contact',
        phone: parts[1] || '+62 812-0000-1111',
        email: parts[2] || 'imported@client.co.id',
        company: parts[3] || 'Imported Organization',
        city: parts[4] || 'Jakarta',
        databaseId: 'DB-01',
        groupId: grp.id,
        groupName: grp.name,
        tags: [parts[5] || 'CSV Import'],
        source: 'CSV Import' as const,
        optInStatus: 'Opted-In' as const,
      };
    });
    if (batch.length > 0) {
      importContactsBatch(batch);
      setImportModalOpen(false);
    }
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    addContactGroup(newGroupName.trim(), newGroupDesc.trim() || 'Custom audience segment', '#2563EB');
    setNewGroupName('');
    setNewGroupDesc('');
    setGroupModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Centralized Contact Database"
        description="Manage opted-in customer records, audience groups, custom tags, CSV bulk imports, and automated phone number deduplication."
        badge={`${contacts.length} Active Records`}
        actions={
          <>
            <button
              onClick={() => setGroupModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-slate-50"
            >
              <Tag className="w-3.5 h-3.5 text-[#2563EB]" />
              New Group
            </button>
            <button
              onClick={() => setImportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-slate-50"
            >
              <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
              Import CSV
            </button>
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB]" />
              Export CSV
            </button>
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Contact
            </button>
          </>
        }
      />

      {/* Contact Groups / Audience Segments Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {groups.map((grp) => {
          const isSelected = selectedGroup === grp.id;
          return (
            <button
              key={grp.id}
              onClick={() => setSelectedGroup(isSelected ? 'ALL' : grp.id)}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                isSelected
                  ? 'bg-[#EFF6FF] border-[#2563EB] shadow-subtle'
                  : 'bg-white border-[#E2E8F0] hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: grp.color }} />
                <span className="text-[11px] font-bold text-[#64748B]">
                  {grp.contactCount.toLocaleString()}
                </span>
              </div>
              <p className="text-xs font-bold text-[#0F172A] mt-2 truncate">{grp.name}</p>
              <p className="text-[11px] text-[#64748B] truncate mt-0.5">{grp.description}</p>
            </button>
          );
        })}
      </div>

      {/* Duplicate Detection Banner */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              duplicateCount > 0
                ? 'bg-amber-50 text-[#D97706]'
                : 'bg-emerald-50 text-[#16A34A]'
            }`}
          >
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-[#0F172A]">
                Automated Duplicate Detection Engine
              </h4>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  duplicateCount > 0
                    ? 'bg-amber-100 text-[#D97706]'
                    : 'bg-emerald-100 text-[#16A34A]'
                }`}
              >
                {duplicateCount > 0
                  ? `${duplicateCount} Duplicates Detected`
                  : '0 Duplicates (Clean)'}
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Scans phone numbers across imported CSV lists and CRM webhooks to prevent double messaging and wasted credits.
            </p>
          </div>
        </div>
        <button
          onClick={deduplicateContacts}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F172A] text-white hover:bg-slate-800 shrink-0 inline-flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          Scan & Deduplicate ({duplicateCount})
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone number, email, company, or city..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E2E8F0] text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs bg-white text-[#0F172A]"
          >
            <option value="ALL">All Contact Groups</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            value={selectedOptIn}
            onChange={(e) => setSelectedOptIn(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs bg-white text-[#0F172A]"
          >
            <option value="ALL">All Opt-In Status</option>
            <option value="Opted-In">Opted-In</option>
            <option value="Pending">Pending</option>
            <option value="Unsubscribed">Unsubscribed</option>
          </select>

          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs bg-white text-[#0F172A]"
          >
            <option value="ALL">All Tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                #{tag}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Contacts Table */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-subtle overflow-hidden">
        {filteredContacts.length === 0 ? (
          <EmptyState
            title="No matching contacts found"
            description="Try adjusting your search query, group filter, or import a new CSV contact batch."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setSelectedGroup('ALL');
              setSelectedOptIn('ALL');
              setSelectedTag('ALL');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                  <th className="py-3.5 px-4">Contact Name & Company</th>
                  <th className="py-3.5 px-3">WhatsApp Phone</th>
                  <th className="py-3.5 px-3">Group Segment</th>
                  <th className="py-3.5 px-3">Tags</th>
                  <th className="py-3.5 px-3">Source</th>
                  <th className="py-3.5 px-3">Opt-In Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {filteredContacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#0F172A]">{contact.name}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {contact.company} • {contact.city}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[#0F172A]">
                      {contact.phone}
                      <p className="text-[11px] font-sans text-[#64748B]">{contact.email}</p>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-[#0F172A]">
                        {contact.groupName}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap gap-1">
                        {contact.tags.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#EFF6FF] text-[#2563EB]"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-[#64748B]">{contact.source}</td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={contact.optInStatus} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEditModal(contact)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-blue-50"
                          title="Edit contact"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(contact.id)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
                          title="Delete contact"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Contact Modal */}
      <Modal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        title={editingContact ? 'Edit Contact Record' : 'Add New Contact'}
        subtitle="Enter verified WhatsApp number and audience segmentation details."
      >
        <form onSubmit={handleSaveContact} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Hendra Kusuma"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                WhatsApp Number *
              </label>
              <input
                type="text"
                required
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="+62 812-3456-7890"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                placeholder="name@company.co.id"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Company / Organization
              </label>
              <input
                type="text"
                value={formCompany}
                onChange={(e) => setFormCompany(e.target.value)}
                placeholder="PT Mitra Retail"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                City / Region
              </label>
              <input
                type="text"
                value={formCity}
                onChange={(e) => setFormCity(e.target.value)}
                placeholder="Jakarta Selatan"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Contact Group
              </label>
              <select
                value={formGroupId}
                onChange={(e) => setFormGroupId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm bg-white"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={formTags}
                onChange={(e) => setFormTags(e.target.value)}
                placeholder="VIP, Jakarta, Repeat Buyer"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Opt-In Status
              </label>
              <select
                value={formOptIn}
                onChange={(e) =>
                  setFormOptIn(e.target.value as ContactRecord['optInStatus'])
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm bg-white"
              >
                <option value="Opted-In">Opted-In</option>
                <option value="Pending">Pending</option>
                <option value="Unsubscribed">Unsubscribed</option>
              </select>
            </div>
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setContactModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#E2E8F0] text-[#0F172A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              {editingContact ? 'Save Changes' : 'Add Contact'}
            </button>
          </div>
        </form>
      </Modal>

      {/* CSV Import Modal */}
      <Modal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Import Contacts via CSV"
        subtitle="Paste CSV lines below (Format: Name, Phone, Email, Company, City, Tag)"
        footer={
          <>
            <button
              onClick={() => setImportModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#E2E8F0]"
            >
              Cancel
            </button>
            <button
              onClick={handleImportCSV}
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              Import Records Now
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-[#64748B]">
            Sample CSV rows are pre-filled below so you can test bulk contact ingestion immediately:
          </p>
          <textarea
            rows={5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full p-3 rounded-xl border border-[#E2E8F0] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>
      </Modal>

      {/* Create Contact Group Modal */}
      <Modal
        isOpen={groupModalOpen}
        onClose={() => setGroupModalOpen(false)}
        title="Create Audience Group"
        subtitle="Group contacts into logical segments for targeted WhatsApp broadcasts."
      >
        <form onSubmit={handleCreateGroup} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Group Name *
            </label>
            <input
              type="text"
              required
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="e.g. Q1 2027 Early Access Leads"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Segment Description
            </label>
            <input
              type="text"
              value={newGroupDesc}
              onChange={(e) => setNewGroupDesc(e.target.value)}
              placeholder="High-intent leads collected from year-end webinar"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setGroupModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#E2E8F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              Create Segment
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Contact Confirmation */}
      <ConfirmationDialog
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) deleteContact(deleteTargetId);
        }}
        title="Delete Contact Record?"
        description="This contact will be permanently removed from your centralized database."
        confirmLabel="Delete Contact"
        variant="danger"
      />
    </div>
  );
};

// ============================================================================
// 4. CLIENT CAMPAIGN MANAGEMENT PAGE
// ============================================================================
export const ClientCampaignsPage: React.FC = () => {
  const { campaigns, simulateCampaignExecution, deleteCampaign } = useBlastFlow();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignRecord | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filtered = campaigns.filter((c) => {
    const matchesSearch =
      !search.trim() ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.targetGroupName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campaign Management"
        description="Schedule, monitor, and simulate multi-segment WhatsApp marketing and utility broadcasts."
        badge={`${campaigns.length} Campaigns`}
        actions={
          <Link
            to="/client/campaigns/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Launch Campaign Wizard
          </Link>
        }
      />

      {/* Status Filter Pills + Search */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'Completed', 'Processing', 'Scheduled', 'Draft', 'Failed'] as const).map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === st
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F8FAFC] text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {st === 'ALL' ? 'All Campaigns' : st}
              </button>
            )
          )}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search campaign or audience..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E2E8F0] text-xs"
          />
        </div>
      </div>

      {/* Campaign Table */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-subtle overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            title="No campaigns match your filter"
            description="Create a new campaign with the 6-step wizard or clear your status filter."
            actionLabel="Show All Campaigns"
            onAction={() => {
              setSearch('');
              setStatusFilter('ALL');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                  <th className="py-3.5 px-4">Campaign Name</th>
                  <th className="py-3.5 px-3">Type & Category</th>
                  <th className="py-3.5 px-3">Target Audience</th>
                  <th className="py-3.5 px-3">WhatsApp Account</th>
                  <th className="py-3.5 px-3">Schedule</th>
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 px-3">Delivery Progress</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {filtered.map((cmp) => (
                  <tr key={cmp.id} className="hover:bg-slate-50/80">
                    <td className="py-4 px-4">
                      <p className="font-bold text-[#0F172A]">{cmp.name}</p>
                      <p className="text-[11px] text-[#64748B] truncate max-w-xs">
                        {cmp.description}
                      </p>
                    </td>
                    <td className="py-4 px-3">
                      <span className="font-semibold text-[#0F172A]">{cmp.type}</span>
                      <p className="text-[11px] text-[#64748B]">{cmp.category}</p>
                    </td>
                    <td className="py-4 px-3">
                      <span className="font-semibold text-[#0F172A]">
                        {cmp.targetGroupName}
                      </span>
                      <p className="text-[11px] text-[#64748B]">
                        {cmp.totalRecipients.toLocaleString()} recipients
                      </p>
                    </td>
                    <td className="py-4 px-3 font-mono text-[11px] text-[#0F172A]">
                      {cmp.whatsappAccountNumber}
                    </td>
                    <td className="py-4 px-3 text-[#64748B]">
                      <div className="flex items-center gap-1 text-[#0F172A] font-medium">
                        <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                        {cmp.scheduledDate}
                      </div>
                      <span className="text-[11px]">{cmp.scheduledTime} WIB</span>
                    </td>
                    <td className="py-4 px-3">
                      <StatusBadge status={cmp.status} />
                    </td>
                    <td className="py-4 px-3 w-44">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-bold text-[#0F172A]">
                          {cmp.progressPercent}%
                        </span>
                        <span className="text-[#64748B]">
                          {cmp.deliveredCount.toLocaleString()} /{' '}
                          {cmp.totalRecipients.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            cmp.status === 'Failed'
                              ? 'bg-[#DC2626]'
                              : cmp.status === 'Completed'
                              ? 'bg-[#16A34A]'
                              : 'bg-[#2563EB]'
                          }`}
                          style={{ width: `${cmp.progressPercent}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => simulateCampaignExecution(cmp.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#EFF6FF] text-[#2563EB] hover:bg-[#2563EB] hover:text-white transition-colors"
                          title="Run simulated delivery"
                        >
                          <Play className="w-3 h-3" />
                          {cmp.status === 'Completed' ? 'Re-Run' : 'Simulate'}
                        </button>
                        <button
                          onClick={() => setSelectedCampaign(cmp)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
                          title="Inspect details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(cmp.id)}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
                          title="Delete campaign"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Campaign Telemetry Detail Modal */}
      <Modal
        isOpen={Boolean(selectedCampaign)}
        onClose={() => setSelectedCampaign(null)}
        title={selectedCampaign?.name || 'Campaign Details'}
        subtitle={`Campaign ID: ${selectedCampaign?.id} • Database: ${selectedCampaign?.databaseName}`}
        maxWidth="xl"
      >
        {selectedCampaign && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="text-[#64748B] block">Total Recipients</span>
                <span className="text-base font-bold text-[#0F172A]">
                  {selectedCampaign.totalRecipients.toLocaleString()}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[#16A34A] block">Delivered</span>
                <span className="text-base font-bold text-[#16A34A]">
                  {selectedCampaign.deliveredCount.toLocaleString()}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE]">
                <span className="text-[#2563EB] block">Read Receipts</span>
                <span className="text-base font-bold text-[#2563EB]">
                  {selectedCampaign.readCount.toLocaleString()}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-red-50 border border-red-200">
                <span className="text-[#DC2626] block">Failed / Bounced</span>
                <span className="text-base font-bold text-[#DC2626]">
                  {selectedCampaign.failedCount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#0F172A]">Message Payload Preview</span>
                <span className="text-[#64748B]">
                  Throttle: {selectedCampaign.sendingLimitPerMinute} msgs/min
                </span>
              </div>
              <p className="p-3 rounded-lg bg-white border border-[#E2E8F0] text-[#0F172A] leading-relaxed">
                {selectedCampaign.messageContent}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) deleteCampaign(deleteTargetId);
        }}
        title="Delete Campaign?"
        description="Are you sure you want to remove this campaign record from the workspace?"
        confirmLabel="Delete Campaign"
        variant="danger"
      />
    </div>
  );
};

// ============================================================================
// 5. 6-STEP CREATE CAMPAIGN WIZARD PAGE
// ============================================================================
const WIZARD_STEPS = [
  { num: 1, title: 'Campaign Info' },
  { num: 2, title: 'Select Audience' },
  { num: 3, title: 'WhatsApp Account' },
  { num: 4, title: 'Message Template' },
  { num: 5, title: 'Configuration' },
  { num: 6, title: 'Review & Launch' },
];

export const ClientCampaignWizardPage: React.FC = () => {
  const {
    databases,
    groups,
    whatsappAccounts,
    templates,
    clientCredits,
    createCampaign,
    addTemplate,
  } = useBlastFlow();
  const navigate = useNavigate();

  const clientAccounts = whatsappAccounts.filter((w) => w.ownerRole === 'client');

  const [step, setStep] = useState(1);

  // Step 1: Campaign Information
  const [name, setName] = useState('Q4 Exclusive Year-End Voucher Blast');
  const [description, setDescription] = useState(
    'Targeted promotional campaign with dynamic customer name and voucher code.'
  );
  const [category, setCategory] =
    useState<CampaignRecord['category']>('Promotional');
  const [campaignType, setCampaignType] =
    useState<CampaignRecord['type']>('Segmented');

  // Step 2: Select Audience
  const [selectedDbId, setSelectedDbId] = useState(databases[0]?.id || 'DB-01');
  const [selectedGroupId, setSelectedGroupId] = useState(groups[0]?.id || 'GRP-01');
  const [audienceFilter, setAudienceFilter] = useState<'opted_in' | 'high_engagement' | 'all'>('opted_in');

  // Step 3: Select WhatsApp Account
  const [selectedWaId, setSelectedWaId] = useState(clientAccounts[0]?.id || 'WA-201');

  // Step 4: Message Template
  const [selectedTplId, setSelectedTplId] = useState(templates[0]?.id || 'TPL-01');
  const [messageBody, setMessageBody] = useState(
    templates[0]?.content ||
      'Halo {{name}}, nikmati diskon spesial untuk {{company}} dengan kode *{{promo_code}}* sebelum {{date}}!'
  );
  const [saveAsNewTpl, setSaveAsNewTpl] = useState(false);
  const [newTplName, setNewTplName] = useState('');

  // Step 5: Campaign Configuration
  const [scheduledDate, setScheduledDate] = useState('2026-11-28');
  const [scheduledTime, setScheduledTime] = useState('10:00');
  const [sendingLimit, setSendingLimit] = useState(250);

  const selectedDb = databases.find((d) => d.id === selectedDbId) || databases[0];
  const selectedGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];
  const selectedWa =
    clientAccounts.find((w) => w.id === selectedWaId) || clientAccounts[0];

  const calculatedRecipients = useMemo(() => {
    const base = selectedGroup?.contactCount || 2500;
    if (audienceFilter === 'high_engagement') return Math.round(base * 0.72);
    if (audienceFilter === 'opted_in') return Math.round(base * 0.96);
    return base;
  }, [selectedGroup, audienceFilter]);

  const estimatedCredits = calculatedRecipients;
  const estimatedDurationMins = Math.max(
    1,
    Math.ceil(calculatedRecipients / sendingLimit)
  );

  const handleSelectTemplate = (tplId: string) => {
    setSelectedTplId(tplId);
    const found = templates.find((t) => t.id === tplId);
    if (found) setMessageBody(found.content);
  };

  const insertVariable = (varName: string) => {
    setMessageBody((prev) => `${prev} {{${varName}}}`);
  };

  const renderedPreview = useMemo(() => {
    return messageBody
      .replace(/\{\{name\}\}/g, 'Budi Hartono')
      .replace(/\{\{company\}\}/g, 'PT Mitra Niaga Utama')
      .replace(/\{\{promo_code\}\}/g, 'VIP40NUSA')
      .replace(/\{\{city\}\}/g, 'Jakarta Selatan')
      .replace(/\{\{date\}\}/g, '30 Nov 2026');
  }, [messageBody]);

  const handleConfirmLaunch = (executeNow: boolean) => {
    if (saveAsNewTpl && newTplName.trim()) {
      addTemplate({
        name: newTplName.trim(),
        category: 'Marketing',
        content: messageBody,
        variables: ['name', 'company', 'promo_code'],
        approvalStatus: 'Approved',
      });
    }

    createCampaign(
      {
        name: name.trim() || 'Untitled WhatsApp Campaign',
        description: description.trim(),
        category,
        type: campaignType,
        ownerName: 'Rizky Pratama',
        ownerCompany: 'PT Nusantara Retailindo',
        databaseId: selectedDb.id,
        databaseName: selectedDb.name,
        targetGroupId: selectedGroup.id,
        targetGroupName: selectedGroup.name,
        whatsappAccountId: selectedWa.id,
        whatsappAccountNumber: selectedWa.maskedNumber,
        templateId: selectedTplId,
        messageContent: messageBody,
        totalRecipients: calculatedRecipients,
        status: executeNow ? 'Processing' : 'Scheduled',
        scheduledDate,
        scheduledTime,
        sendingLimitPerMinute: sendingLimit,
        estimatedCredits,
      },
      executeNow
    );

    navigate('/client/campaigns');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Campaign Wizard"
        description="Step-by-step interactive campaign builder with audience segmentation, template personalization, and live credit estimation."
        badge={`Step ${step} of 6`}
        actions={
          <Link
            to="/client/campaigns"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-slate-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Campaigns
          </Link>
        }
      />

      {/* Stepper Header */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-subtle">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {WIZARD_STEPS.map((s) => {
            const isCurrent = step === s.num;
            const isCompleted = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl text-left border transition-all ${
                  isCurrent
                    ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                    : isCompleted
                    ? 'bg-emerald-50/60 border-emerald-200 text-[#16A34A]'
                    : 'bg-[#F8FAFC] border-transparent text-[#64748B]'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-[#2563EB] text-white'
                      : isCompleted
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-slate-200 text-[#64748B]'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.num}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase opacity-75">
                    Step 0{s.num}
                  </p>
                  <p className="text-xs font-bold truncate">{s.title}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Step Content Card */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-subtle">
        {/* STEP 1: CAMPAIGN INFORMATION */}
        {step === 1 && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Step 1: Campaign Information
              </h3>
              <p className="text-xs text-[#64748B]">
                Define your campaign identity, business objective, and broadcast classification.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Campaign Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Q4 Year-End VIP Flash Sale"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Campaign Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Campaign Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as CampaignRecord['category'])
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm bg-white"
                >
                  <option value="Promotional">Promotional / Marketing</option>
                  <option value="Announcement">Corporate Announcement</option>
                  <option value="Product Launch">Product Launch</option>
                  <option value="Customer Retention">Customer Retention / Winback</option>
                  <option value="Transactional">Transactional / Reminder</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Execution Mode
                </label>
                <select
                  value={campaignType}
                  onChange={(e) =>
                    setCampaignType(e.target.value as CampaignRecord['type'])
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm bg-white"
                >
                  <option value="Segmented">Segmented Audience Blast</option>
                  <option value="Broadcast">Full Database Broadcast</option>
                  <option value="Automated Schedule">Automated Drip Schedule</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: SELECT AUDIENCE */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Step 2: Select Target Audience
              </h3>
              <p className="text-xs text-[#64748B]">
                Choose your source contact database, target segment group, and opt-in filtering rules.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                    1. Select Contact Database
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {databases.slice(0, 3).map((db) => (
                      <button
                        key={db.id}
                        type="button"
                        onClick={() => setSelectedDbId(db.id)}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                          selectedDbId === db.id
                            ? 'bg-[#EFF6FF] border-[#2563EB]'
                            : 'bg-white border-[#E2E8F0] hover:bg-slate-50'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#0F172A]">{db.name}</p>
                        <p className="text-[11px] text-[#64748B] mt-1">
                          {db.totalContacts.toLocaleString()} contacts • {db.source}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                    2. Select Contact Group Segment
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {groups.map((grp) => (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() => setSelectedGroupId(grp.id)}
                        className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                          selectedGroupId === grp.id
                            ? 'bg-[#EFF6FF] border-[#2563EB]'
                            : 'bg-white border-[#E2E8F0] hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-[#0F172A]">{grp.name}</p>
                          <p className="text-[11px] text-[#64748B]">{grp.description}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs font-bold text-[#2563EB]">
                          {grp.contactCount.toLocaleString()}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                    3. Target Audience Quality Filter
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      {
                        id: 'opted_in',
                        title: 'Verified Opted-In Only',
                        desc: 'Recommended for compliance (96% of group)',
                      },
                      {
                        id: 'high_engagement',
                        title: 'High Engagement (>80 Score)',
                        desc: 'Active responders in last 30 days (72%)',
                      },
                      {
                        id: 'all',
                        title: 'All Group Contacts',
                        desc: 'Include pending opt-in records (100%)',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setAudienceFilter(opt.id as typeof audienceFilter)
                        }
                        className={`p-3 rounded-xl border text-left ${
                          audienceFilter === opt.id
                            ? 'bg-[#EFF6FF] border-[#2563EB]'
                            : 'bg-white border-[#E2E8F0]'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#0F172A]">{opt.title}</p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Audience Summary Box */}
              <div className="lg:col-span-4 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] p-5 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                    Audience Summary
                  </span>
                  <div className="p-4 rounded-xl bg-white border border-[#E2E8F0]">
                    <p className="text-xs text-[#64748B]">Total Qualified Recipients</p>
                    <p className="text-3xl font-extrabold text-[#0F172A] mt-1">
                      {calculatedRecipients.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-[#16A34A] font-semibold mt-1">
                      ✓ Deduplicated & Opt-In Verified
                    </p>
                  </div>
                  <div className="space-y-1.5 text-xs pt-2">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Database:</span>
                      <span className="font-semibold text-[#0F172A]">
                        {selectedDb.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Segment:</span>
                      <span className="font-semibold text-[#0F172A]">
                        {selectedGroup.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Estimated Cost:</span>
                      <span className="font-bold text-[#2563EB]">
                        {estimatedCredits.toLocaleString()} Credits
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: SELECT WHATSAPP ACCOUNT */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Step 3: Select Sender WhatsApp Account
              </h3>
              <p className="text-xs text-[#64748B]">
                Choose a connected WhatsApp Business account or provider gateway node to route this campaign.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {clientAccounts.map((wa) => {
                const isSelected = selectedWaId === wa.id;
                return (
                  <button
                    key={wa.id}
                    type="button"
                    onClick={() => setSelectedWaId(wa.id)}
                    className={`p-5 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#EFF6FF] border-[#2563EB] shadow-card'
                        : 'bg-white border-[#E2E8F0] hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <StatusBadge status={wa.status} />
                      <span className="text-xs font-bold text-[#16A34A]">
                        Health {wa.healthScore}%
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#0F172A]">{wa.displayName}</h4>
                    <p className="text-xs font-mono text-[#64748B] mt-0.5">
                      {wa.maskedNumber}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-200/70 space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#64748B]">Quality Rating:</span>
                        <span className="font-semibold text-[#0F172A]">
                          {wa.qualityRating}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#64748B]">Daily Quota Left:</span>
                        <span className="font-semibold text-[#0F172A]">
                          {(wa.dailyLimit - wa.messagesSentToday).toLocaleString()} msgs
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: MESSAGE TEMPLATE & DYNAMIC VARIABLES */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Step 4: Message Template & Personalization
              </h3>
              <p className="text-xs text-[#64748B]">
                Select an approved template or compose a custom message with dynamic variables like{' '}
                <code className="font-mono text-[#2563EB]">{'{{name}}'}</code>.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Editor Column */}
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Select Existing Approved Template
                  </label>
                  <select
                    value={selectedTplId}
                    onChange={(e) => handleSelectTemplate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm bg-white"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        [{t.category}] {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="text-xs font-semibold text-[#0F172A]">
                      Message Content Editor
                    </label>
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[11px] text-[#64748B] mr-1">
                        Insert variable:
                      </span>
                      {['name', 'company', 'promo_code', 'city', 'date'].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => insertVariable(v)}
                          className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] text-[11px] font-mono font-semibold hover:bg-blue-100"
                        >
                          {`{{${v}}}`}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={5}
                    value={messageBody}
                    onChange={(e) => setMessageBody(e.target.value)}
                    className="w-full p-4 rounded-xl border border-[#E2E8F0] text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={saveAsNewTpl}
                      onChange={(e) => setSaveAsNewTpl(e.target.checked)}
                      className="rounded text-[#2563EB]"
                    />
                    Save customized message as a new reusable template
                  </label>
                  {saveAsNewTpl && (
                    <input
                      type="text"
                      value={newTplName}
                      onChange={(e) => setNewTplName(e.target.value)}
                      placeholder="Enter new template name..."
                      className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs bg-white"
                    />
                  )}
                </div>
              </div>

              {/* WhatsApp Live Phone Preview Column */}
              <div className="lg:col-span-5 bg-[#0F172A] rounded-2xl p-5 text-white">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#16A34A] flex items-center justify-center text-xs font-bold">
                      WA
                    </div>
                    <div>
                      <p className="text-xs font-bold">{selectedWa.displayName}</p>
                      <p className="text-[10px] text-emerald-400">
                        Verified Business Account
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    Live Preview
                  </span>
                </div>

                <div className="bg-white text-[#0F172A] rounded-2xl rounded-tl-sm p-4 shadow-md space-y-2">
                  <p className="text-xs font-bold text-[#2563EB]">
                    Nusantara Retail Official
                  </p>
                  <p className="text-xs leading-relaxed whitespace-pre-line">
                    {renderedPreview}
                  </p>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-[#64748B]">
                    <span>Balas STOP untuk berhenti</span>
                    <span>10:00 WIB ✓✓</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 mt-3 text-center">
                  Preview rendered with sample recipient: Budi Hartono (PT Mitra Niaga Utama)
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: CAMPAIGN CONFIGURATION */}
        {step === 5 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Step 5: Schedule & Throttling Configuration
              </h3>
              <p className="text-xs text-[#64748B]">
                Configure schedule date, execution time, per-minute sending limits, and verify credit estimation.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Schedule Date
                    </label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Schedule Time (WIB)
                    </label>
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#0F172A]">
                      Sending Rate Limit (Messages / Minute)
                    </label>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EFF6FF] text-[#2563EB]">
                      {sendingLimit} msgs / min
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={500}
                    step={25}
                    value={sendingLimit}
                    onChange={(e) => setSendingLimit(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                  <div className="flex justify-between text-[11px] text-[#64748B]">
                    <span>50/min (Conservative)</span>
                    <span>250/min (Recommended SLA)</span>
                    <span>500/min (High Throughput)</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#EFF6FF] rounded-2xl border border-[#BFDBFE] p-5 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  Real-Time Credit Estimation
                </span>
                <div className="bg-white rounded-xl p-4 border border-[#BFDBFE] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Target Recipients:</span>
                    <span className="font-bold text-[#0F172A]">
                      {calculatedRecipients.toLocaleString()} contacts
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Cost per Message:</span>
                    <span className="font-semibold text-[#0F172A]">
                      1 Credit (Rp 150)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Estimated Batch Duration:</span>
                    <span className="font-semibold text-[#0F172A]">
                      ~{estimatedDurationMins} mins
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex justify-between text-sm">
                    <span className="font-bold text-[#0F172A]">Total Credit Cost:</span>
                    <span className="font-extrabold text-[#2563EB]">
                      {estimatedCredits.toLocaleString()} Credits
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="text-[#64748B]">Your Current Balance:</span>
                  <span className="font-bold text-[#16A34A]">
                    {clientCredits.toLocaleString()} Credits (Sufficient)
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: CAMPAIGN REVIEW & CONFIRMATION */}
        {step === 6 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Step 6: Final Campaign Review & Confirmation
              </h3>
              <p className="text-xs text-[#64748B]">
                Verify all campaign parameters below. Confirming will launch a simulated campaign execution without dispatching real WhatsApp messages.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3 pb-3 border-b border-[#E2E8F0]">
                  <div>
                    <span className="text-[#64748B] block">Campaign Title</span>
                    <span className="font-bold text-[#0F172A] text-sm">{name}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block">Category & Type</span>
                    <span className="font-semibold text-[#0F172A]">
                      {category} • {campaignType}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block">Source Database</span>
                    <span className="font-semibold text-[#0F172A]">
                      {selectedDb.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block">Audience Segment</span>
                    <span className="font-semibold text-[#0F172A]">
                      {selectedGroup.name} ({calculatedRecipients.toLocaleString()} recipients)
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block">Sender WhatsApp Account</span>
                    <span className="font-semibold text-[#0F172A]">
                      {selectedWa.displayName} ({selectedWa.maskedNumber})
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block">Schedule & Throttle</span>
                    <span className="font-semibold text-[#0F172A]">
                      {scheduledDate} at {scheduledTime} • {sendingLimit} msgs/min
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[#64748B] block mb-1">
                    Final Personalized Message Payload
                  </span>
                  <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] leading-relaxed">
                    {messageBody}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE]">
                    <p className="text-xs text-[#2563EB] font-semibold">
                      Estimated Credit Usage
                    </p>
                    <p className="text-2xl font-extrabold text-[#0F172A] mt-0.5">
                      {estimatedCredits.toLocaleString()} Credits
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      Remaining balance after run:{' '}
                      {Math.max(0, clientCredits - estimatedCredits).toLocaleString()} Credits
                    </p>
                  </div>

                  <p className="text-xs text-[#64748B] leading-relaxed">
                    Choose whether to run the live delivery progress simulation immediately or save this campaign as Scheduled.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleConfirmLaunch(true)}
                    className="w-full py-3 px-4 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Play className="w-4 h-4" />
                    Confirm & Run Simulated Campaign Now
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmLaunch(false)}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-slate-50 flex items-center justify-center gap-2"
                  >
                    <Clock className="w-4 h-4 text-[#2563EB]" />
                    Save as Scheduled Campaign
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Footer Navigation */}
        <div className="mt-8 pt-5 border-t border-[#E2E8F0] flex items-center justify-between">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Previous Step
          </button>

          {step < 6 && (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(6, s + 1))}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              Continue to Step {step + 1}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

