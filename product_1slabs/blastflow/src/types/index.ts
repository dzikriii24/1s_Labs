export type DemoRole = 'admin' | 'provider' | 'client';

export interface DemoAccount {
  email: string;
  password: string;
  role: DemoRole;
  name: string;
  title: string;
  company: string;
  avatarInitials: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  company: string;
  role: DemoRole;
  status: 'Active' | 'Suspended';
  plan: 'Starter' | 'Professional' | 'Business' | 'Provider Node' | 'System Admin';
  credits: number;
  totalCampaigns: number;
  connectedAccounts: number;
  totalSpentIDR: number;
  phone: string;
  joinedAt: string;
  lastActive: string;
}

export interface WhatsAppAccount {
  id: string;
  phoneNumber: string;
  maskedNumber: string;
  displayName: string;
  ownerId: string;
  ownerName: string;
  ownerCompany: string;
  ownerRole: 'client' | 'provider';
  providerName: string;
  integrationType: 'WhatsApp Business Platform (Cloud API)' | 'Provider Hosted Gateway';
  status: 'Connected' | 'Reconnecting' | 'Disconnected';
  healthScore: number;
  qualityRating: 'High (Tier 3)' | 'Medium (Tier 2)' | 'Standard (Tier 1)';
  dailyLimit: number;
  messagesSentToday: number;
  totalMessagesSent: number;
  earningsGeneratedIDR: number;
  lastActive: string;
  connectedAt: string;
  latencyMs: number;
}

export interface ContactGroup {
  id: string;
  name: string;
  description: string;
  contactCount: number;
  color: string;
  createdAt: string;
}

export interface ContactDatabaseInfo {
  id: string;
  name: string;
  ownerCompany: string;
  totalContacts: number;
  verifiedContacts: number;
  duplicatesDetected: number;
  source: 'CSV Upload' | 'CRM Webhook' | 'Web Opt-In Form' | 'Enterprise ERP';
  storageSizeMB: number;
  lastSynced: string;
  status: 'Synced' | 'Indexing' | 'Needs Cleanup';
}

export interface ContactRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  city: string;
  databaseId: string;
  groupId: string;
  groupName: string;
  tags: string[];
  source: 'CSV Import' | 'Manual Entry' | 'CRM Sync' | 'Web Opt-In';
  optInStatus: 'Opted-In' | 'Pending' | 'Unsubscribed';
  engagementScore: number;
  lastContacted: string;
  createdAt: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  category: 'Marketing' | 'Utility' | 'Authentication' | 'Seasonal Promo' | 'Customer Retention';
  content: string;
  variables: string[];
  headerText?: string;
  footerText?: string;
  ctaText?: string;
  approvalStatus: 'Approved' | 'Pending Review';
  usageCount: number;
  updatedAt: string;
}

export type CampaignStatus = 'Draft' | 'Scheduled' | 'Processing' | 'Completed' | 'Failed';

export interface CampaignRecord {
  id: string;
  name: string;
  description: string;
  category: 'Promotional' | 'Announcement' | 'Product Launch' | 'Customer Retention' | 'Transactional';
  type: 'Broadcast' | 'Segmented' | 'Automated Schedule';
  ownerName: string;
  ownerCompany: string;
  databaseId: string;
  databaseName: string;
  targetGroupId: string;
  targetGroupName: string;
  whatsappAccountId: string;
  whatsappAccountNumber: string;
  templateId: string;
  messageContent: string;
  totalRecipients: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  repliedCount: number;
  failedCount: number;
  status: CampaignStatus;
  scheduledDate: string;
  scheduledTime: string;
  sendingLimitPerMinute: number;
  estimatedCredits: number;
  creditsUsed: number;
  progressPercent: number;
  createdAt: string;
}

export interface TransactionRecord {
  id: string;
  reference: string;
  userId: string;
  userName: string;
  company: string;
  userRole: DemoRole;
  type: 'Top-Up' | 'Campaign Usage' | 'Provider Payout' | 'Bonus Credit';
  credits: number;
  amountIDR: number;
  paymentMethod: string;
  status: 'Completed' | 'Pending' | 'Failed';
  createdAt: string;
  description: string;
}

export interface WithdrawalRecord {
  id: string;
  reference: string;
  providerId: string;
  providerName: string;
  amountIDR: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
  processedAt?: string;
  notes?: string;
}

export interface SystemSettingsState {
  creditPriceIDR: number;
  costPerMessageCredits: number;
  minimumTopUpCredits: number;
  minimumWithdrawalIDR: number;
  providerRevenueSharePercent: number;
  maxMessagesPerMinute: number;
  autoDeduplicateOnImport: boolean;
  strictOptInEnforcement: boolean;
  webhookRetryAttempts: number;
  emailNotifications: boolean;
  whatsappAlerts: boolean;
  dailyDigestReport: boolean;
  maintenanceMode: boolean;
  clientProfile: {
    fullName: string;
    email: string;
    phone: string;
    companyName: string;
    industry: string;
    website: string;
    address: string;
    webhookEndpoint: string;
    apiKeyMasked: string;
  };
  providerProfile: {
    fullName: string;
    email: string;
    phone: string;
    nodeClusterRegion: string;
    bankName: string;
    bankAccountNumber: string;
    bankAccountHolder: string;
    autoPayoutEnabled: boolean;
    twoFactorEnabled: boolean;
  };
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

