-- WPScout by 1sLabs — WordPress Access Intelligence Module Migration
-- Migration: 002_access_intelligence.sql (SQLite & MySQL/MariaDB Compatible)

-- Extend security findings with explicit public evidence field
ALTER TABLE wpscout_security_findings ADD COLUMN evidence TEXT NULL;

CREATE TABLE IF NOT EXISTS wpscout_login_endpoints (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    domain_id INTEGER NOT NULL,
    website_url VARCHAR(512) NOT NULL,
    endpoint_path VARCHAR(128) NOT NULL,
    login_url TEXT NOT NULL,
    http_status INTEGER NULL,
    redirect_destination TEXT NULL,
    https_status BOOLEAN NOT NULL DEFAULT 0,
    is_available BOOLEAN NOT NULL DEFAULT 0,
    login_markers_json TEXT NULL,
    error_message TEXT NULL,
    detected_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE
);
CREATE INDEX idx_wpscout_login_ep_domain ON wpscout_login_endpoints(domain_id);

CREATE TABLE IF NOT EXISTS wpscout_website_authorizations (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    domain_id INTEGER NOT NULL UNIQUE,
    domain VARCHAR(255) NOT NULL,
    owner_reference VARCHAR(255) NOT NULL,
    verification_method VARCHAR(64) NOT NULL DEFAULT 'DNS TXT',
    verification_token VARCHAR(128) NOT NULL,
    verification_status VARCHAR(64) NOT NULL DEFAULT 'Pending Verification',
    verified_by_user_id INTEGER NULL,
    verification_file_name VARCHAR(255) NULL,
    authorization_notes TEXT NULL,
    verified_at DATETIME NULL,
    expires_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by_user_id) REFERENCES wpscout_users(id) ON DELETE SET NULL
);
CREATE INDEX idx_wpscout_auth_status ON wpscout_website_authorizations(verification_status);

CREATE TABLE IF NOT EXISTS wpscout_encrypted_credentials (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    domain_id INTEGER NOT NULL,
    authorization_id INTEGER NULL,
    website_url VARCHAR(512) NOT NULL,
    login_url VARCHAR(512) NOT NULL,
    username VARCHAR(128) NOT NULL,
    encrypted_password TEXT NOT NULL,
    auth_type VARCHAR(64) NOT NULL DEFAULT 'application_password',
    account_role VARCHAR(64) NOT NULL DEFAULT 'subscriber',
    account_description TEXT NULL,
    credential_owner VARCHAR(128) NOT NULL,
    created_by_user_id INTEGER NULL,
    last_verified_at DATETIME NULL,
    rotated_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE,
    FOREIGN KEY (authorization_id) REFERENCES wpscout_website_authorizations(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by_user_id) REFERENCES wpscout_users(id) ON DELETE SET NULL
);
CREATE INDEX idx_wpscout_cred_domain ON wpscout_encrypted_credentials(domain_id);

CREATE TABLE IF NOT EXISTS wpscout_website_connections (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    domain_id INTEGER NOT NULL,
    credential_id INTEGER NULL,
    website_url VARCHAR(512) NOT NULL,
    integration_method VARCHAR(64) NOT NULL DEFAULT 'wp_rest_app_password',
    connection_status VARCHAR(32) NOT NULL DEFAULT 'Pending',
    authenticated_username VARCHAR(128) NULL,
    verified_role VARCHAR(64) NULL,
    available_permissions_json TEXT NULL,
    last_verified_at DATETIME NULL,
    error_message TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE,
    FOREIGN KEY (credential_id) REFERENCES wpscout_encrypted_credentials(id) ON DELETE SET NULL
);
CREATE INDEX idx_wpscout_conn_domain ON wpscout_website_connections(domain_id);

CREATE TABLE IF NOT EXISTS wpscout_wordpress_accounts (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    domain_id INTEGER NOT NULL,
    connection_id INTEGER NULL,
    wp_user_id INTEGER NULL,
    username VARCHAR(128) NOT NULL,
    email VARCHAR(160) NOT NULL,
    display_name VARCHAR(160) NOT NULL,
    role VARCHAR(64) NOT NULL DEFAULT 'subscriber',
    description TEXT NULL,
    provisioning_status VARCHAR(32) NOT NULL DEFAULT 'Provisioned',
    created_by_user_id INTEGER NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE,
    FOREIGN KEY (connection_id) REFERENCES wpscout_website_connections(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by_user_id) REFERENCES wpscout_users(id) ON DELETE SET NULL
);
CREATE INDEX idx_wpscout_wpacct_domain ON wpscout_wordpress_accounts(domain_id);

CREATE TABLE IF NOT EXISTS wpscout_access_audit_logs (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    user_id INTEGER NULL,
    domain_id INTEGER NULL,
    action VARCHAR(64) NOT NULL,
    result VARCHAR(32) NOT NULL DEFAULT 'Success',
    metadata_json TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES wpscout_users(id) ON DELETE SET NULL,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE
);
CREATE INDEX idx_wpscout_audit_action ON wpscout_access_audit_logs(action);
CREATE INDEX idx_wpscout_audit_created ON wpscout_access_audit_logs(created_at);

CREATE TABLE IF NOT EXISTS wpscout_credential_access_logs (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    credential_id INTEGER NULL,
    user_id INTEGER NULL,
    domain_id INTEGER NULL,
    access_type VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'Success',
    reason TEXT NULL,
    ip_address VARCHAR(64) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (credential_id) REFERENCES wpscout_encrypted_credentials(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES wpscout_users(id) ON DELETE SET NULL,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE
);
CREATE INDEX idx_wpscout_credlog_created ON wpscout_credential_access_logs(created_at);

CREATE TABLE IF NOT EXISTS wpscout_secret_handovers (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    token VARCHAR(128) NOT NULL UNIQUE,
    domain_id INTEGER NOT NULL,
    credential_id INTEGER NULL,
    created_by_user_id INTEGER NULL,
    recipient_label VARCHAR(128) NOT NULL,
    username VARCHAR(128) NOT NULL,
    account_role VARCHAR(64) NOT NULL,
    encrypted_secret TEXT NOT NULL,
    max_views INTEGER NOT NULL DEFAULT 1,
    view_count INTEGER NOT NULL DEFAULT 0,
    expires_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (domain_id) REFERENCES wpscout_domains(id) ON DELETE CASCADE,
    FOREIGN KEY (credential_id) REFERENCES wpscout_encrypted_credentials(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by_user_id) REFERENCES wpscout_users(id) ON DELETE SET NULL
);

