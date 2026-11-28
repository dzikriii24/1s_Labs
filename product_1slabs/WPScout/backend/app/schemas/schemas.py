from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    username: str
    password: str


class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8)


class ProfileUpdateRequest(BaseModel):
    full_name: str
    email: str
    workspace: str


class DiscoveryQueryPreviewRequest(BaseModel):
    method: str = "keyword"  # keyword | query_builder
    keyword: Optional[str] = ""
    operator: Optional[str] = ""
    target_tld: Optional[str] = ""
    excluded_keywords: Optional[str] = ""
    custom_query: Optional[str] = ""
    provider: str = "crt_sh"


class DiscoveryStartRequest(BaseModel):
    name: Optional[str] = None
    method: str = "keyword"  # keyword | query_builder
    keyword: Optional[str] = ""
    operator: Optional[str] = ""
    target_tld: Optional[str] = ""
    excluded_keywords: Optional[str] = ""
    custom_query: Optional[str] = ""
    provider: str = "crt_sh"  # crt_sh | google_cse | bing_api | brave_api
    max_domains: int = Field(default=25, ge=1, le=500)
    max_results: int = Field(default=50, ge=1, le=500)
    request_delay_ms: int = Field(default=400, ge=100, le=10000)
    retry_attempts: int = Field(default=2, ge=0, le=5)
    timeout_seconds: int = Field(default=12, ge=3, le=60)
    auto_analyze: bool = True


class DomainImportRequest(BaseModel):
    name: Optional[str] = "Domain Import Batch"
    raw_text: str
    source_type: str = "manual"  # manual | txt | csv | bulk
    auto_analyze: bool = True
    request_delay_ms: int = Field(default=300, ge=100, le=10000)
    timeout_seconds: int = Field(default=12, ge=3, le=60)


class BulkDomainActionRequest(BaseModel):
    domain_ids: List[int]


class OwnershipVerificationRequest(BaseModel):
    mode: str = "live_check"  # live_check | authorized_acknowledgement
    authorization_note: Optional[str] = None


class ExportCsvRequest(BaseModel):
    export_type: str = "all_domains"  # all_domains | wordpress_only | non_wordpress | selected_domains | security_findings | technology_inventory
    domain_ids: Optional[List[int]] = None
    columns: Optional[List[str]] = None
    preview_only: bool = False


class SettingsUpdateRequest(BaseModel):
    settings: Dict[str, Any]


# =============================================================================
# ACCESS INTELLIGENCE SCHEMAS
# =============================================================================

class AuthorizationCreateRequest(BaseModel):
    domain_id: int
    owner_reference: str = Field(..., min_length=2, max_length=255)
    verification_method: str = "DNS TXT"  # DNS TXT | Verification File | Admin Approval
    expires_in_days: int = Field(default=90, ge=1, le=730)
    authorization_notes: Optional[str] = None


class AuthorizationVerifyRequest(BaseModel):
    mode: str = "auto"  # auto | dns_txt | verification_file | admin_approval
    expires_in_days: Optional[int] = Field(default=None, ge=1, le=730)
    authorization_notes: Optional[str] = None


class CredentialCreateRequest(BaseModel):
    domain_id: int
    website_url: Optional[str] = None
    login_url: Optional[str] = None
    username: str = Field(..., min_length=1, max_length=128)
    password: str = Field(..., min_length=1, max_length=512)
    auth_type: str = "application_password"  # application_password | wordpress_login
    account_role: str = "subscriber"
    account_description: Optional[str] = None
    credential_owner: str = Field(..., min_length=2, max_length=128)


class CredentialUpdateRequest(BaseModel):
    login_url: Optional[str] = None
    username: Optional[str] = None
    password: Optional[str] = None  # Provided when rotating credential
    auth_type: Optional[str] = None
    account_role: Optional[str] = None
    account_description: Optional[str] = None
    credential_owner: Optional[str] = None


class CredentialRevealRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    reason: Optional[str] = None


class ConnectionVerifyRequest(BaseModel):
    domain_id: int
    credential_id: int
    integration_method: Optional[str] = None  # wp_rest_app_password | wp_cookie_auth


class AccountCreateRequest(BaseModel):
    username: str = Field(..., min_length=2, max_length=60)
    email: str = Field(..., min_length=5, max_length=160)
    display_name: str = Field(..., min_length=1, max_length=160)
    requested_role: str = "subscriber"  # Lowest privilege default
    description: Optional[str] = None
    connection_id: Optional[int] = None
    confirm_creation: bool = False
    confirm_admin_privilege: bool = False


class AccountRoleUpdateRequest(BaseModel):
    role: str
    confirm_admin_privilege: bool = False


class AccessAuditRunRequest(BaseModel):
    domain_id: Optional[int] = None
    domain_ids: Optional[List[int]] = None


class SecretHandoverCreateRequest(BaseModel):
    recipient_label: str = Field(..., min_length=2, max_length=128)
    expires_in_minutes: int = Field(default=60, ge=5, le=10080)
    max_views: int = Field(default=1, ge=1, le=5)
    current_password: str = Field(..., min_length=1)
    one_time_secret: Optional[str] = None  # Used for newly provisioned accounts where plaintext isn't stored in vault


class SecretHandoverRedeemRequest(BaseModel):
    current_password: str = Field(..., min_length=1)


# =============================================================================
# VULNERABILITY ASSESSMENT, VALIDATION LAB & AUTHORIZED BACKLINK AUTOMATION
# =============================================================================

class AssessmentRunCreateRequest(BaseModel):
    domain_id: int
    scan_mode: str = "authorized_deep"  # authorized_deep | passive_posture
    timeout_seconds: int = Field(default=12, ge=3, le=45)
    retry_attempts: int = Field(default=1, ge=0, le=3)
    confirm_authorized: bool = False


class FindingStatusUpdateRequest(BaseModel):
    finding_status: str  # Open | Validated | Mitigated | Accepted Risk


class SandboxConfigUpdateRequest(BaseModel):
    name: Optional[str] = None
    sandbox_url: Optional[str] = None
    allow_rest_users: Optional[bool] = None
    allow_xmlrpc: Optional[bool] = None
    expose_readme: Optional[bool] = None
    enforce_security_headers: Optional[bool] = None


class SandboxResetRequest(BaseModel):
    confirm_reset: bool = False


class ValidationRunExecuteRequest(BaseModel):
    test_case_keys: Optional[List[str]] = None
    domain_id: Optional[int] = None
    security_finding_id: Optional[int] = None


class WordPressConnectionOnboardRequest(BaseModel):
    domain_id: int
    website_url: Optional[str] = None
    username: str = Field(..., min_length=1, max_length=128)
    application_password: str = Field(..., min_length=1, max_length=512)
    account_role: str = "editor"
    credential_owner: str = "1sLabs SEO & Publishing Ops"
    integration_method: str = "wp_rest_app_password"


class BacklinkCampaignCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    domain_id: int
    connection_id: Optional[int] = None
    target_url: str = Field(..., min_length=8, max_length=512)
    anchor_text: str = Field(..., min_length=2, max_length=255)
    placement_type: str = "contextual"  # contextual | editorial | resource_page | article_reference
    rel_attribute: str = "dofollow"  # dofollow | nofollow | sponsored | ugc
    article_title: str = Field(..., min_length=4, max_length=300)
    target_keywords: Optional[str] = None
    article_content: str = Field(..., min_length=30)
    category_name: Optional[str] = None
    publish_mode: str = "draft"  # draft | pending | future | publish
    scheduled_at: Optional[str] = None
    editorial_approved: bool = False


class BacklinkCampaignUpdateRequest(BaseModel):
    name: Optional[str] = None
    connection_id: Optional[int] = None
    target_url: Optional[str] = None
    anchor_text: Optional[str] = None
    placement_type: Optional[str] = None
    rel_attribute: Optional[str] = None
    article_title: Optional[str] = None
    target_keywords: Optional[str] = None
    article_content: Optional[str] = None
    category_name: Optional[str] = None
    publish_mode: Optional[str] = None
    scheduled_at: Optional[str] = None
    editorial_approved: Optional[bool] = None


class PublishExecuteRequest(BaseModel):
    campaign_id: int
    publish_mode: Optional[str] = None  # override campaign mode if allowed
    scheduled_at: Optional[str] = None
    confirm_publish: bool = False
    editorial_approved: Optional[bool] = None


class BacklinkMonitorCreateRequest(BaseModel):
    domain_id: int
    campaign_id: Optional[int] = None
    source_url: str = Field(..., min_length=8, max_length=512)
    destination_url: str = Field(..., min_length=8, max_length=512)
    anchor_text: str = Field(..., min_length=1, max_length=255)


class WorkspaceUserCreateRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=64)
    email: str = Field(..., min_length=5, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=128)
    role: str = "Security Analyst"  # Administrator | Security Analyst | SEO Manager | Viewer
    password: str = Field(..., min_length=8)


class WorkspaceUserRoleUpdateRequest(BaseModel):
    role: str


