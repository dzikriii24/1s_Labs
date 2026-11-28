import React, { useState } from 'react';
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
  Activity,
  Building2,
  CheckCircle2,
  Clock,
  Lock,
  Plus,
  Settings,
  Smartphone,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useBlastFlow } from '../../store/BlastFlowContext';
import { PROVIDER_EARNINGS_CHART_DATA } from '../../data/mockData';
import {
  ChartCard,
  ConfirmationDialog,
  PageHeader,
  StatCard,
  StatusBadge,
} from '../../components/ui/ReusableComponents';
import { WhatsAppConnectModal } from '../../components/ui/WhatsAppConnectModal';

// ============================================================================
// 1. WHATSAPP PROVIDER OVERVIEW PAGE
// ============================================================================
export const ProviderOverviewPage: React.FC = () => {
  const {
    whatsappAccounts,
    providerAvailableBalanceIDR,
    providerTotalEarningsIDR,
    withdrawals,
  } = useBlastFlow();

  const providerAccounts = whatsappAccounts.filter((w) => w.ownerRole === 'provider');
  const connectedNodes = providerAccounts.filter((w) => w.status === 'Connected');
  const pendingWithdrawalsIDR = withdrawals
    .filter((w) => w.status === 'Pending')
    .reduce((acc, w) => acc + w.amountIDR, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="WhatsApp Provider Infrastructure Console"
        description="Monitor hosted WhatsApp gateway nodes, message routing throughput, daily revenue share earnings, and payout settlements."
        badge="IndoGateway Infrastructure"
        actions={
          <>
            <Link
              to="/provider/connections"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50"
            >
              <Smartphone className="w-4 h-4 text-[#2563EB]" />
              Manage Nodes
            </Link>
            <Link
              to="/provider/withdrawals"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              <Wallet className="w-4 h-4" />
              Request Withdrawal
            </Link>
          </>
        }
      />

      {/* 4 Required Provider KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Connected Accounts"
          value={`${connectedNodes.length} / ${providerAccounts.length}`}
          subValue="High-throughput gateway nodes"
          trend={{ value: '99.9% SLA', positive: true }}
          icon={Smartphone}
          accent="blue"
        />
        <StatCard
          label="Total Earnings"
          value={`Rp ${providerTotalEarningsIDR.toLocaleString('id-ID')}`}
          subValue="Cumulative node commission"
          trend={{ value: '+16.8% MoM', positive: true }}
          icon={Activity}
          accent="green"
        />
        <StatCard
          label="Available Balance"
          value={`Rp ${providerAvailableBalanceIDR.toLocaleString('id-ID')}`}
          subValue="Ready for instant payout"
          trend={{ value: 'Min Rp 500K', positive: true }}
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          label="Pending Withdrawal"
          value={`Rp ${pendingWithdrawalsIDR.toLocaleString('id-ID')}`}
          subValue="Awaiting admin settlement"
          trend={{ value: 'BI-FAST Ready', positive: true }}
          icon={Clock}
          accent="amber"
        />
      </div>

      {/* Monthly Performance Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <ChartCard
            title="Monthly Node Routing & Earnings Performance"
            subtitle="Daily routed WhatsApp messages and provider commission generated (IDR)"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={PROVIDER_EARNINGS_CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="earningsIDR"
                    name="Earnings (IDR)"
                    stroke="#16A34A"
                    fill="#DCFCE7"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* Active Node Health List */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F172A]">Node Health Summary</h3>
            <Link
              to="/provider/connections"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="space-y-2.5">
            {providerAccounts.map((wa) => (
              <div
                key={wa.id}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F172A]">
                    {wa.displayName}
                  </span>
                  <StatusBadge status={wa.status} />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                  <span className="font-mono">{wa.maskedNumber}</span>
                  <span className="font-semibold text-[#16A34A]">
                    Rp {wa.earningsGeneratedIDR.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. WHATSAPP PROVIDER CONNECTIONS PAGE
// ============================================================================
export const ProviderConnectionsPage: React.FC = () => {
  const {
    whatsappAccounts,
    addWhatsAppAccount,
    toggleWhatsAppStatus,
    removeWhatsAppAccount,
  } = useBlastFlow();

  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const providerAccounts = whatsappAccounts.filter((w) => w.ownerRole === 'provider');

  return (
    <div className="space-y-6">
      <PageHeader
        title="WhatsApp Node Connections"
        description="Add and manage provider WhatsApp connections with simulated QR Code and Pairing Code onboarding previews."
        badge={`${providerAccounts.length} Provider Nodes`}
        actions={
          <button
            onClick={() => setConnectModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
          >
            <Plus className="w-4 h-4" />
            Add New Account
          </button>
        }
      />

      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                <th className="py-3.5 px-4">Node Display Name</th>
                <th className="py-3.5 px-3">Account Number</th>
                <th className="py-3.5 px-3">Connection Status</th>
                <th className="py-3.5 px-3">Last Connected</th>
                <th className="py-3.5 px-3">Connection Health</th>
                <th className="py-3.5 px-3">Daily Throughput</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {providerAccounts.map((wa) => (
                <tr key={wa.id} className="hover:bg-slate-50/80">
                  <td className="py-4 px-4">
                    <p className="font-bold text-[#0F172A]">{wa.displayName}</p>
                    <p className="text-[11px] text-[#64748B]">{wa.providerName}</p>
                  </td>
                  <td className="py-4 px-3 font-mono font-semibold text-[#0F172A]">
                    {wa.maskedNumber}
                  </td>
                  <td className="py-4 px-3">
                    <StatusBadge status={wa.status} />
                  </td>
                  <td className="py-4 px-3 text-[#64748B]">
                    {wa.connectedAt} ({wa.lastActive})
                  </td>
                  <td className="py-4 px-3 w-40">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-bold text-[#0F172A]">
                        {wa.healthScore}%
                      </span>
                      <span className="text-[#64748B]">{wa.latencyMs} ms</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          wa.healthScore >= 90 ? 'bg-[#16A34A]' : 'bg-[#D97706]'
                        }`}
                        style={{ width: `${wa.healthScore}%` }}
                      />
                    </div>
                  </td>
                  <td className="py-4 px-3 font-medium text-[#0F172A]">
                    {wa.messagesSentToday.toLocaleString()} /{' '}
                    {wa.dailyLimit.toLocaleString()}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => toggleWhatsAppStatus(wa.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border ${
                          wa.status === 'Connected'
                            ? 'border-amber-200 bg-amber-50 text-[#D97706] hover:bg-amber-100'
                            : 'border-emerald-200 bg-emerald-50 text-[#16A34A] hover:bg-emerald-100'
                        }`}
                      >
                        {wa.status === 'Connected' ? 'Disconnect' : 'Reconnect'}
                      </button>
                      <button
                        onClick={() => setDeleteTargetId(wa.id)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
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
      </div>

      <WhatsAppConnectModal
        isOpen={connectModalOpen}
        onClose={() => setConnectModalOpen(false)}
        ownerRole="provider"
        onConnect={addWhatsAppAccount}
      />

      <ConfirmationDialog
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) removeWhatsAppAccount(deleteTargetId);
        }}
        title="Remove Provider Node?"
        description="Unlinking this WhatsApp node will stop routing traffic and commissions for this number."
        confirmLabel="Remove Node"
        variant="danger"
      />
    </div>
  );
};

// ============================================================================
// 3. WHATSAPP PROVIDER EARNINGS PAGE
// ============================================================================
export const ProviderEarningsPage: React.FC = () => {
  const {
    whatsappAccounts,
    providerTotalEarningsIDR,
    providerAvailableBalanceIDR,
    transactions,
  } = useBlastFlow();

  const providerAccounts = whatsappAccounts.filter((w) => w.ownerRole === 'provider');
  const providerTrx = transactions.filter((t) => t.userRole === 'provider');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Earnings & Routing Revenue"
        description="Track total income, per-account routing revenue, daily earnings trajectory, and settlement transaction history."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Lifetime Income"
          value={`Rp ${providerTotalEarningsIDR.toLocaleString('id-ID')}`}
          subValue="695,700 total messages routed"
          icon={Activity}
          accent="green"
        />
        <StatCard
          label="Withdrawable Balance"
          value={`Rp ${providerAvailableBalanceIDR.toLocaleString('id-ID')}`}
          subValue="Cleared commission balance"
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          label="Commission Rate"
          value="Rp 30 / Msg"
          subValue="20% revenue share tier"
          icon={CheckCircle2}
          accent="navy"
        />
      </div>

      {/* Daily Earnings Chart + Earnings Per Account */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Daily Earnings Chart (IDR)"
            subtitle="Commission earned from routed client campaign traffic"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PROVIDER_EARNINGS_CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar
                    dataKey="earningsIDR"
                    name="Daily Earnings (IDR)"
                    fill="#16A34A"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle space-y-3">
          <h3 className="text-base font-bold text-[#0F172A]">
            Earnings Per WhatsApp Account
          </h3>
          <div className="space-y-3">
            {providerAccounts.map((wa) => (
              <div
                key={wa.id}
                className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-[#0F172A]">{wa.displayName}</p>
                  <p className="text-[11px] text-[#64748B]">
                    {wa.maskedNumber} • {wa.totalMessagesSent.toLocaleString()} msgs
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-extrabold text-[#16A34A]">
                    Rp {wa.earningsGeneratedIDR.toLocaleString('id-ID')}
                  </p>
                  <StatusBadge status={wa.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-subtle">
        <h3 className="text-base font-bold text-[#0F172A] mb-4">
          Provider Payout & Settlement Ledger
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3">Amount (IDR)</th>
                <th className="py-3 px-3">Settlement Channel</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {providerTrx.map((trx) => (
                <tr key={trx.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#0F172A]">
                    {trx.reference}
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={trx.type} />
                  </td>
                  <td className="py-3.5 px-3 text-[#64748B]">{trx.description}</td>
                  <td className="py-3.5 px-3 font-bold text-[#16A34A]">
                    Rp {trx.amountIDR.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-3 text-[#0F172A]">{trx.paymentMethod}</td>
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
// 4. WHATSAPP PROVIDER WITHDRAWAL PAGE
// ============================================================================
export const ProviderWithdrawalsPage: React.FC = () => {
  const {
    providerAvailableBalanceIDR,
    settings,
    withdrawals,
    requestProviderWithdrawal,
    addToast,
  } = useBlastFlow();

  const [amount, setAmount] = useState(1500000);
  const [bankName, setBankName] = useState(settings.providerProfile.bankName);
  const [accountNumber, setAccountNumber] = useState(
    settings.providerProfile.bankAccountNumber
  );
  const [accountHolder, setAccountHolder] = useState(
    settings.providerProfile.bankAccountHolder
  );
  const [notes, setNotes] = useState('Weekly node routing payout request');

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount < settings.minimumWithdrawalIDR) {
      addToast(
        'Minimum Withdrawal Not Met',
        `Minimum withdrawal is Rp ${settings.minimumWithdrawalIDR.toLocaleString('id-ID')}.`,
        'warning'
      );
      return;
    }
    if (amount > providerAvailableBalanceIDR) {
      addToast(
        'Insufficient Available Balance',
        'Requested payout exceeds your available balance.',
        'error'
      );
      return;
    }
    requestProviderWithdrawal(amount, bankName, accountNumber, accountHolder, notes);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Provider Withdrawal & Payouts"
        description="Submit simulated bank withdrawal requests and inspect payout statuses (Pending, Approved, or Rejected)."
        badge={`Available: Rp ${providerAvailableBalanceIDR.toLocaleString('id-ID')}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Withdrawal Request Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Payout Request Simulation
            </span>
            <h3 className="text-base font-bold text-[#0F172A] mt-0.5">
              Submit Withdrawal Request
            </h3>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs">
            <div>
              <span className="text-[#64748B] block">Available Balance</span>
              <span className="text-base font-extrabold text-[#0F172A]">
                Rp {providerAvailableBalanceIDR.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[#64748B] block">Minimum Withdrawal</span>
              <span className="font-bold text-[#2563EB]">
                Rp {settings.minimumWithdrawalIDR.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          <form onSubmit={handleRequestSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Withdrawal Amount (IDR) *
              </label>
              <input
                type="number"
                required
                step={50000}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Destination Bank
              </label>
              <input
                type="text"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  required
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Settlement Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm"
            >
              Submit Simulated Withdrawal Request
            </button>
          </form>
        </div>

        {/* Withdrawal History Table */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Withdrawal Request History
            </h3>
            <p className="text-xs text-[#64748B]">
              Displays Pending, Approved, and Rejected requests. Switch to Admin Role to approve pending requests!
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#64748B]">
                  <th className="py-3 px-3">Reference</th>
                  <th className="py-3 px-3">Bank Destination</th>
                  <th className="py-3 px-3">Amount (IDR)</th>
                  <th className="py-3 px-3">Requested</th>
                  <th className="py-3 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {withdrawals.map((wd) => (
                  <tr key={wd.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-3 font-mono font-bold text-[#0F172A]">
                      {wd.reference}
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-semibold text-[#0F172A]">
                        {wd.bankName} ({wd.accountNumber})
                      </p>
                      <p className="text-[11px] text-[#64748B]">{wd.notes}</p>
                    </td>
                    <td className="py-3.5 px-3 font-bold text-[#0F172A]">
                      Rp {wd.amountIDR.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-3 text-[#64748B]">{wd.requestedAt}</td>
                    <td className="py-3.5 px-3 text-right">
                      <StatusBadge status={wd.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5. WHATSAPP PROVIDER ACCOUNT SETTINGS PAGE
// ============================================================================
export const ProviderSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useBlastFlow();
  const [profile, setProfile] = useState(settings.providerProfile);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ providerProfile: profile });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Provider Account & Bank Settings"
        description="Update operator profile, personal information, corporate bank settlement coordinates, and node security settings."
      />

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#2563EB]" />
            <h3 className="text-base font-bold text-[#0F172A]">
              Profile & Personal Information
            </h3>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Operator Full Name
            </label>
            <input
              type="text"
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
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
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              WhatsApp Alert Contact
            </label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Node Cluster Region
            </label>
            <input
              type="text"
              value={profile.nodeClusterRegion}
              onChange={(e) =>
                setProfile({ ...profile, nodeClusterRegion: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
            />
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-subtle space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#2563EB]" />
            <h3 className="text-base font-bold text-[#0F172A]">
              Bank Settlement & Security Settings
            </h3>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Settlement Bank Name
            </label>
            <input
              type="text"
              value={profile.bankName}
              onChange={(e) => setProfile({ ...profile, bankName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Bank Account Number
            </label>
            <input
              type="text"
              value={profile.bankAccountNumber}
              onChange={(e) =>
                setProfile({ ...profile, bankAccountNumber: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Beneficiary Account Holder
            </label>
            <input
              type="text"
              value={profile.bankAccountHolder}
              onChange={(e) =>
                setProfile({ ...profile, bankAccountHolder: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm"
            />
          </div>

          <div className="pt-2 space-y-2 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#16A34A]" />
                <span className="font-bold text-[#0F172A]">
                  Require 2FA OTP on Withdrawal Requests
                </span>
              </div>
              <input
                type="checkbox"
                checked={profile.twoFactorEnabled}
                onChange={(e) =>
                  setProfile({ ...profile, twoFactorEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-[#2563EB]"
              />
            </label>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              Save Provider Settings
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

