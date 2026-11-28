import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  CampaignRecord,
  ContactDatabaseInfo,
  ContactGroup,
  ContactRecord,
  DemoAccount,
  DemoRole,
  MessageTemplate,
  SystemSettingsState,
  ToastMessage,
  TransactionRecord,
  UserRecord,
  WhatsAppAccount,
  WithdrawalRecord,
} from '../types';
import {
  DEMO_ACCOUNTS,
  INITIAL_CAMPAIGNS,
  INITIAL_CONTACTS,
  INITIAL_DATABASES,
  INITIAL_GROUPS,
  INITIAL_SETTINGS,
  INITIAL_TEMPLATES,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
  INITIAL_WA_ACCOUNTS,
  INITIAL_WITHDRAWALS,
} from '../data/mockData';

const STORAGE_KEY = 'blastflow_1slabs_saas_state_v2';
const ROLE_STORAGE_KEY = 'blastflow_1slabs_active_role_v2';

interface PersistedState {
  users: UserRecord[];
  whatsappAccounts: WhatsAppAccount[];
  databases: ContactDatabaseInfo[];
  groups: ContactGroup[];
  contacts: ContactRecord[];
  templates: MessageTemplate[];
  campaigns: CampaignRecord[];
  transactions: TransactionRecord[];
  withdrawals: WithdrawalRecord[];
  settings: SystemSettingsState;
  clientCredits: number;
  providerAvailableBalanceIDR: number;
  providerTotalEarningsIDR: number;
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  users: INITIAL_USERS,
  whatsappAccounts: INITIAL_WA_ACCOUNTS,
  databases: INITIAL_DATABASES,
  groups: INITIAL_GROUPS,
  contacts: INITIAL_CONTACTS,
  templates: INITIAL_TEMPLATES,
  campaigns: INITIAL_CAMPAIGNS,
  transactions: INITIAL_TRANSACTIONS,
  withdrawals: INITIAL_WITHDRAWALS,
  settings: INITIAL_SETTINGS,
  clientCredits: 48500,
  providerAvailableBalanceIDR: 8420000,
  providerTotalEarningsIDR: 20871000,
};

interface BlastFlowContextValue extends PersistedState {
  currentRole: DemoRole;
  currentAccount: DemoAccount;
  dbSyncStatus: 'synced' | 'syncing' | 'local';
  toasts: ToastMessage[];
  addToast: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  switchRole: (role: DemoRole) => void;
  loginWithCredentials: (email: string, password: string) => { ok: boolean; role?: DemoRole; message?: string };
  resetDemoData: () => Promise<void>;

  // User Management (Admin)
  toggleUserStatus: (userId: string) => void;
  addUserRecord: (user: Omit<UserRecord, 'id' | 'joinedAt' | 'lastActive'>) => void;

  // WhatsApp Account Management
  addWhatsAppAccount: (account: {
    phoneNumber: string;
    displayName: string;
    ownerRole: 'client' | 'provider';
    providerName: string;
    integrationType: WhatsAppAccount['integrationType'];
  }) => void;
  toggleWhatsAppStatus: (accountId: string) => void;
  removeWhatsAppAccount: (accountId: string) => void;

  // Contact & Database Management
  addContact: (contact: Omit<ContactRecord, 'id' | 'createdAt' | 'lastContacted' | 'engagementScore'>) => void;
  updateContact: (contact: ContactRecord) => void;
  deleteContact: (contactId: string) => void;
  importContactsBatch: (newContacts: Omit<ContactRecord, 'id' | 'createdAt' | 'lastContacted' | 'engagementScore'>[]) => void;
  deduplicateContacts: () => number;
  addContactGroup: (name: string, description: string, color: string) => void;

  // Message Templates
  addTemplate: (template: Omit<MessageTemplate, 'id' | 'usageCount' | 'updatedAt'>) => void;
  updateTemplate: (template: MessageTemplate) => void;
  deleteTemplate: (templateId: string) => void;

  // Campaign Management & Simulation
  createCampaign: (campaign: Omit<CampaignRecord, 'id' | 'createdAt' | 'sentCount' | 'deliveredCount' | 'readCount' | 'repliedCount' | 'failedCount' | 'creditsUsed' | 'progressPercent'>, executeImmediately: boolean) => CampaignRecord;
  simulateCampaignExecution: (campaignId: string) => void;
  deleteCampaign: (campaignId: string) => void;

  // Financial, Credits & Withdrawals
  simulateClientTopUp: (credits: number, amountIDR: number, paymentMethod: string) => void;
  requestProviderWithdrawal: (amountIDR: number, bankName: string, accountNumber: string, accountHolder: string, notes?: string) => void;
  processWithdrawalRequest: (withdrawalId: string, decision: 'Approved' | 'Rejected', notes?: string) => void;

  // Settings
  updateSettings: (partial: Partial<SystemSettingsState>) => void;
}

const BlastFlowContext = createContext<BlastFlowContextValue | undefined>(undefined);

function maskPhoneNumber(phone: string): string {
  const cleaned = phone.trim();
  if (cleaned.length < 8) return cleaned;
  const prefix = cleaned.slice(0, 7);
  const suffix = cleaned.slice(-4);
  return `${prefix}-••••-${suffix}`;
}

export const BlastFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_PERSISTED_STATE, ...parsed };
      }
    } catch {
      // Fallback to default
    }
    return DEFAULT_PERSISTED_STATE;
  });

  const [currentRole, setCurrentRole] = useState<DemoRole>(() => {
    const savedRole = localStorage.getItem(ROLE_STORAGE_KEY) as DemoRole | null;
    if (savedRole === 'admin' || savedRole === 'provider' || savedRole === 'client') {
      return savedRole;
    }
    return 'client';
  });

  const [dbSyncStatus, setDbSyncStatus] = useState<'synced' | 'syncing' | 'local'>('local');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const initialFetchDone = useRef(false);
  const syncTimeoutRef = useRef<number | null>(null);

  const addToast = (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Initial load from remote PHP/MySQL API if available
  useEffect(() => {
    if (initialFetchDone.current) return;
    initialFetchDone.current = true;

    fetch('/api/state', { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        if (!res.ok) throw new Error('API not available');
        return res.json();
      })
      .then((data) => {
        if (data && data.ok) {
          if (data.seeded && data.state) {
            setState((prev) => {
              const merged = { ...prev, ...data.state };
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
              return merged;
            });
            setDbSyncStatus('synced');
          } else {
            // Seed remote MySQL database with current state
            setDbSyncStatus('syncing');
            fetch('/api/state', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ state }),
            })
              .then((r) => r.json())
              .then((r) => {
                if (r?.ok) setDbSyncStatus('synced');
              })
              .catch(() => setDbSyncStatus('local'));
          }
        }
      })
      .catch(() => {
        setDbSyncStatus('local');
      });
  }, []);

  // Persist to localStorage and debounce sync to MySQL API
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }

    if (!initialFetchDone.current) return;
    if (syncTimeoutRef.current) {
      window.clearTimeout(syncTimeoutRef.current);
    }

    syncTimeoutRef.current = window.setTimeout(() => {
      fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.ok) {
            setDbSyncStatus('synced');
          }
        })
        .catch(() => {
          setDbSyncStatus('local');
        });
    }, 600);
  }, [state]);

  const switchRole = (role: DemoRole) => {
    setCurrentRole(role);
    localStorage.setItem(ROLE_STORAGE_KEY, role);
    const acc = DEMO_ACCOUNTS.find((a) => a.role === role) || DEMO_ACCOUNTS[0];
    addToast(
      `Switched to ${role === 'admin' ? 'Admin' : role === 'provider' ? 'WhatsApp Provider' : 'Client'} Role`,
      `Viewing dashboard as ${acc.name} (${acc.company})`,
      'info'
    );
  };

  const loginWithCredentials = (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const matched = DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === cleanEmail);
    if (!matched) {
      return {
        ok: false,
        message: 'Unrecognized demo email. Use admin@blastflow.demo, provider@blastflow.demo, or client@blastflow.demo.',
      };
    }
    if (password.trim() !== 'demo123') {
      return {
        ok: false,
        message: 'Invalid demo password. Please use demo123 for all prototype accounts.',
      };
    }
    setCurrentRole(matched.role);
    localStorage.setItem(ROLE_STORAGE_KEY, matched.role);
    addToast(`Welcome back, ${matched.name}`, `Authenticated as ${matched.title} (${matched.company})`, 'success');
    return { ok: true, role: matched.role };
  };

  const resetDemoData = async () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_PERSISTED_STATE);
    try {
      await fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: DEFAULT_PERSISTED_STATE }),
      });
      setDbSyncStatus('synced');
    } catch {
      setDbSyncStatus('local');
    }
    addToast('Prototype Data Reset', 'All demo records have been restored to their initial state.', 'info');
  };

  const toggleUserStatus = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== userId) return u;
        const nextStatus = u.status === 'Active' ? 'Suspended' : 'Active';
        addToast(
          `User ${nextStatus}`,
          `${u.name} (${u.company}) is now marked as ${nextStatus}.`,
          nextStatus === 'Active' ? 'success' : 'warning'
        );
        return { ...u, status: nextStatus };
      }),
    }));
  };

  const addUserRecord = (user: Omit<UserRecord, 'id' | 'joinedAt' | 'lastActive'>) => {
    const newUser: UserRecord = {
      ...user,
      id: `USR-${Math.floor(1011 + Math.random() * 8900)}`,
      joinedAt: new Date().toISOString().slice(0, 10),
      lastActive: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
    }));
    addToast('User Account Created', `${newUser.name} (${newUser.company}) added to platform directory.`, 'success');
  };

  const addWhatsAppAccount = (account: {
    phoneNumber: string;
    displayName: string;
    ownerRole: 'client' | 'provider';
    providerName: string;
    integrationType: WhatsAppAccount['integrationType'];
  }) => {
    const isProvider = account.ownerRole === 'provider';
    const newAcc: WhatsAppAccount = {
      id: `WA-${Math.floor(210 + Math.random() * 780)}`,
      phoneNumber: account.phoneNumber,
      maskedNumber: maskPhoneNumber(account.phoneNumber),
      displayName: account.displayName,
      ownerId: isProvider ? 'USR-1003' : 'USR-1001',
      ownerName: isProvider ? 'Hendra Wijaya' : 'Rizky Pratama',
      ownerCompany: isProvider ? 'IndoGateway Infrastructure' : 'PT Nusantara Retailindo',
      ownerRole: account.ownerRole,
      providerName: account.providerName,
      integrationType: account.integrationType,
      status: 'Connected',
      healthScore: 99,
      qualityRating: 'High (Tier 3)',
      dailyLimit: 25000,
      messagesSentToday: 0,
      totalMessagesSent: 0,
      earningsGeneratedIDR: 0,
      lastActive: 'Just now',
      connectedAt: new Date().toISOString().slice(0, 10),
      latencyMs: 94,
    };

    setState((prev) => ({
      ...prev,
      whatsappAccounts: [newAcc, ...prev.whatsappAccounts],
    }));
    addToast(
      'Simulated WhatsApp Node Connected',
      `${newAcc.displayName} (${newAcc.maskedNumber}) is now online and ready for campaigns.`,
      'success'
    );
  };

  const toggleWhatsAppStatus = (accountId: string) => {
    setState((prev) => ({
      ...prev,
      whatsappAccounts: prev.whatsappAccounts.map((wa) => {
        if (wa.id !== accountId) return wa;
        const nextStatus = wa.status === 'Connected' ? 'Disconnected' : 'Connected';
        addToast(
          `WhatsApp Account ${nextStatus}`,
          `${wa.displayName} (${wa.maskedNumber}) connection status changed to ${nextStatus}.`,
          nextStatus === 'Connected' ? 'success' : 'warning'
        );
        return {
          ...wa,
          status: nextStatus,
          healthScore: nextStatus === 'Connected' ? 97 : 60,
          latencyMs: nextStatus === 'Connected' ? 105 : 0,
          lastActive: 'Just now',
        };
      }),
    }));
  };

  const removeWhatsAppAccount = (accountId: string) => {
    const target = state.whatsappAccounts.find((w) => w.id === accountId);
    setState((prev) => ({
      ...prev,
      whatsappAccounts: prev.whatsappAccounts.filter((w) => w.id !== accountId),
    }));
    if (target) {
      addToast('WhatsApp Connection Removed', `${target.displayName} has been unlinked from the workspace.`, 'info');
    }
  };

  const addContact = (contact: Omit<ContactRecord, 'id' | 'createdAt' | 'lastContacted' | 'engagementScore'>) => {
    const newContact: ContactRecord = {
      ...contact,
      id: `CNT-${Math.floor(130 + Math.random() * 860)}`,
      engagementScore: 88,
      lastContacted: 'Never',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      contacts: [newContact, ...prev.contacts],
    }));
    addToast('Contact Added', `${newContact.name} (${newContact.phone}) saved to ${newContact.groupName}.`, 'success');
  };

  const updateContact = (updated: ContactRecord) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) => (c.id === updated.id ? updated : c)),
    }));
    addToast('Contact Updated', `Changes to ${updated.name} have been saved.`, 'success');
  };

  const deleteContact = (contactId: string) => {
    const target = state.contacts.find((c) => c.id === contactId);
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((c) => c.id !== contactId),
    }));
    if (target) {
      addToast('Contact Deleted', `${target.name} was removed from the contact database.`, 'info');
    }
  };

  const importContactsBatch = (
    newContacts: Omit<ContactRecord, 'id' | 'createdAt' | 'lastContacted' | 'engagementScore'>[]
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const created: ContactRecord[] = newContacts.map((c, idx) => ({
      ...c,
      id: `CNT-${Date.now().toString().slice(-4)}${idx}`,
      engagementScore: 85 + (idx % 12),
      lastContacted: 'Never',
      createdAt: today,
    }));

    setState((prev) => ({
      ...prev,
      contacts: [...created, ...prev.contacts],
    }));
    addToast(
      'CSV Contacts Imported',
      `Successfully imported ${created.length} contacts into your centralized database.`,
      'success'
    );
  };

  const deduplicateContacts = (): number => {
    const seenPhones = new Set<string>();
    const unique: ContactRecord[] = [];
    let removedCount = 0;

    for (const c of state.contacts) {
      const normalizedPhone = c.phone.replace(/[^0-9]/g, '');
      if (seenPhones.has(normalizedPhone)) {
        removedCount++;
      } else {
        seenPhones.add(normalizedPhone);
        unique.push(c);
      }
    }

    if (removedCount > 0) {
      setState((prev) => ({
        ...prev,
        contacts: unique,
        databases: prev.databases.map((db) => ({
          ...db,
          duplicatesDetected: 0,
          status: 'Synced',
        })),
      }));
      addToast(
        'Deduplication Complete',
        `Merged and removed ${removedCount} duplicate phone record(s) across contact databases.`,
        'success'
      );
    } else {
      addToast('Database Clean', 'No duplicate phone numbers or email records were found.', 'info');
    }
    return removedCount;
  };

  const addContactGroup = (name: string, description: string, color: string) => {
    const newGroup: ContactGroup = {
      id: `GRP-0${state.groups.length + 1}`,
      name,
      description,
      contactCount: 0,
      color,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      groups: [...prev.groups, newGroup],
    }));
    addToast('Audience Segment Created', `Group "${name}" is now available for campaign targeting.`, 'success');
  };

  const addTemplate = (template: Omit<MessageTemplate, 'id' | 'usageCount' | 'updatedAt'>) => {
    const newTpl: MessageTemplate = {
      ...template,
      id: `TPL-0${state.templates.length + 1}`,
      usageCount: 0,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      templates: [newTpl, ...prev.templates],
    }));
    addToast('Message Template Saved', `"${newTpl.name}" has been added to your template library.`, 'success');
  };

  const updateTemplate = (template: MessageTemplate) => {
    setState((prev) => ({
      ...prev,
      templates: prev.templates.map((t) =>
        t.id === template.id ? { ...template, updatedAt: new Date().toISOString().slice(0, 10) } : t
      ),
    }));
    addToast('Template Updated', `Changes to "${template.name}" have been saved.`, 'success');
  };

  const deleteTemplate = (templateId: string) => {
    const target = state.templates.find((t) => t.id === templateId);
    setState((prev) => ({
      ...prev,
      templates: prev.templates.filter((t) => t.id !== templateId),
    }));
    if (target) {
      addToast('Template Deleted', `"${target.name}" was removed from the template library.`, 'info');
    }
  };

  const simulateCampaignExecution = (campaignId: string) => {
    const target = state.campaigns.find((c) => c.id === campaignId);
    if (!target) return;

    addToast(
      'Campaign Simulation Started',
      `Simulating batch delivery for "${target.name}" (${target.totalRecipients.toLocaleString()} recipients)...`,
      'info'
    );

    // Step 1: Set to Processing at 18%
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) => {
        if (c.id !== campaignId) return c;
        const sent = Math.round(c.totalRecipients * 0.18);
        return {
          ...c,
          status: 'Processing',
          progressPercent: 18,
          sentCount: sent,
          deliveredCount: Math.round(sent * 0.98),
          readCount: Math.round(sent * 0.72),
          repliedCount: Math.round(sent * 0.12),
          failedCount: Math.max(0, sent - Math.round(sent * 0.98)),
        };
      }),
    }));

    // Step 2: 58% after 1.1s
    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) => {
          if (c.id !== campaignId) return c;
          const sent = Math.round(c.totalRecipients * 0.58);
          return {
            ...c,
            status: 'Processing',
            progressPercent: 58,
            sentCount: sent,
            deliveredCount: Math.round(sent * 0.986),
            readCount: Math.round(sent * 0.78),
            repliedCount: Math.round(sent * 0.14),
            failedCount: Math.max(0, sent - Math.round(sent * 0.986)),
          };
        }),
      }));
    }, 1100);

    // Step 3: 100% Completed after 2.4s
    window.setTimeout(() => {
      setState((prev) => {
        const cmp = prev.campaigns.find((c) => c.id === campaignId);
        if (!cmp) return prev;
        const total = cmp.totalRecipients;
        const delivered = Math.round(total * 0.988);
        const failed = total - delivered;
        const read = Math.round(delivered * 0.86);
        const replied = Math.round(delivered * 0.17);
        const creditsToDeduct = cmp.creditsUsed === 0 ? cmp.estimatedCredits : 0;

        const usageTrx: TransactionRecord = {
          id: `TRX-${Math.floor(5020 + Math.random() * 4900)}`,
          reference: `USG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${cmp.id.slice(-3)}`,
          userId: 'USR-1001',
          userName: cmp.ownerName,
          company: cmp.ownerCompany,
          userRole: 'client',
          type: 'Campaign Usage',
          credits: -cmp.estimatedCredits,
          amountIDR: cmp.estimatedCredits * prev.settings.creditPriceIDR,
          paymentMethod: 'Credit Balance',
          status: 'Completed',
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
          description: `Simulated Campaign: ${cmp.name}`,
        };

        return {
          ...prev,
          clientCredits: Math.max(0, prev.clientCredits - creditsToDeduct),
          transactions: creditsToDeduct > 0 ? [usageTrx, ...prev.transactions] : prev.transactions,
          campaigns: prev.campaigns.map((c) =>
            c.id === campaignId
              ? {
                  ...c,
                  status: 'Completed',
                  progressPercent: 100,
                  sentCount: total,
                  deliveredCount: delivered,
                  readCount: read,
                  repliedCount: replied,
                  failedCount: failed,
                  creditsUsed: cmp.estimatedCredits,
                }
              : c
          ),
        };
      });

      addToast(
        'Simulated Campaign Completed',
        `"${target.name}" finished with 98.8% simulated delivery rate.`,
        'success'
      );
    }, 2400);
  };

  const createCampaign = (
    campaignInput: Omit<
      CampaignRecord,
      | 'id'
      | 'createdAt'
      | 'sentCount'
      | 'deliveredCount'
      | 'readCount'
      | 'repliedCount'
      | 'failedCount'
      | 'creditsUsed'
      | 'progressPercent'
    >,
    executeImmediately: boolean
  ): CampaignRecord => {
    const newId = `CMP-${Math.floor(910 + Math.random() * 890)}`;
    const newCampaign: CampaignRecord = {
      ...campaignInput,
      id: newId,
      sentCount: 0,
      deliveredCount: 0,
      readCount: 0,
      repliedCount: 0,
      failedCount: 0,
      creditsUsed: 0,
      progressPercent: 0,
      status: executeImmediately ? 'Processing' : campaignInput.status,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      campaigns: [newCampaign, ...prev.campaigns],
    }));

    if (executeImmediately) {
      window.setTimeout(() => {
        simulateCampaignExecution(newId);
      }, 150);
    } else {
      addToast(
        `Campaign ${newCampaign.status}`,
        `"${newCampaign.name}" has been saved for ${newCampaign.scheduledDate} at ${newCampaign.scheduledTime}.`,
        'success'
      );
    }

    return newCampaign;
  };

  const deleteCampaign = (campaignId: string) => {
    const target = state.campaigns.find((c) => c.id === campaignId);
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.filter((c) => c.id !== campaignId),
    }));
    if (target) {
      addToast('Campaign Removed', `"${target.name}" has been deleted.`, 'info');
    }
  };

  const simulateClientTopUp = (credits: number, amountIDR: number, paymentMethod: string) => {
    const newTrx: TransactionRecord = {
      id: `TRX-${Math.floor(5100 + Math.random() * 4800)}`,
      reference: `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: 'USR-1001',
      userName: 'Rizky Pratama',
      company: 'PT Nusantara Retailindo',
      userRole: 'client',
      type: 'Top-Up',
      credits,
      amountIDR,
      paymentMethod,
      status: 'Completed',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      description: `Credit Top-Up (${credits.toLocaleString()} Messaging Credits)`,
    };

    setState((prev) => ({
      ...prev,
      clientCredits: prev.clientCredits + credits,
      users: prev.users.map((u) =>
        u.id === 'USR-1001'
          ? { ...u, credits: u.credits + credits, totalSpentIDR: u.totalSpentIDR + amountIDR }
          : u
      ),
      transactions: [newTrx, ...prev.transactions],
    }));

    addToast(
      'Simulated Top-Up Successful',
      `${credits.toLocaleString()} credits added via ${paymentMethod} (${newTrx.reference}).`,
      'success'
    );
  };

  const requestProviderWithdrawal = (
    amountIDR: number,
    bankName: string,
    accountNumber: string,
    accountHolder: string,
    notes?: string
  ) => {
    const newWd: WithdrawalRecord = {
      id: `WD-${Math.floor(310 + Math.random() * 680)}`,
      reference: `WDR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 899)}`,
      providerId: 'USR-1003',
      providerName: 'Hendra Wijaya (IndoGateway Infrastructure)',
      amountIDR,
      bankName,
      accountNumber,
      accountHolder,
      status: 'Pending',
      requestedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      notes: notes || 'Simulated provider payout request',
    };

    setState((prev) => ({
      ...prev,
      providerAvailableBalanceIDR: Math.max(0, prev.providerAvailableBalanceIDR - amountIDR),
      withdrawals: [newWd, ...prev.withdrawals],
    }));

    addToast(
      'Withdrawal Request Submitted',
      `Request ${newWd.reference} for Rp ${amountIDR.toLocaleString('id-ID')} is now Pending admin approval.`,
      'success'
    );
  };

  const processWithdrawalRequest = (
    withdrawalId: string,
    decision: 'Approved' | 'Rejected',
    notes?: string
  ) => {
    const target = state.withdrawals.find((w) => w.id === withdrawalId);
    if (!target) return;

    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');

    setState((prev) => {
      const refundAmount =
        decision === 'Rejected' && target.status === 'Pending' ? target.amountIDR : 0;

      const payoutTrx: TransactionRecord | null =
        decision === 'Approved'
          ? {
              id: `TRX-${Math.floor(5200 + Math.random() * 4500)}`,
              reference: target.reference.replace('WDR-', 'PAY-'),
              userId: target.providerId,
              userName: 'Hendra Wijaya',
              company: 'IndoGateway Infrastructure',
              userRole: 'provider',
              type: 'Provider Payout',
              credits: 0,
              amountIDR: target.amountIDR,
              paymentMethod: `${target.bankName} Settlement`,
              status: 'Completed',
              createdAt: nowStr,
              description: `Approved Provider Withdrawal (${target.reference})`,
            }
          : null;

      return {
        ...prev,
        providerAvailableBalanceIDR: prev.providerAvailableBalanceIDR + refundAmount,
        transactions: payoutTrx ? [payoutTrx, ...prev.transactions] : prev.transactions,
        withdrawals: prev.withdrawals.map((w) =>
          w.id === withdrawalId
            ? {
                ...w,
                status: decision,
                processedAt: nowStr,
                notes:
                  notes ||
                  (decision === 'Approved'
                    ? 'Approved & settled via Admin Financial Console'
                    : 'Rejected by Admin Financial Review'),
              }
            : w
        ),
      };
    });

    addToast(
      `Withdrawal ${decision}`,
      `${target.reference} (Rp ${target.amountIDR.toLocaleString('id-ID')}) has been ${decision.toLowerCase()}.`,
      decision === 'Approved' ? 'success' : 'warning'
    );
  };

  const updateSettings = (partial: Partial<SystemSettingsState>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
    addToast('Configuration Saved', 'Platform settings have been updated.', 'success');
  };

  const currentAccount = DEMO_ACCOUNTS.find((a) => a.role === currentRole) || DEMO_ACCOUNTS[0];

  return (
    <BlastFlowContext.Provider
      value={{
        ...state,
        currentRole,
        currentAccount,
        dbSyncStatus,
        toasts,
        addToast,
        dismissToast,
        switchRole,
        loginWithCredentials,
        resetDemoData,
        toggleUserStatus,
        addUserRecord,
        addWhatsAppAccount,
        toggleWhatsAppStatus,
        removeWhatsAppAccount,
        addContact,
        updateContact,
        deleteContact,
        importContactsBatch,
        deduplicateContacts,
        addContactGroup,
        addTemplate,
        updateTemplate,
        deleteTemplate,
        createCampaign,
        simulateCampaignExecution,
        deleteCampaign,
        simulateClientTopUp,
        requestProviderWithdrawal,
        processWithdrawalRequest,
        updateSettings,
      }}
    >
      {children}
    </BlastFlowContext.Provider>
  );
};

export const useBlastFlow = (): BlastFlowContextValue => {
  const ctx = useContext(BlastFlowContext);
  if (!ctx) {
    throw new Error('useBlastFlow must be used within a BlastFlowProvider');
  }
  return ctx;
};

