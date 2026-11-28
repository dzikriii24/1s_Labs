from datetime import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from app.database.session import Base


class User(Base):
    __tablename__ = "wpscout_users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, nullable=False, index=True)
    email = Column(String(128), unique=True, nullable=False)
    full_name = Column(String(128), nullable=False)
    role = Column(String(32), nullable=False, default="Administrator")
    workspace = Column(String(64), nullable=False, default="1sLabs Primary Workspace")
    password_hash = Column(String(255), nullable=False)
    last_login_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class DiscoveryTask(Base):
    __tablename__ = "wpscout_discovery_tasks"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False)
    method = Column(String(32), nullable=False)  # keyword | query_builder | import
    keyword = Column(String(255), nullable=True)
    query_string = Column(Text, nullable=True)
    target_tld = Column(String(64), nullable=True)
    provider = Column(String(64), nullable=False)
    status = Column(String(32), nullable=False, default="pending")
    total_discovered = Column(Integer, nullable=False, default=0)
    domains_queued = Column(Integer, nullable=False, default=0)
    domains_analyzed = Column(Integer, nullable=False, default=0)
    wordpress_count = Column(Integer, nullable=False, default=0)
    failed_count = Column(Integer, nullable=False, default=0)
    config_json = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    domains = relationship("Domain", back_populates="discovery_task")


class Domain(Base):
    __tablename__ = "wpscout_domains"

    id = Column(Integer, primary_key=True, index=True)
    domain = Column(String(255), unique=True, nullable=False, index=True)
    title = Column(String(512), nullable=True)
    description = Column(Text, nullable=True)
    http_status = Column(Integer, nullable=True)
    final_url = Column(Text, nullable=True)
    https_available = Column(Boolean, nullable=False, default=False)
    https_enforced = Column(Boolean, nullable=False, default=False)
    response_time_ms = Column(Integer, nullable=True)
    wp_status = Column(String(32), nullable=False, default="Pending")
    detection_confidence = Column(String(32), nullable=False, default="Unknown")
    confidence_score = Column(Integer, nullable=False, default=0)
    wp_version = Column(String(64), nullable=True)
    theme_name = Column(String(128), nullable=True)
    theme_version = Column(String(64), nullable=True)
    plugins_json = Column(Text, nullable=True)
    server_tech = Column(String(128), nullable=True)
    php_version = Column(String(64), nullable=True)
    cms_name = Column(String(64), nullable=True)
    security_risk = Column(String(32), nullable=False, default="Unknown")
    security_findings_count = Column(Integer, nullable=False, default=0)
    security_headers_json = Column(Text, nullable=True)
    raw_headers_json = Column(Text, nullable=True)
    evidence_json = Column(Text, nullable=True)
    ownership_verified = Column(Boolean, nullable=False, default=False)
    verification_token = Column(String(128), nullable=True)
    verification_method = Column(String(32), nullable=True)
    discovery_task_id = Column(
        Integer,
        ForeignKey("wpscout_discovery_tasks.id", ondelete="SET NULL"),
        nullable=True,
    )
    scan_error = Column(Text, nullable=True)
    last_scanned_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    discovery_task = relationship("DiscoveryTask", back_populates="domains")
    technologies = relationship("DomainTechnology", back_populates="domain", cascade="all, delete-orphan")
    security_findings = relationship("SecurityFinding", back_populates="domain", cascade="all, delete-orphan")
    login_endpoints = relationship("LoginEndpoint", back_populates="domain", cascade="all, delete-orphan")
    authorization = relationship(
        "WebsiteAuthorization",
        back_populates="domain_obj",
        uselist=False,
        cascade="all, delete-orphan",
    )
    credentials = relationship("EncryptedCredential", back_populates="domain_obj", cascade="all, delete-orphan")
    connections = relationship("WebsiteConnection", back_populates="domain_obj", cascade="all, delete-orphan")
    wp_accounts = relationship("WordPressAccount", back_populates="domain_obj", cascade="all, delete-orphan")


class DomainTechnology(Base):
    __tablename__ = "wpscout_domain_technologies"

    id = Column(Integer, primary_key=True, index=True)
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name = Column(String(128), nullable=False, index=True)
    category = Column(String(64), nullable=False, index=True)
    version = Column(String(64), nullable=True)
    confidence = Column(String(32), nullable=False, default="High Confidence")
    is_confirmed = Column(Boolean, nullable=False, default=True)
    evidence = Column(Text, nullable=False)
    detected_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    domain = relationship("Domain", back_populates="technologies")


class SecurityFinding(Base):
    __tablename__ = "wpscout_security_findings"

    id = Column(Integer, primary_key=True, index=True)
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    assessment_run_id = Column(Integer, nullable=True, index=True)
    finding_type = Column(String(64), nullable=False)
    title = Column(String(255), nullable=False)
    cve_id = Column(String(64), nullable=True)
    affected_component = Column(String(128), nullable=False)
    detected_version = Column(String(64), nullable=True)
    affected_version_range = Column(String(128), nullable=True)
    severity = Column(String(32), nullable=False)
    description = Column(Text, nullable=False)
    potential_impact = Column(Text, nullable=True)
    evidence = Column(Text, nullable=True)
    remediation = Column(Text, nullable=False)
    reference_url = Column(Text, nullable=True)
    finding_status = Column(String(32), nullable=False, default="Open")
    is_confirmed_match = Column(Boolean, nullable=False, default=True)
    detected_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    domain = relationship("Domain", back_populates="security_findings")


class ActivityLog(Base):
    __tablename__ = "wpscout_activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String(64), nullable=False)
    title = Column(String(255), nullable=False)
    details = Column(Text, nullable=True)
    status = Column(String(32), nullable=False, default="info")
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class AppSetting(Base):
    __tablename__ = "wpscout_app_settings"

    id = Column(Integer, primary_key=True, index=True)
    setting_key = Column(String(128), unique=True, nullable=False, index=True)
    setting_value = Column(Text, nullable=False)
    category = Column(String(64), nullable=False)
    is_secret = Column(Boolean, nullable=False, default=False)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)


# =============================================================================
# ACCESS INTELLIGENCE MODULE TABLES
# =============================================================================

class LoginEndpoint(Base):
    __tablename__ = "wpscout_login_endpoints"

    id = Column(Integer, primary_key=True, index=True)
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    website_url = Column(String(512), nullable=False)
    endpoint_path = Column(String(128), nullable=False, index=True)
    login_url = Column(Text, nullable=False)
    http_status = Column(Integer, nullable=True)
    redirect_destination = Column(Text, nullable=True)
    https_status = Column(Boolean, nullable=False, default=False)
    is_available = Column(Boolean, nullable=False, default=False)
    login_markers_json = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)
    detected_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    domain = relationship("Domain", back_populates="login_endpoints")


class WebsiteAuthorization(Base):
    __tablename__ = "wpscout_website_authorizations"

    id = Column(Integer, primary_key=True, index=True)
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    domain = Column(String(255), nullable=False, index=True)
    owner_reference = Column(String(255), nullable=False)
    verification_method = Column(String(64), nullable=False, default="DNS TXT")
    verification_token = Column(String(128), nullable=False)
    verification_status = Column(String(64), nullable=False, default="Pending Verification", index=True)
    verified_by_user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    verification_file_name = Column(String(255), nullable=True)
    authorization_notes = Column(Text, nullable=True)
    verified_at = Column(DateTime, nullable=True)
    expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    domain_obj = relationship("Domain", back_populates="authorization")


class EncryptedCredential(Base):
    __tablename__ = "wpscout_encrypted_credentials"

    id = Column(Integer, primary_key=True, index=True)
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    authorization_id = Column(
        Integer,
        ForeignKey("wpscout_website_authorizations.id", ondelete="CASCADE"),
        nullable=True,
    )
    website_url = Column(String(512), nullable=False)
    login_url = Column(String(512), nullable=False)
    username = Column(String(128), nullable=False, index=True)
    encrypted_password = Column(Text, nullable=False)
    auth_type = Column(String(64), nullable=False, default="application_password")
    account_role = Column(String(64), nullable=False, default="subscriber")
    account_description = Column(Text, nullable=True)
    credential_owner = Column(String(128), nullable=False)
    created_by_user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    last_verified_at = Column(DateTime, nullable=True)
    rotated_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    domain_obj = relationship("Domain", back_populates="credentials")
    connections = relationship("WebsiteConnection", back_populates="credential")


class WebsiteConnection(Base):
    __tablename__ = "wpscout_website_connections"

    id = Column(Integer, primary_key=True, index=True)
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    credential_id = Column(
        Integer,
        ForeignKey("wpscout_encrypted_credentials.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    website_url = Column(String(512), nullable=False)
    website_name = Column(String(255), nullable=True)
    integration_method = Column(String(64), nullable=False, default="wp_rest_app_password")
    connection_status = Column(String(32), nullable=False, default="Pending", index=True)
    authenticated_username = Column(String(128), nullable=True)
    verified_role = Column(String(64), nullable=True)
    available_permissions_json = Column(Text, nullable=True)
    granted_permissions_json = Column(Text, nullable=True)
    publishing_capabilities_json = Column(Text, nullable=True)
    last_verified_at = Column(DateTime, nullable=True)
    last_synced_at = Column(DateTime, nullable=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    domain_obj = relationship("Domain", back_populates="connections")
    credential = relationship("EncryptedCredential", back_populates="connections")


class WordPressAccount(Base):
    __tablename__ = "wpscout_wordpress_accounts"

    id = Column(Integer, primary_key=True, index=True)
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    connection_id = Column(
        Integer,
        ForeignKey("wpscout_website_connections.id", ondelete="SET NULL"),
        nullable=True,
    )
    wp_user_id = Column(Integer, nullable=True)
    username = Column(String(128), nullable=False, index=True)
    email = Column(String(160), nullable=False)
    display_name = Column(String(160), nullable=False)
    role = Column(String(64), nullable=False, default="subscriber")
    description = Column(Text, nullable=True)
    provisioning_status = Column(String(32), nullable=False, default="Provisioned")
    created_by_user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    domain_obj = relationship("Domain", back_populates="wp_accounts")


class AccessAuditLog(Base):
    __tablename__ = "wpscout_access_audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    action = Column(String(64), nullable=False, index=True)
    result = Column(String(32), nullable=False, default="Success")
    metadata_json = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow, index=True)


class CredentialAccessLog(Base):
    __tablename__ = "wpscout_credential_access_logs"

    id = Column(Integer, primary_key=True, index=True)
    credential_id = Column(
        Integer,
        ForeignKey("wpscout_encrypted_credentials.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    access_type = Column(String(64), nullable=False)
    status = Column(String(32), nullable=False, default="Success")
    reason = Column(Text, nullable=True)
    ip_address = Column(String(64), nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow, index=True)


class SecretHandover(Base):
    __tablename__ = "wpscout_secret_handovers"

    id = Column(Integer, primary_key=True, index=True)
    token = Column(String(128), unique=True, nullable=False, index=True)
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    credential_id = Column(
        Integer,
        ForeignKey("wpscout_encrypted_credentials.id", ondelete="CASCADE"),
        nullable=True,
    )
    created_by_user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    recipient_label = Column(String(128), nullable=False)
    username = Column(String(128), nullable=False)
    account_role = Column(String(64), nullable=False)
    encrypted_secret = Column(Text, nullable=False)
    max_views = Column(Integer, nullable=False, default=1)
    view_count = Column(Integer, nullable=False, default=0)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)


# =============================================================================
# VULNERABILITY ASSESSMENT, VALIDATION LAB & AUTHORIZED BACKLINK AUTOMATION
# =============================================================================

class AssessmentRun(Base):
    __tablename__ = "wpscout_assessment_runs"

    id = Column(Integer, primary_key=True, index=True)
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    triggered_by_user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    scan_mode = Column(String(32), nullable=False, default="authorized_deep")
    status = Column(String(32), nullable=False, default="queued", index=True)
    progress_pct = Column(Integer, nullable=False, default=0)
    current_step = Column(String(160), nullable=False, default="Queued")
    checks_executed_json = Column(Text, nullable=True)
    total_findings = Column(Integer, nullable=False, default=0)
    critical_count = Column(Integer, nullable=False, default=0)
    high_count = Column(Integer, nullable=False, default=0)
    medium_count = Column(Integer, nullable=False, default=0)
    low_count = Column(Integer, nullable=False, default=0)
    info_count = Column(Integer, nullable=False, default=0)
    overall_risk = Column(String(32), nullable=False, default="Unknown")
    wp_version_snapshot = Column(String(64), nullable=True)
    server_info_snapshot = Column(String(160), nullable=True)
    error_message = Column(Text, nullable=True)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow, index=True)


class SandboxEnvironment(Base):
    __tablename__ = "wpscout_sandbox_environments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False, default="WPScout Isolated WordPress Lab")
    sandbox_url = Column(String(512), nullable=False)
    wp_version = Column(String(64), nullable=True)
    status = Column(String(32), nullable=False, default="Active")
    is_real_wp = Column(Boolean, nullable=False, default=True)
    config_flags_json = Column(Text, nullable=True)
    test_accounts_json = Column(Text, nullable=True)
    last_reset_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class ValidationRun(Base):
    __tablename__ = "wpscout_validation_runs"

    id = Column(Integer, primary_key=True, index=True)
    sandbox_id = Column(
        Integer,
        ForeignKey("wpscout_sandbox_environments.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    security_finding_id = Column(
        Integer,
        ForeignKey("wpscout_security_findings.id", ondelete="SET NULL"),
        nullable=True,
    )
    triggered_by_user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    test_case_key = Column(String(64), nullable=False, index=True)
    test_case_name = Column(String(255), nullable=False)
    category = Column(String(64), nullable=False)
    tested_role = Column(String(64), nullable=False, default="unauthenticated")
    status = Column(String(32), nullable=False, default="Validated", index=True)
    exploitable = Column(Boolean, nullable=False, default=False)
    severity = Column(String(32), nullable=False, default="Medium")
    impact_summary = Column(Text, nullable=False)
    technical_evidence_json = Column(Text, nullable=True)
    remediation_verified = Column(Boolean, nullable=False, default=False)
    executed_at = Column(DateTime, nullable=False, default=datetime.utcnow, index=True)


class BacklinkCampaign(Base):
    __tablename__ = "wpscout_backlink_campaigns"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    connection_id = Column(
        Integer,
        ForeignKey("wpscout_website_connections.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    created_by_user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    target_url = Column(String(512), nullable=False)
    anchor_text = Column(String(255), nullable=False)
    placement_type = Column(String(64), nullable=False, default="contextual")
    rel_attribute = Column(String(32), nullable=False, default="dofollow")
    article_title = Column(String(300), nullable=False)
    target_keywords = Column(String(255), nullable=True)
    article_content = Column(Text, nullable=False)
    category_name = Column(String(128), nullable=True)
    publish_mode = Column(String(32), nullable=False, default="draft")
    scheduled_at = Column(DateTime, nullable=True)
    editorial_approved = Column(Boolean, nullable=False, default=False)
    approved_by_user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    approved_at = Column(DateTime, nullable=True)
    relevance_score = Column(Integer, nullable=False, default=0)
    relevance_notes = Column(Text, nullable=True)
    status = Column(String(32), nullable=False, default="Draft", index=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class PublicationJob(Base):
    __tablename__ = "wpscout_publication_jobs"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(
        Integer,
        ForeignKey("wpscout_backlink_campaigns.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    connection_id = Column(
        Integer,
        ForeignKey("wpscout_website_connections.id", ondelete="SET NULL"),
        nullable=True,
    )
    executed_by_user_id = Column(
        Integer,
        ForeignKey("wpscout_users.id", ondelete="SET NULL"),
        nullable=True,
    )
    requested_mode = Column(String(32), nullable=False, default="draft")
    validation_passed = Column(Boolean, nullable=False, default=False)
    validation_report_json = Column(Text, nullable=True)
    preview_html = Column(Text, nullable=True)
    wp_post_id = Column(Integer, nullable=True)
    published_url = Column(Text, nullable=True)
    wp_post_status = Column(String(32), nullable=True)
    verification_status = Column(String(32), nullable=False, default="Pending", index=True)
    http_status = Column(Integer, nullable=True)
    error_message = Column(Text, nullable=True)
    retry_count = Column(Integer, nullable=False, default=0)
    published_at = Column(DateTime, nullable=True)
    verified_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class BacklinkMonitor(Base):
    __tablename__ = "wpscout_backlink_monitors"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(
        Integer,
        ForeignKey("wpscout_backlink_campaigns.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    publication_job_id = Column(
        Integer,
        ForeignKey("wpscout_publication_jobs.id", ondelete="SET NULL"),
        nullable=True,
    )
    domain_id = Column(
        Integer,
        ForeignKey("wpscout_domains.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    source_url = Column(String(512), nullable=False)
    destination_url = Column(String(512), nullable=False)
    anchor_text = Column(String(255), nullable=False)
    http_status = Column(Integer, nullable=True)
    link_status = Column(String(32), nullable=False, default="Pending", index=True)
    rel_attribute = Column(String(64), nullable=True)
    indexability_status = Column(String(32), nullable=False, default="Unknown")
    publication_status = Column(String(32), nullable=False, default="draft")
    first_detected_at = Column(DateTime, nullable=True)
    last_checked_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class BacklinkCheckLog(Base):
    __tablename__ = "wpscout_backlink_check_logs"

    id = Column(Integer, primary_key=True, index=True)
    monitor_id = Column(
        Integer,
        ForeignKey("wpscout_backlink_monitors.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    http_status = Column(Integer, nullable=True)
    link_status = Column(String(32), nullable=False)
    rel_attribute = Column(String(64), nullable=True)
    indexability_status = Column(String(32), nullable=True)
    anchor_found = Column(Boolean, nullable=False, default=False)
    change_note = Column(Text, nullable=True)
    response_time_ms = Column(Integer, nullable=True)
    checked_at = Column(DateTime, nullable=False, default=datetime.utcnow, index=True)
