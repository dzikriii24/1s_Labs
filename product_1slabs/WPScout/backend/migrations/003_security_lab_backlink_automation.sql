-- WPScout Upgrade: Vulnerability Assessment, Validation Lab & Authorized Backlink Automation
-- Safe additive schema for shared MySQL (u1zh8984_oneslabs) & SQLite

ALTER TABLE wpscout_security_findings
    ADD COLUMN IF NOT EXISTS assessment_run_id INTEGER NULL,
    ADD COLUMN IF NOT EXISTS potential_impact TEXT NULL,
    ADD COLUMN IF NOT EXISTS finding_status VARCHAR(32) NOT NULL DEFAULT 'Open';

ALTER TABLE wpscout_website_connections
    ADD COLUMN IF NOT EXISTS website_name VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS granted_permissions_json TEXT NULL,
    ADD COLUMN IF NOT EXISTS publishing_capabilities_json TEXT NULL,
    ADD COLUMN IF NOT EXISTS last_synced_at DATETIME NULL;

CREATE TABLE IF NOT EXISTS wpscout_assessment_runs (
    id INTEGER AUTO_INCREMENT PRIMARY KEY,
    domain_id INTEGER NOT NULL,
    triggered_by_user_id INTEGER NULL,
    scan_mode VARCHAR(32) NOT NULL DEFAULT 'authorized_deep',
    status VARCHAR(32) NOT NULL DEFAULT 'queued',
    progress_pct INTEGER NOT NULL DEFAULT 0,
    current_step VARCHAR(160) NOT NULL DEFAULT 'Queued',
    checks_executed_json TEXT NULL,
    total_findings INTEGER NOT NULL DEFAULT 0,
    critical_count INTEGER NOT NULL DEFAULT 0,
    high_count INTEGER NOT NULL DEFAULT 0,
    medium_count INTEGER NOT NULL DEFAULT 0,
    low_count INTEGER NOT NULL DEFAULT 0,
    info_count INTEGER NOT NULL DEFAULT 0,
    overall_risk VARCHAR(32) NOT NULL DEFAULT 'Unknown',
    wp_version_snapshot VARCHAR(64) NULL,
    server_info_snapshot VARCHAR(160) NULL,
    error_message TEXT NULL,
    started_at DATETIME NULL,
    completed_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE,
    FOREIGN KEY (triggered_by_user_id) REFERENCES wpscout_users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS wpscout_sandbox_environments (
    id INTEGER AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    sandbox_url VARCHAR(512) NOT NULL,
    wp_version VARCHAR(64) NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'Active',
    is_real_wp TINYINT(1) NOT NULL DEFAULT 1,
    config_flags_json TEXT NULL,
    test_accounts_json TEXT NULL,
    last_reset_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS wpscout_validation_runs (
    id INTEGER AUTO_INCREMENT PRIMARY KEY,
    sandbox_id INTEGER NOT NULL,
    domain_id INTEGER NULL,
    security_finding_id INTEGER NULL,
    triggered_by_user_id INTEGER NULL,
    test_case_key VARCHAR(64) NOT NULL,
    test_case_name VARCHAR(255) NOT NULL,
    category VARCHAR(64) NOT NULL,
    tested_role VARCHAR(64) NOT NULL DEFAULT 'unauthenticated',
    status VARCHAR(32) NOT NULL DEFAULT 'Validated',
    exploitable TINYINT(1) NOT NULL DEFAULT 0,
    severity VARCHAR(32) NOT NULL DEFAULT 'Medium',
    impact_summary TEXT NOT NULL,
    technical_evidence_json TEXT NULL,
    remediation_verified TINYINT(1) NOT NULL DEFAULT 0,
    executed_at DATETIME NOT NULL,
    FOREIGN KEY (sandbox_id) REFERENCES wpscout_sandbox_environments(id) ON DELETE CASCADE,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE SET NULL,
    FOREIGN KEY (security_finding_id) REFERENCES wpscout_security_findings(id) ON DELETE SET NULL,
    FOREIGN KEY (triggered_by_user_id) REFERENCES wpscout_users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS wpscout_backlink_campaigns (
    id INTEGER AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    domain_id INTEGER NOT NULL,
    connection_id INTEGER NULL,
    created_by_user_id INTEGER NULL,
    target_url VARCHAR(512) NOT NULL,
    anchor_text VARCHAR(255) NOT NULL,
    placement_type VARCHAR(64) NOT NULL DEFAULT 'contextual',
    rel_attribute VARCHAR(32) NOT NULL DEFAULT 'dofollow',
    article_title VARCHAR(300) NOT NULL,
    target_keywords VARCHAR(255) NULL,
    article_content TEXT NOT NULL,
    category_name VARCHAR(128) NULL,
    publish_mode VARCHAR(32) NOT NULL DEFAULT 'draft',
    scheduled_at DATETIME NULL,
    editorial_approved TINYINT(1) NOT NULL DEFAULT 0,
    approved_by_user_id INTEGER NULL,
    approved_at DATETIME NULL,
    relevance_score INTEGER NOT NULL DEFAULT 0,
    relevance_notes TEXT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'Draft',
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE,
    FOREIGN KEY (connection_id) REFERENCES wpscout_website_connections(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by_user_id) REFERENCES wpscout_users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS wpscout_publication_jobs (
    id INTEGER AUTO_INCREMENT PRIMARY KEY,
    campaign_id INTEGER NOT NULL,
    domain_id INTEGER NOT NULL,
    connection_id INTEGER NULL,
    executed_by_user_id INTEGER NULL,
    requested_mode VARCHAR(32) NOT NULL DEFAULT 'draft',
    validation_passed TINYINT(1) NOT NULL DEFAULT 0,
    validation_report_json TEXT NULL,
    preview_html TEXT NULL,
    wp_post_id INTEGER NULL,
    published_url TEXT NULL,
    wp_post_status VARCHAR(32) NULL,
    verification_status VARCHAR(32) NOT NULL DEFAULT 'Pending',
    http_status INTEGER NULL,
    error_message TEXT NULL,
    retry_count INTEGER NOT NULL DEFAULT 0,
    published_at DATETIME NULL,
    verified_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    FOREIGN KEY (campaign_id) REFERENCES wpscout_backlink_campaigns(id) ON DELETE CASCADE,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE,
    FOREIGN KEY (connection_id) REFERENCES wpscout_website_connections(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS wpscout_backlink_monitors (
    id INTEGER AUTO_INCREMENT PRIMARY KEY,
    campaign_id INTEGER NOT NULL,
    publication_job_id INTEGER NULL,
    domain_id INTEGER NOT NULL,
    source_url VARCHAR(512) NOT NULL,
    destination_url VARCHAR(512) NOT NULL,
    anchor_text VARCHAR(255) NOT NULL,
    http_status INTEGER NULL,
    link_status VARCHAR(32) NOT NULL DEFAULT 'Pending',
    rel_attribute VARCHAR(64) NULL,
    indexability_status VARCHAR(32) NOT NULL DEFAULT 'Unknown',
    publication_status VARCHAR(32) NOT NULL DEFAULT 'draft',
    first_detected_at DATETIME NULL,
    last_checked_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    FOREIGN KEY (campaign_id) REFERENCES wpscout_backlink_campaigns(id) ON DELETE CASCADE,
    FOREIGN KEY (publication_job_id) REFERENCES wpscout_publication_jobs(id) ON DELETE SET NULL,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wpscout_backlink_check_logs (
    id INTEGER AUTO_INCREMENT PRIMARY KEY,
    monitor_id INTEGER NOT NULL,
    http_status INTEGER NULL,
    link_status VARCHAR(32) NOT NULL,
    rel_attribute VARCHAR(64) NULL,
    indexability_status VARCHAR(32) NULL,
    anchor_found TINYINT(1) NOT NULL DEFAULT 0,
    change_note TEXT NULL,
    response_time_ms INTEGER NULL,
    checked_at DATETIME NOT NULL,
    FOREIGN KEY (monitor_id) REFERENCES wpscout_backlink_monitors(id) ON DELETE CASCADE
);

