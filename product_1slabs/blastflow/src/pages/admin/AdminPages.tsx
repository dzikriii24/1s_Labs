import React, { useState } from 'react';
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
  Activity,
  Ban,
  Building2,
  CheckCircle2,
  CreditCard,
  Database,
  Download,
  Eye,
  MessageSquare,
  Play,
  Plus,
  Search,
  Send,
  Settings,
  Shield,
  Smartphone,
  Sparkles,
  Upload,
  UserCheck,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useBlastFlow } from '../../store/BlastFlowContext';
import { ADMIN_CAMPAIGN_CHART_DATA } from '../../data/mockData';
import {
  ChartCard,
  Modal,
  PageHeader,
  StatCard,
  StatusBadge,
} from '../../components/ui/ReusableComponents';
import { CampaignRecord, DemoRole, UserRecord, WhatsAppAccount } from '../../types';

// ============================================================================
// 1. ADMIN OVERVIEW PAGE
// ============================================================================
export const AdminOverviewPage: React.FC = () => {
  const {
    users,
    whatsappAccounts,
    campaigns,
    transactions,
    withdrawals,
  } = useBlastFlow();

  const activeClients = users.filter((u) => u.role === 'client' && u.status === 'Active');
  const connectedWa = whatsappAccounts.filter((w) => w.status === 'Connected');
  const totalMessages = campaigns.reduce((acc, c) => acc + c.sentCount, 0);
  const totalRevenueIDR = transactions
    .filter((t) => t.type === 'Top-Up' && t.status === 'Completed')
    .reduce((acc, t) => acc + t.amountIDR, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Operations Overview"
        description="Global telemetry across registered tenants, WhatsApp gateway clusters, campaign throughput, and platform revenue."
        badge="Super Admin Console"
      />

      {/* 6 Required Admin KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Total Registered Users"
          value={users.length}
          subValue="Across all 3 roles"
          trend={{ value: '+18% MoM', positive: true }}
          icon={Users}
          accent="blue"
        />
        <StatCard
          label="Active Clients"
          value={activeClients.length}
          subValue="Enterprise & SME tenants"
          trend={{ value: '92% Retention', positive: true }}
          icon={Building2}
          accent="green"
        />
        <StatCard
          label="Connected WA Accounts"
          value={`${connectedWa.length} / ${whatsappAccounts.length}`}
          subValue="WABA & Provider Nodes"
          trend={{ value: '99.4% Uptime', positive: true }}
          icon={Smartphone}
          accent="green"
        />
        <StatCard
          label="Total Campaigns"
          value={campaigns.length}
          subValue="Platform-wide runs"
          trend={{ value: '+24% volume', positive: true }}
          icon={Send}
          accent="navy"
        />
        <StatCard
          label="Total Messages"
          value={totalMessages.toLocaleString()}
          subValue="Cumulative outbound"
          trend={{ value: '98.7% Deliv.', positive: true }}
          icon={MessageSquare}
          accent="blue"
        />
        <StatCard
          label="Total Revenue"
          value={`Rp ${(totalRevenueIDR / 1000000).toFixed(2)} Jt`}
          subValue={`Rp ${totalRevenueIDR.toLocaleString('id-ID')}`}
          trend={{ value: '+21.4%', positive: true }}
          icon={Wallet}
          accent="amber"
        />
      </div>

      {/* Charts Row: Campaign Activity Chart & Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Platform Campaign Activity Chart"
            subtitle="Daily outbound messages dispatched vs. delivered across all client workspaces"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ADMIN_CAMPAIGN_CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="messages"
                    name="Dispatched"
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
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-5">
          <ChartCard
            title="Daily Platform Revenue Chart (IDR)"
            subtitle="Gross credit top-up settlements processed per day"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ADMIN_CAMPAIGN_CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar
                    dataKey="revenueIDR"
                    name="Revenue (IDR)"
                    fill="#2563EB"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Bottom 2x2 Grid: Recent Transactions, Recent Campaigns, WA Connection Status, User Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Transactions */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
          <h3 className="text-sm font-bold text-[#0F172A] mb-3">
            Recent Platform Transactions
          </h3>
          <div className="space-y-2.5 text-xs">
            {transactions.slice(0, 5).map((trx) => (
              <div
                key={trx.id}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-[#0F172A]">
                    {trx.company} • <span className="font-mono">{trx.reference}</span>
                  </p>
                  <p className="text-[11px] text-[#64748B]">{trx.description}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#0F172A]">
                    Rp {trx.amountIDR.toLocaleString('id-ID')}
                  </p>
                  <StatusBadge status={trx.type} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Campaigns */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
          <h3 className="text-sm font-bold text-[#0F172A] mb-3">
            Recent Tenant Campaigns
          </h3>
          <div className="space-y-2.5 text-xs">
            {campaigns.slice(0, 5).map((cmp) => (
              <div
                key={cmp.id}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-[#0F172A]">{cmp.name}</p>
                  <p className="text-[11px] text-[#64748B]">
                    {cmp.ownerCompany} • {cmp.totalRecipients.toLocaleString()} recipients
                  </p>
                </div>
                <StatusBadge status={cmp.status} />
              </div>
            ))}
          </div>
        </div>

        {/* WhatsApp Connection Status */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
          <h3 className="text-sm font-bold text-[#0F172A] mb-3">
            WhatsApp Gateway Connection Status
          </h3>
          <div className="space-y-2.5 text-xs">
            {whatsappAccounts.slice(0, 4).map((wa) => (
              <div
                key={wa.id}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-[#0F172A]">
                    {wa.displayName}{' '}
                    <span className="font-mono text-[#64748B]">({wa.maskedNumber})</span>
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Provider: {wa.providerName} • Health: {wa.healthScore}%
                  </p>
                </div>
                <StatusBadge status={wa.status} />
              </div>
            ))}
          </div>
        </div>

        {/* User Activity & Pending Withdrawals */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
          <h3 className="text-sm font-bold text-[#0F172A] mb-3">
            Live User & Provider Activity
          </h3>
          <div className="space-y-2.5 text-xs">
            {users.slice(0, 4).map((u) => (
              <div
                key={u.id}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-[#0F172A]">
                    {u.name} ({u.company})
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Role: {u.role.toUpperCase()} • Plan: {u.plan} • Active: {u.lastActive}
                  </p>
                </div>
                <StatusBadge status={u.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. ADMIN USER MANAGEMENT PAGE
// ============================================================================
export const AdminUsersPage: React.FC = () => {
  const { users, toggleUserStatus, addUserRecord } = useBlastFlow();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState<DemoRole>('client');
  const [newPlan, setNewPlan] = useState<UserRecord['plan']>('Professional');

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.company.toLowerCase().includes(q);
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    addUserRecord({
      name: newName.trim(),
      email: newEmail.trim(),
      company: newCompany.trim() || 'Enterprise Tenant',
      role: newRole,
      status: 'Active',
      plan: newPlan,
      credits: newRole === 'client' ? 10000 : 0,
      totalCampaigns: 0,
      connectedAccounts: 1,
      totalSpentIDR: 0,
      phone: '+62 812-9000-1122',
    });
    setNewName('');
    setNewEmail('');
    setNewCompany('');
    setAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User & Tenant Management"
        description="Inspect platform users across Client, WhatsApp Provider, and Admin roles. Suspend or reactivate accounts in real time."
        badge={`${users.length} Registered Accounts`}
        actions={
          <button
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
          >
            <Plus className="w-4 h-4" />
            Add User Account
          </button>
        }
      />

      {/* Search & Filter Controls */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search user name, email address, or company..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E2E8F0] text-xs"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs bg-white"
          >
            <option value="ALL">All Roles</option>
            <option value="client">Client Role</option>
            <option value="provider">Provider Role</option>
            <option value="admin">Admin Role</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs bg-white"
          >
            <option value="ALL">All Status</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                <th className="py-3.5 px-4">User & Company</th>
                <th className="py-3.5 px-3">Role & Plan</th>
                <th className="py-3.5 px-3">Credits</th>
                <th className="py-3.5 px-3">WA Accounts</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3">Last Active</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-[#0F172A]">{user.name}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {user.email} • {user.company}
                    </p>
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={user.role.toUpperCase()} />
                    <span className="ml-2 text-[11px] font-medium text-[#64748B]">
                      {user.plan}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-[#0F172A]">
                    {user.credits.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3 text-[#0F172A]">
                    {user.connectedAccounts} connected
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={user.status} />
                  </td>
                  <td className="py-3.5 px-3 text-[#64748B]">{user.lastActive}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedUser(user)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-100 inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#2563EB]" />
                        Detail
                      </button>
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => toggleUserStatus(user.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1 ${
                            user.status === 'Active'
                              ? 'border-red-200 bg-red-50 text-[#DC2626] hover:bg-red-100'
                              : 'border-emerald-200 bg-emerald-50 text-[#16A34A] hover:bg-emerald-100'
                          }`}
                        >
                          {user.status === 'Active' ? (
                            <>
                              <Ban className="w-3 h-3" />
                              Suspend
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3 h-3" />
                              Activate
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Detail Modal */}
      <Modal
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.name || 'User Detail'}
        subtitle={`${selectedUser?.company} • ID: ${selectedUser?.id}`}
      >
        {selectedUser && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div>
                <span className="text-[#64748B] block">Email Address</span>
                <span className="font-bold text-[#0F172A]">{selectedUser.email}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Phone Number</span>
                <span className="font-mono font-bold text-[#0F172A]">
                  {selectedUser.phone}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Role & Subscription</span>
                <span className="font-bold text-[#0F172A] capitalize">
                  {selectedUser.role} ({selectedUser.plan})
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Account Status</span>
                <StatusBadge status={selectedUser.status} />
              </div>
              <div>
                <span className="text-[#64748B] block">Available Credits</span>
                <span className="font-bold text-[#2563EB]">
                  {selectedUser.credits.toLocaleString()} Credits
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Total Lifetime Spend</span>
                <span className="font-bold text-[#0F172A]">
                  Rp {selectedUser.totalSpentIDR.toLocaleString('id-ID')}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Joined Date</span>
                <span className="font-semibold text-[#0F172A]">
                  {selectedUser.joinedAt}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Connected WA Nodes</span>
                <span className="font-semibold text-[#0F172A]">
                  {selectedUser.connectedAccounts} accounts
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add User Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Provision New User Account"
        subtitle="Create a new Client or WhatsApp Provider tenant account."
      >
        <form onSubmit={handleAddUser} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Hendra Wijaya"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Corporate Email *
            </label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="user@company.co.id"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Company Name
            </label>
            <input
              type="text"
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
              placeholder="PT Nusantara Digital"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Role
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as DemoRole)}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm bg-white"
              >
                <option value="client">Client</option>
                <option value="provider">WhatsApp Provider</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Plan Tier
              </label>
              <select
                value={newPlan}
                onChange={(e) =>
                  setNewPlan(e.target.value as UserRecord['plan'])
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm bg-white"
              >
                <option value="Starter">Starter</option>
                <option value="Professional">Professional</option>
                <option value="Business">Business</option>
                <option value="Provider Node">Provider Node</option>
              </select>
            </div>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#E2E8F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

// ============================================================================
// 3. ADMIN WHATSAPP ACCOUNT MANAGEMENT PAGE
// ============================================================================
export const AdminWhatsAppPage: React.FC = () => {
  const { whatsappAccounts, toggleWhatsAppStatus } = useBlastFlow();
  const [selectedWa, setSelectedWa] = useState<WhatsAppAccount | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global WhatsApp Account Management"
        description="Monitor all connected WhatsApp accounts across clients and infrastructure providers, including masked phone numbers, health scores, and latency."
        badge={`${whatsappAccounts.length} Total Nodes`}
      />

      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                <th className="py-3.5 px-4">Masked WA Number & Display Name</th>
                <th className="py-3.5 px-3">Account Owner</th>
                <th className="py-3.5 px-3">Provider Information</th>
                <th className="py-3.5 px-3">Connection Status</th>
                <th className="py-3.5 px-3">Health & Latency</th>
                <th className="py-3.5 px-3">Last Active</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {whatsappAccounts.map((wa) => (
                <tr key={wa.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4">
                    <p className="font-mono font-bold text-[#0F172A]">
                      {wa.maskedNumber}
                    </p>
                    <p className="text-[11px] text-[#64748B]">{wa.displayName}</p>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-semibold text-[#0F172A]">{wa.ownerName}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {wa.ownerCompany} ({wa.ownerRole})
                    </p>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-medium text-[#0F172A]">{wa.providerName}</p>
                    <p className="text-[11px] text-[#64748B]">{wa.integrationType}</p>
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={wa.status} />
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="font-bold text-[#16A34A]">{wa.healthScore}%</span>
                    <span className="text-[#64748B] ml-1.5">({wa.latencyMs} ms)</span>
                  </td>
                  <td className="py-3.5 px-3 text-[#64748B]">{wa.lastActive}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedWa(wa)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-slate-100"
                      >
                        Detail
                      </button>
                      <button
                        onClick={() => toggleWhatsAppStatus(wa.id)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#EFF6FF] text-[#2563EB] hover:bg-blue-100"
                      >
                        {wa.status === 'Connected' ? 'Disconnect' : 'Reconnect'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedWa)}
        onClose={() => setSelectedWa(null)}
        title={selectedWa?.displayName || 'Connection Detail'}
        subtitle={`Node ID: ${selectedWa?.id} • Masked Number: ${selectedWa?.maskedNumber}`}
      >
        {selectedWa && (
          <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
            <div>
              <span className="text-[#64748B] block">Account Owner</span>
              <span className="font-bold text-[#0F172A]">
                {selectedWa.ownerName} ({selectedWa.ownerCompany})
              </span>
            </div>
            <div>
              <span className="text-[#64748B] block">Gateway Provider</span>
              <span className="font-bold text-[#0F172A]">{selectedWa.providerName}</span>
            </div>
            <div>
              <span className="text-[#64748B] block">Integration Protocol</span>
              <span className="font-semibold text-[#0F172A]">
                {selectedWa.integrationType}
              </span>
            </div>
            <div>
              <span className="text-[#64748B] block">Quality Rating</span>
              <span className="font-bold text-[#16A34A]">
                {selectedWa.qualityRating}
              </span>
            </div>
            <div>
              <span className="text-[#64748B] block">Messages Sent Today</span>
              <span className="font-bold text-[#0F172A]">
                {selectedWa.messagesSentToday.toLocaleString()} /{' '}
                {selectedWa.dailyLimit.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[#64748B] block">Cumulative Messages</span>
              <span className="font-bold text-[#2563EB]">
                {selectedWa.totalMessagesSent.toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// ============================================================================
// 4. ADMIN DATABASE MANAGEMENT PAGE
// ============================================================================
export const AdminDatabasesPage: React.FC = () => {
  const {
    databases,
    contacts,
    groups,
    deduplicateContacts,
    importContactsBatch,
    addToast,
  } = useBlastFlow();

  const totalStorageMB = databases
    .reduce((acc, d) => acc + d.storageSizeMB, 0)
    .toFixed(1);
  const totalContactsAcrossDbs = databases.reduce((acc, d) => acc + d.totalContacts, 0);

  const handleQuickAdminImport = () => {
    importContactsBatch([
      {
        name: 'Hendra Wijaya Corporate',
        phone: '+62 811-9001-8822',
        email: 'hendra.corp@enterprise.id',
        company: 'PT Enterprise Solusi',
        city: 'Jakarta Pusat',
        databaseId: 'DB-01',
        groupId: 'GRP-03',
        groupName: 'B2B Enterprise Buyers',
        tags: ['Enterprise', 'Admin Sync'],
        source: 'CSV Import',
        optInStatus: 'Opted-In',
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Database & Contact Management"
        description="Oversee multi-tenant contact databases, storage utilization, source breakdown, audience segmentation, and global deduplication."
        actions={
          <>
            <button
              onClick={handleQuickAdminImport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#E2E8F0] hover:bg-slate-50"
            >
              <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
              Simulate Batch Import
            </button>
            <button
              onClick={() =>
                addToast(
                  'Global Database Snapshot Exported',
                  'Downloaded master contact schema & segment report CSV.',
                  'success'
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#E2E8F0] hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB]" />
              Export Contacts
            </button>
            <button
              onClick={deduplicateContacts}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Deduplicate All Databases
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Databases"
          value={databases.length}
          subValue="Active tenant schemas"
          icon={Database}
          accent="blue"
        />
        <StatCard
          label="Total Indexed Contacts"
          value={totalContactsAcrossDbs.toLocaleString()}
          subValue={`${contacts.length} active demo records`}
          icon={Users}
          accent="green"
        />
        <StatCard
          label="Audience Segments"
          value={groups.length}
          subValue="Cross-database groups"
          icon={Activity}
          accent="navy"
        />
        <StatCard
          label="Database Storage Usage"
          value={`${totalStorageMB} MB`}
          subValue=" of 500 MB cluster quota"
          icon={Shield}
          accent="amber"
        />
      </div>

      {/* Databases Table */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                <th className="py-3.5 px-4">Database Name</th>
                <th className="py-3.5 px-3">Owner Tenant</th>
                <th className="py-3.5 px-3">Contact Source</th>
                <th className="py-3.5 px-3">Total Contacts</th>
                <th className="py-3.5 px-3">Duplicates</th>
                <th className="py-3.5 px-3">Storage Usage</th>
                <th className="py-3.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {databases.map((db) => (
                <tr key={db.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4 font-bold text-[#0F172A]">{db.name}</td>
                  <td className="py-3.5 px-3 text-[#0F172A]">{db.ownerCompany}</td>
                  <td className="py-3.5 px-3 text-[#64748B]">{db.source}</td>
                  <td className="py-3.5 px-3 font-semibold text-[#0F172A]">
                    {db.totalContacts.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`font-bold ${
                        db.duplicatesDetected > 0 ? 'text-[#D97706]' : 'text-[#16A34A]'
                      }`}
                    >
                      {db.duplicatesDetected}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">{db.storageSizeMB} MB</td>
                  <td className="py-3.5 px-4 text-right">
                    <StatusBadge status={db.status} />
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
// 5. ADMIN CAMPAIGN MANAGEMENT PAGE
// ============================================================================
export const AdminCampaignsPage: React.FC = () => {
  const { campaigns, simulateCampaignExecution } = useBlastFlow();
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignRecord | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Campaign Management"
        description="Audit and monitor all client WhatsApp campaigns, target contact volumes, delivery statistics, and throughput compliance."
        badge={`${campaigns.length} Total Campaigns`}
      />

      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                <th className="py-3.5 px-4">Campaign Name</th>
                <th className="py-3.5 px-3">Campaign Owner</th>
                <th className="py-3.5 px-3">Target Contacts</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3">Delivery Statistics</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {campaigns.map((cmp) => (
                <tr key={cmp.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-[#0F172A]">{cmp.name}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {cmp.category} • {cmp.whatsappAccountNumber}
                    </p>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-semibold text-[#0F172A]">{cmp.ownerName}</p>
                    <p className="text-[11px] text-[#64748B]">{cmp.ownerCompany}</p>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-bold text-[#0F172A]">
                      {cmp.totalRecipients.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-[#64748B]">{cmp.targetGroupName}</p>
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={cmp.status} />
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="font-bold text-[#16A34A]">
                      {cmp.deliveredCount.toLocaleString()} delivered
                    </span>
                    <span className="text-[#64748B] ml-1.5">
                      ({cmp.readCount.toLocaleString()} read • {cmp.failedCount} failed)
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => simulateCampaignExecution(cmp.id)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#EFF6FF] text-[#2563EB] hover:bg-blue-100 inline-flex items-center gap-1"
                      >
                        <Play className="w-3 h-3" />
                        Simulate
                      </button>
                      <button
                        onClick={() => setSelectedCampaign(cmp)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-slate-100"
                      >
                        Detail
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedCampaign)}
        onClose={() => setSelectedCampaign(null)}
        title={selectedCampaign?.name || 'Campaign Detail'}
        subtitle={`Owner: ${selectedCampaign?.ownerCompany} (${selectedCampaign?.ownerName})`}
      >
        {selectedCampaign && (
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
              <p>
                <span className="text-[#64748B]">Target Group:</span>{' '}
                <span className="font-bold">{selectedCampaign.targetGroupName}</span>
              </p>
              <p>
                <span className="text-[#64748B]">Credits Consumed:</span>{' '}
                <span className="font-bold text-[#2563EB]">
                  {selectedCampaign.creditsUsed.toLocaleString()} Credits
                </span>
              </p>
              <p className="pt-2 text-[#0F172A]">{selectedCampaign.messageContent}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// ============================================================================
// 6. ADMIN FINANCIAL MANAGEMENT PAGE
// ============================================================================
export const AdminFinancialsPage: React.FC = () => {
  const { transactions, withdrawals, processWithdrawalRequest } = useBlastFlow();

  const totalTopUpIDR = transactions
    .filter((t) => t.type === 'Top-Up')
    .reduce((acc, t) => acc + t.amountIDR, 0);

  const totalCreditUsage = transactions
    .filter((t) => t.type === 'Campaign Usage')
    .reduce((acc, t) => acc + Math.abs(t.credits), 0);

  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'Pending');
  const pendingWithdrawalIDR = pendingWithdrawals.reduce(
    (acc, w) => acc + w.amountIDR,
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial & Settlement Management"
        description="Manage client credit top-ups, platform revenue, credit consumption, and approve or reject WhatsApp Provider withdrawal requests."
        badge={`${pendingWithdrawals.length} Pending Payouts`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Top-Up Volume"
          value={`Rp ${totalTopUpIDR.toLocaleString('id-ID')}`}
          subValue="Gross client top-ups"
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          label="Total Credit Usage"
          value={`${totalCreditUsage.toLocaleString()} Credits`}
          subValue="Consumed in campaigns"
          icon={CreditCard}
          accent="navy"
        />
        <StatCard
          label="Pending Withdrawals"
          value={`Rp ${pendingWithdrawalIDR.toLocaleString('id-ID')}`}
          subValue={`${pendingWithdrawals.length} provider requests awaiting review`}
          icon={Activity}
          accent="amber"
        />
        <StatCard
          label="Net Platform Revenue"
          value={`Rp ${Math.round(totalTopUpIDR * 0.8).toLocaleString('id-ID')}`}
          subValue="After 20% provider node share"
          icon={CheckCircle2}
          accent="green"
        />
      </div>

      {/* Provider Withdrawal Requests (Approve / Reject Simulation) */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#0F172A]">
            WhatsApp Provider Withdrawal Requests (Interactive Approval Simulation)
          </h3>
          <p className="text-xs text-[#64748B]">
            Approve or reject provider payout requests below. Decisions immediately sync with the Provider Dashboard.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-3">Provider</th>
                <th className="py-3 px-3">Bank Account Destination</th>
                <th className="py-3 px-3">Amount (IDR)</th>
                <th className="py-3 px-3">Requested At</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Decision Simulation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {withdrawals.map((wd) => (
                <tr key={wd.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#0F172A]">
                    {wd.reference}
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-[#0F172A]">
                    {wd.providerName}
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-semibold text-[#0F172A]">
                      {wd.bankName} • {wd.accountNumber}
                    </p>
                    <p className="text-[11px] text-[#64748B]">a/n {wd.accountHolder}</p>
                  </td>
                  <td className="py-3.5 px-3 font-bold text-[#0F172A]">
                    Rp {wd.amountIDR.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-3 text-[#64748B]">{wd.requestedAt}</td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={wd.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {wd.status === 'Pending' ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => processWithdrawalRequest(wd.id, 'Approved')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-50 text-[#16A34A] border border-emerald-200 hover:bg-emerald-100"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          onClick={() => processWithdrawalRequest(wd.id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-red-50 text-[#DC2626] border border-red-200 hover:bg-red-100"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-[#64748B]">
                        Processed {wd.processedAt}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complete Transaction History */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
        <h3 className="text-base font-bold text-[#0F172A] mb-4">
          Master Platform Transaction Ledger
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-3">Tenant / User</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3">Amount (IDR)</th>
                <th className="py-3 px-3">Channel</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {transactions.map((trx) => (
                <tr key={trx.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#0F172A]">
                    {trx.reference}
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-semibold text-[#0F172A]">{trx.company}</p>
                    <p className="text-[11px] text-[#64748B]">{trx.userName}</p>
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={trx.type} />
                  </td>
                  <td className="py-3.5 px-3 text-[#64748B]">{trx.description}</td>
                  <td className="py-3.5 px-3 font-bold text-[#0F172A]">
                    Rp {trx.amountIDR.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-3 text-[#64748B]">{trx.paymentMethod}</td>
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
// 7. ADMIN SYSTEM SETTINGS PAGE
// ============================================================================
export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useBlastFlow();

  const [creditPriceIDR, setCreditPriceIDR] = useState(settings.creditPriceIDR);
  const [minTopUp, setMinTopUp] = useState(settings.minimumTopUpCredits);
  const [minWithdrawal, setMinWithdrawal] = useState(settings.minimumWithdrawalIDR);
  const [revShare, setRevShare] = useState(settings.providerRevenueSharePercent);
  const [maxRate, setMaxRate] = useState(settings.maxMessagesPerMinute);
  const [autoDedup, setAutoDedup] = useState(settings.autoDeduplicateOnImport);
  const [strictOptIn, setStrictOptIn] = useState(settings.strictOptInEnforcement);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      creditPriceIDR,
      minimumTopUpCredits: minTopUp,
      minimumWithdrawalIDR: minWithdrawal,
      providerRevenueSharePercent: revShare,
      maxMessagesPerMinute: maxRate,
      autoDeduplicateOnImport: autoDedup,
      strictOptInEnforcement: strictOptIn,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Configuration & Governance"
        description="Configure global credit pricing, provider revenue share, platform rate limits, user role policies, and system notifications."
      />

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Credit Pricing & Financial Rules */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle space-y-4">
          <h3 className="text-base font-bold text-[#0F172A]">
            Credit Pricing & Financial Rules
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Base Price Per Credit (IDR)
              </label>
              <input
                type="number"
                value={creditPriceIDR}
                onChange={(e) => setCreditPriceIDR(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Minimum Top-Up Credits
              </label>
              <input
                type="number"
                value={minTopUp}
                onChange={(e) => setMinTopUp(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Minimum Provider Withdrawal (IDR)
              </label>
              <input
                type="number"
                value={minWithdrawal}
                onChange={(e) => setMinWithdrawal(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Provider Revenue Share (%)
              </label>
              <input
                type="number"
                value={revShare}
                onChange={(e) => setRevShare(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
              />
            </div>
          </div>
        </div>

        {/* Platform Configuration & General Settings */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle space-y-4">
          <h3 className="text-base font-bold text-[#0F172A]">
            Platform Throughput & Compliance
          </h3>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Max Global Campaign Throughput (Msgs / Min / Node)
            </label>
            <input
              type="number"
              value={maxRate}
              onChange={(e) => setMaxRate(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
            />
          </div>

          <div className="space-y-2.5 pt-1 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer">
              <div>
                <p className="font-bold text-[#0F172A]">
                  Auto-Deduplicate Contacts on CSV Upload
                </p>
                <p className="text-[#64748B]">
                  Automatically merge identical phone numbers during import
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoDedup}
                onChange={(e) => setAutoDedup(e.target.checked)}
                className="w-4 h-4 accent-[#2563EB]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer">
              <div>
                <p className="font-bold text-[#0F172A]">
                  Strict WhatsApp Opt-In Enforcement
                </p>
                <p className="text-[#64748B]">
                  Exclude unsubscribed contacts from all campaign broadcasts
                </p>
              </div>
              <input
                type="checkbox"
                checked={strictOptIn}
                onChange={(e) => setStrictOptIn(e.target.checked)}
                className="w-4 h-4 accent-[#2563EB]"
              />
            </label>
          </div>
        </div>

        {/* User Roles & Notification Settings Summary */}
        <div className="lg:col-span-12 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">
              Role-Based Access Control (RBAC) Matrix Active
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Configured roles: Super Admin (Full Governance), WhatsApp Provider (Node & Settlement Access), SaaS Client (Campaign & CRM Access).
            </p>
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shrink-0"
          >
            Save System Settings
          </button>
        </div>
      </form>
    </div>
  );
};

