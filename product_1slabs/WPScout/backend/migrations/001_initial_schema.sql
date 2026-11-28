-- WPScout by 1sLabs — Initial Database Schema (1sLabs MySQL & SQLite Compatible)
-- Migration: 001_initial_schema.sql

CREATE TABLE IF NOT EXISTS wpscout_users (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(64) NOT NULL UNIQUE,
    email VARCHAR(128) NOT NULL UNIQUE,
    full_name VARCHAR(128) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'Administrator',
    workspace VARCHAR(64) NOT NULL DEFAULT '1sLabs Primary Workspace',
    password_hash VARCHAR(255) NOT NULL,
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wpscout_discovery_tasks (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(160) NOT NULL,
    method VARCHAR(32) NOT NULL,
    keyword VARCHAR(255) NULL,
    query_string TEXT NULL,
    target_tld VARCHAR(64) NULL,
    provider VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    total_discovered INTEGER NOT NULL DEFAULT 0,
    domains_queued INTEGER NOT NULL DEFAULT 0,
    domains_analyzed INTEGER NOT NULL DEFAULT 0,
    wordpress_count INTEGER NOT NULL DEFAULT 0,
    failed_count INTEGER NOT NULL DEFAULT 0,
    config_json TEXT NULL,
    error_message TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME NULL
);

CREATE TABLE IF NOT EXISTS wpscout_domains (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    domain VARCHAR(255) NOT NULL UNIQUE,
    title VARCHAR(512) NULL,
    description TEXT NULL,
    http_status INTEGER NULL,
    final_url TEXT NULL,
    https_available BOOLEAN NOT NULL DEFAULT 0,
    https_enforced BOOLEAN NOT NULL DEFAULT 0,
    response_time_ms INTEGER NULL,
    wp_status VARCHAR(32) NOT NULL DEFAULT 'Pending',
    detection_confidence VARCHAR(32) NOT NULL DEFAULT 'Unknown',
    confidence_score INTEGER NOT NULL DEFAULT 0,
    wp_version VARCHAR(64) NULL,
    theme_name VARCHAR(128) NULL,
    theme_version VARCHAR(64) NULL,
    plugins_json TEXT NULL,
    server_tech VARCHAR(128) NULL,
    php_version VARCHAR(64) NULL,
    cms_name VARCHAR(64) NULL,
    security_risk VARCHAR(32) NOT NULL DEFAULT 'Unknown',
    security_findings_count INTEGER NOT NULL DEFAULT 0,
    security_headers_json TEXT NULL,
    raw_headers_json TEXT NULL,
    evidence_json TEXT NULL,
    ownership_verified BOOLEAN NOT NULL DEFAULT 0,
    verification_token VARCHAR(128) NULL,
    verification_method VARCHAR(32) NULL,
    discovery_task_id INTEGER NULL,
    scan_error TEXT NULL,
    last_scanned_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (discovery_task_id) REFERENCES wpscout_discovery_tasks(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS wpscout_domain_technologies (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    domain_id INTEGER NOT NULL,
    name VARCHAR(128) NOT NULL,
    category VARCHAR(64) NOT NULL,
    version VARCHAR(64) NULL,
    confidence VARCHAR(32) NOT NULL DEFAULT 'High Confidence',
    is_confirmed BOOLEAN NOT NULL DEFAULT 1,
    evidence TEXT NOT NULL,
    detected_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wpscout_security_findings (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    domain_id INTEGER NOT NULL,
    finding_type VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    cve_id VARCHAR(64) NULL,
    affected_component VARCHAR(128) NOT NULL,
    detected_version VARCHAR(64) NULL,
    affected_version_range VARCHAR(128) NULL,
    severity VARCHAR(32) NOT NULL,
    description TEXT NOT NULL,
    remediation TEXT NOT NULL,
    reference_url TEXT NULL,
    is_confirmed_match BOOLEAN NOT NULL DEFAULT 1,
    detected_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wpscout_activity_logs (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    event_type VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    details TEXT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'info',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wpscout_app_settings (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(128) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    category VARCHAR(64) NOT NULL,
    is_secret BOOLEAN NOT NULL DEFAULT 0,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
