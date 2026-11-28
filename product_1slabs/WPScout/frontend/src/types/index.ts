export interface UserProfile {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: string;
  workspace: string;
  last_login_at?: string | null;
}

export interface DashboardStatistics {
  total_domains: number;
  wordpress_websites: number;
  non_wordpress_websites: number;
  pending_analysis: number;
  successfully_analyzed: number;
  potential_security_findings: number;
  technology_distribution: { name: string; count: number }[];
}

export interface ActivitySeriesPoint {
  date: string;
  full_date: string;
  discovered: number;
  wordpress: number;
  non_wordpress: number;
}

export interface PluginRecord {
  slug: string;
  name: string;
  version?: string | null;
  evidence?: string;
}

export interface EvidenceRecord {
  indicator: string;
  source: string;
  value: string;
  confidence_weight: number;
  confirmed: boolean;
}

export interface TechnologyRecord {
  id?: number;
  domain_id?: number;
  domain?: string;
  name: string;
  category: string;
  version?: string | null;
  confidence: string;
  is_confirmed: boolean;
  evidence: string;
  detected_at?: string | null;
}

export interface SecurityFindingRecord {
  id: number;
  domain_id?: number;
  domain?: string;
  assessment_run_id?: number | null;
  finding_type: string;
  title: string;
  cve_id?: string | null;
  affected_component: string;
  detected_version?: string | null;
  affected_version_range?: string | null;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational' | 'Unknown';
  description: string;
  potential_impact?: string | null;
  remediation: string;
  reference_url?: string | null;
  evidence?: string | null;
  finding_status?: 'Open' | 'Validated' | 'Mitigated' | 'Accepted Risk' | string;
  is_confirmed_match: boolean;
  detected_at?: string | null;
}

export interface LoginEndpointRecord {
  id: number;
  domain_id: number;
  website_url: string;
  endpoint_path: string;
  login_url: string;
  http_status?: number | null;
  redirect_destination?: string | null;
  https_status: boolean;
  is_available: boolean;
  markers: string[];
  error_message?: string | null;
  detected_at?: string | null;
}

export interface WebsiteAuthorizationRecord {
  id: number;
  domain_id: number;
  domain: string;
  owner_reference: string;
  verification_method: string;
  verification_token: string;
  verification_status:
    | 'Pending Verification'
    | 'Verified Ownership'
    | 'Authorized by Client'
    | 'Authorization Expired'
    | 'Not Authorized';
  verified_by_user_id?: number | null;
  verification_file_name?: string | null;
  authorization_notes?: string | null;
  verified_at?: string | null;
  expires_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  is_active: boolean;
}

export interface EncryptedCredentialRecord {
  id: number;
  domain_id: number;
  domain?: string | null;
  authorization_id?: number | null;
  website_url: string;
  login_url: string;
  username: string;
  password_masked: string;
  has_encrypted_secret: boolean;
  encryption_algorithm: string;
  auth_type: string;
  account_role: string;
  account_description?: string | null;
  credential_owner: string;
  created_at?: string | null;
  last_verified_at?: string | null;
  rotated_at?: string | null;
  updated_at?: string | null;
}

export interface WebsiteConnectionRecord {
  id: number;
  domain_id: number;
  domain?: string | null;
  credential_id?: number | null;
  website_url: string;
  integration_method: string;
  connection_status: 'Verified' | 'Failed' | 'Pending' | 'Unauthorized';
  authenticated_username?: string | null;
  verified_role?: string | null;
  available_permissions: string[];
  last_verified_at?: string | null;
  error_message?: string | null;
  created_at?: string | null;
}

export interface WordPressAccountRecord {
  id: number;
  domain_id: number;
  domain?: string | null;
  connection_id?: number | null;
  wp_user_id?: number | null;
  username: string;
  email: string;
  display_name: string;
  role: string;
  description?: string | null;
  provisioning_status: string;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface AccessAuditLogRecord {
  id: number;
  user_id?: number | null;
  username?: string;
  domain_id?: number | null;
  domain?: string;
  action: string;
  result: string;
  metadata: Record<string, any>;
  created_at?: string | null;
}

export interface CredentialAccessLogRecord {
  id: number;
  credential_id?: number | null;
  user_id?: number | null;
  username?: string;
  domain_id?: number | null;
  domain?: string;
  access_type: string;
  status: string;
  reason?: string | null;
  ip_address?: string | null;
  created_at?: string | null;
}

export interface AccessAuditTableRow {
  domain_id: number;
  domain: string;
  website_url: string;
  wp_status: string;
  login_url?: string | null;
  authorization_id?: number | null;
  authorization_status: string;
  login_page_status: string;
  login_available: boolean;
  connection_id?: number | null;
  connection_status: string;
  verified_username?: string | null;
  account_role?: string | null;
  last_verified?: string | null;
  credentials_count: number;
  accounts_count: number;
  security_risk: string;
  security_findings_count: number;
}

export interface DomainSummary {
  id: number;
  domain: string;
  title: string;
  description?: string | null;
  http_status?: number | null;
  final_url?: string | null;
  https_available: boolean;
  https_enforced: boolean;
  response_time_ms?: number | null;
  wp_status: 'WordPress' | 'Non-WordPress' | 'Unknown' | 'Pending' | 'Failed';
  detection_confidence: 'High Confidence' | 'Medium Confidence' | 'Low Confidence' | 'Not Detected' | 'Unknown';
  confidence_score: number;
  wp_version?: string | null;
  theme_name?: string | null;
  theme_version?: string | null;
  plugins: PluginRecord[];
  server_tech: string;
  php_version?: string | null;
  cms_name?: string | null;
  technologies_preview?: string[];
  technologies_count?: number;
  security_risk: 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational' | 'Unknown';
  security_findings_count: number;
  ownership_verified: boolean;
  verification_token?: string | null;
  verification_method?: string | null;
  discovery_task_id?: number | null;
  scan_error?: string | null;
  last_scanned_at?: string | null;
  created_at?: string | null;
}

export interface DomainDetail extends DomainSummary {
  raw_headers: Record<string, string>;
  security_headers: Record<string, { label: string; present: boolean; value?: string | null }>;
  evidence: EvidenceRecord[];
  technologies: TechnologyRecord[];
  security_findings: SecurityFindingRecord[];
}

export interface DiscoveryTaskRecord {
  id: number;
  name: string;
  method: string;
  keyword?: string | null;
  query_string?: string | null;
  target_tld?: string | null;
  provider: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'partial';
  total_discovered: number;
  domains_queued: number;
  domains_analyzed: number;
  wordpress_count: number;
  failed_count: number;
  error_message?: string | null;
  created_at?: string | null;
  completed_at?: string | null;
}

export interface ActivityLogRecord {
  id: number;
  event_type: string;
  title: string;
  details?: string | null;
  status: 'success' | 'info' | 'warning' | 'error';
  created_at?: string | null;
}

export interface AssessmentRunRecord {
  id: number;
  domain_id: number;
  domain?: string | null;
  scan_mode: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  progress_pct: number;
  current_step: string;
  checks_executed: string[];
  total_findings: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  info_count: number;
  overall_risk: string;
  wp_version_snapshot?: string | null;
  server_info_snapshot?: string | null;
  error_message?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
  created_at?: string | null;
}

export interface AssessmentTargetRecord {
  domain_id: number;
  domain: string;
  website_url: string;
  wp_status: string;
  wp_version?: string | null;
  server_info?: string | null;
  php_version?: string | null;
  theme_name?: string | null;
  theme_version?: string | null;
  plugins: PluginRecord[];
  authorization_status: string;
  is_authorized: boolean;
  authorization_expires_at?: string | null;
  security_risk: string;
  security_findings_count: number;
  assessment_history_count: number;
  last_assessment_run?: AssessmentRunRecord | null;
  last_scanned_at?: string | null;
  workflow_stage: string;
}

export interface SandboxEnvironmentRecord {
  id: number;
  name: string;
  sandbox_url: string;
  wp_version?: string | null;
  status: string;
  is_real_wp: boolean;
  config_flags: {
    allow_rest_users: boolean;
    allow_xmlrpc: boolean;
    expose_readme: boolean;
    enforce_security_headers: boolean;
  };
  test_accounts: {
    role: string;
    username: string;
    email: string;
    configured: boolean;
  }[];
  last_reset_at?: string | null;
  updated_at?: string | null;
}

export interface ValidationTestCatalogItem {
  key: string;
  name: string;
  category: string;
  tested_role: string;
  severity: string;
  description: string;
}

export interface ValidationRunRecord {
  id: number;
  sandbox_id: number;
  domain_id?: number | null;
  domain?: string | null;
  security_finding_id?: number | null;
  test_case_key: string;
  test_case_name: string;
  category: string;
  tested_role: string;
  status: 'Validated' | 'Mitigated' | 'Failed' | 'Error' | string;
  exploitable: boolean;
  severity: string;
  impact_summary: string;
  technical_evidence: Record<string, any>;
  remediation_verified: boolean;
  executed_at?: string | null;
}

export interface PublishingCapabilities {
  can_create_draft: boolean;
  can_submit_pending: boolean;
  can_schedule: boolean;
  can_publish_directly: boolean;
  can_edit_others_posts: boolean;
  supported_modes: string[];
}

export interface WordPressConnectionFullRecord extends WebsiteConnectionRecord {
  authorization_status?: string;
  website_name?: string | null;
  granted_permissions?: string[];
  publishing_capabilities?: PublishingCapabilities;
  last_synced_at?: string | null;
}

export interface BacklinkCampaignRecord {
  id: number;
  name: string;
  domain_id: number;
  domain?: string | null;
  connection_id?: number | null;
  target_url: string;
  anchor_text: string;
  placement_type: 'contextual' | 'editorial' | 'resource_page' | 'article_reference' | string;
  rel_attribute: 'dofollow' | 'nofollow' | 'sponsored' | 'ugc' | string;
  article_title: string;
  target_keywords?: string | null;
  article_content: string;
  category_name?: string | null;
  publish_mode: 'draft' | 'pending' | 'future' | 'publish' | string;
  scheduled_at?: string | null;
  editorial_approved: boolean;
  approved_at?: string | null;
  relevance_score: number;
  relevance_notes?: string | null;
  preview_html?: string;
  validation?: {
    valid: boolean;
    issues: string[];
    warnings: string[];
    word_count: number;
  };
  status: string;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface PublicationJobRecord {
  id: number;
  campaign_id: number;
  campaign_name?: string | null;
  domain_id: number;
  domain?: string | null;
  connection_id?: number | null;
  requested_mode: string;
  validation_passed: boolean;
  validation_report: Record<string, any>;
  preview_html?: string | null;
  wp_post_id?: number | null;
  published_url?: string | null;
  wp_post_status?: string | null;
  verification_status: string;
  http_status?: number | null;
  error_message?: string | null;
  retry_count: number;
  published_at?: string | null;
  verified_at?: string | null;
  created_at?: string | null;
}

export interface BacklinkMonitorRecord {
  id: number;
  campaign_id: number;
  campaign_name?: string | null;
  publication_job_id?: number | null;
  domain_id: number;
  domain?: string | null;
  source_url: string;
  destination_url: string;
  anchor_text: string;
  http_status?: number | null;
  link_status: string;
  rel_attribute?: string | null;
  indexability_status: string;
  publication_status: string;
  first_detected_at?: string | null;
  last_checked_at?: string | null;
  created_at?: string | null;
}

export interface BacklinkCheckLogRecord {
  id: number;
  http_status?: number | null;
  link_status: string;
  rel_attribute?: string | null;
  indexability_status?: string | null;
  anchor_found: boolean;
  change_note?: string | null;
  response_time_ms?: number | null;
  checked_at?: string | null;
}

export interface UnifiedActivityLogItem {
  id: string;
  source: string;
  module: string;
  action: string;
  title: string;
  details?: string | null;
  actor: string;
  domain_id?: number | null;
  domain?: string | null;
  status: string;
  created_at?: string | null;
}

