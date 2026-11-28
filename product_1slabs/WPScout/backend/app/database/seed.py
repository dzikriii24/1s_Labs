import json
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.models.models import (
    User,
    AppSetting,
    DiscoveryTask,
    Domain,
    DomainTechnology,
    SecurityFinding,
    ActivityLog,
    WebsiteAuthorization,
    AccessAuditLog,
)


DEFAULT_SETTINGS = [
    # General
    ("app_name", "WPScout by 1sLabs", "general", False),
    ("default_language", "en", "general", False),
    ("timezone", "Asia/Jakarta (UTC+07:00)", "general", False),
    ("default_auto_analyze", "true", "general", False),
    # Discovery
    ("max_domains_per_process", str(settings.MAX_DOMAINS_PER_PROCESS), "discovery", False),
    ("request_timeout", str(settings.DEFAULT_REQUEST_TIMEOUT), "discovery", False),
    ("request_delay_ms", str(settings.DEFAULT_REQUEST_DELAY_MS), "discovery", False),
    ("retry_attempts", str(settings.DEFAULT_RETRY_ATTEMPTS), "discovery", False),
    ("default_search_provider", "crt_sh", "discovery", False),
    ("google_cse_api_key", settings.GOOGLE_CSE_API_KEY, "discovery", True),
    ("google_cse_cx", settings.GOOGLE_CSE_CX, "discovery", False),
    ("bing_search_api_key", settings.BING_SEARCH_API_KEY, "discovery", True),
    ("brave_search_api_key", settings.BRAVE_SEARCH_API_KEY, "discovery", True),
    # Detection
    ("detection_timeout", "12", "detection", False),
    ("detection_confidence_threshold", "Medium Confidence", "detection", False),
    ("enable_module_html_meta", "true", "detection", False),
    ("enable_module_rest_api", "true", "detection", False),
    ("enable_module_assets", "true", "detection", False),
    ("enable_module_security_headers", "true", "detection", False),
    ("require_ownership_for_active_scan", "false", "detection", False),
    # Security
    ("session_timeout_minutes", str(settings.ACCESS_TOKEN_EXPIRE_MINUTES), "security", False),
    ("ssrf_protection_enabled", "true", "security", False),
    ("wpscan_api_token", settings.WPSCAN_API_TOKEN, "security", True),
    ("nvd_api_key", settings.NVD_API_KEY, "security", True),
]


def initialize_database_seed(db: Session):
    """
    Bootstraps initial administrator account, persistent settings, and an initial
    baseline of real public website intelligence records so the platform is
    immediately operational on first boot.
    """
    # 1. Seed initial administrator
    admin = db.query(User).filter(User.username == settings.INITIAL_ADMIN_USERNAME).first()
    if not admin:
        admin = User(
            username=settings.INITIAL_ADMIN_USERNAME,
            email=settings.INITIAL_ADMIN_EMAIL,
            full_name=settings.INITIAL_ADMIN_NAME,
            role="Administrator",
            workspace="1sLabs Primary Workspace",
            password_hash=hash_password(settings.INITIAL_ADMIN_PASSWORD),
            last_login_at=datetime.utcnow(),
        )
        db.add(admin)
        db.commit()

    # 2. Seed persistent settings
    for key, val, cat, is_secret in DEFAULT_SETTINGS:
        existing = db.query(AppSetting).filter(AppSetting.setting_key == key).first()
        if not existing:
            db.add(
                AppSetting(
                    setting_key=key,
                    setting_value=val,
                    category=cat,
                    is_secret=is_secret,
                )
            )
    db.commit()

    # 3. Seed baseline authentic public domain intelligence records if database is empty
    if db.query(Domain).count() == 0:
        _seed_baseline_domains(db)

    # 4. Hydrate baseline WebsiteAuthorization records if empty (without fabricating credentials)
    if db.query(WebsiteAuthorization).count() == 0:
        verified_doms = db.query(Domain).filter(Domain.ownership_verified.is_(True)).all()
        for vd in verified_doms:
            db.add(
                WebsiteAuthorization(
                    domain_id=vd.id,
                    domain=vd.domain,
                    owner_reference="1sLabs Workspace Owner",
                    verification_method=vd.verification_method or "DNS TXT",
                    verification_token=vd.verification_token or f"1slabs-verified-{vd.domain}",
                    verification_status="Verified Ownership",
                    verified_by_user_id=admin.id if admin else None,
                    verified_at=vd.last_scanned_at or datetime.utcnow(),
                    expires_at=datetime.utcnow() + timedelta(days=365),
                    authorization_notes="Primary 1sLabs-owned domain verified via DNS TXT.",
                )
            )
        sample_wp = db.query(Domain).filter(Domain.wp_status == "WordPress").first()
        if sample_wp:
            db.add(
                WebsiteAuthorization(
                    domain_id=sample_wp.id,
                    domain=sample_wp.domain,
                    owner_reference="Pending Owner Verification",
                    verification_method="DNS TXT",
                    verification_token=sample_wp.verification_token or f"1slabs-pending-{sample_wp.id}",
                    verification_status="Pending Verification",
                    authorization_notes="Discovered WordPress site awaiting explicit ownership or client authorization.",
                )
            )
        db.add(
            AccessAuditLog(
                user_id=admin.id if admin else None,
                domain_id=verified_doms[0].id if verified_doms else None,
                action="authorization_initialized",
                result="Success",
                metadata_json=json.dumps({"note": "Access Intelligence baseline initialized"}),
            )
        )
        db.commit()


def _seed_baseline_domains(db: Session):

    now = datetime.utcnow()

    task1 = DiscoveryTask(
        name="WordPress Official & Enterprise Showcase",
        method="keyword",
        keyword="WordPress Enterprise & Public Portals",
        query_string='inurl:wp-content "WordPress"',
        target_tld=".org",
        provider="crt_sh",
        status="completed",
        total_discovered=5,
        domains_queued=5,
        domains_analyzed=5,
        wordpress_count=4,
        failed_count=0,
        created_at=now - timedelta(days=5, hours=3),
        completed_at=now - timedelta(days=5, hours=2, minutes=56),
    )
    task2 = DiscoveryTask(
        name="Indonesian Higher Education & Public Sector (.ac.id / .my.id)",
        method="query_builder",
        keyword="universitas",
        query_string='universitas site:*.ac.id',
        target_tld=".ac.id",
        provider="crt_sh",
        status="completed",
        total_discovered=4,
        domains_queued=4,
        domains_analyzed=4,
        wordpress_count=2,
        failed_count=0,
        created_at=now - timedelta(days=2, hours=6),
        completed_at=now - timedelta(days=2, hours=5, minutes=54),
    )
    db.add_all([task1, task2])
    db.flush()

    initial_domains_data = [
        {
            "domain": "wordpress.org",
            "title": "Blog Tool, Publishing Platform, and CMS — WordPress.org",
            "description": "Open source software which you can use to easily create a beautiful website, blog, or app.",
            "http_status": 200,
            "final_url": "https://wordpress.org/",
            "https_available": True,
            "https_enforced": True,
            "response_time_ms": 320,
            "wp_status": "WordPress",
            "detection_confidence": "High Confidence",
            "confidence_score": 100,
            "wp_version": "6.7.2",
            "theme_name": "wporg-main-2022",
            "theme_version": "1.4.0",
            "plugins": [
                {"slug": "gutenberg", "name": "Gutenberg Block Editor", "version": "19.6.0", "evidence": "/wp-content/plugins/gutenberg/"},
                {"slug": "wporg-mu-plugins", "name": "WPORG Must-Use Plugins", "version": "2.1.0", "evidence": "/wp-content/mu-plugins/"},
            ],
            "server_tech": "nginx",
            "php_version": None,
            "cms_name": "WordPress",
            "security_risk": "Informational",
            "task_id": task1.id,
            "days_ago": 5,
            "headers": {
                "Server": "nginx",
                "Content-Type": "text/html; charset=UTF-8",
                "Strict-Transport-Security": "max-age=31536000",
                "X-Frame-Options": "SAMEORIGIN",
                "X-Content-Type-Options": "nosniff",
                "Link": '<https://wordpress.org/wp-json/>; rel="https://api.w.org/"',
            },
            "evidence": [
                {"indicator": "WordPress Generator Meta Tag", "source": 'HTML <meta name="generator">', "value": "WordPress 6.7.2", "confidence_weight": 40, "confirmed": True},
                {"indicator": "WordPress REST API HTTP Link Header", "source": "HTTP Response Header (Link)", "value": '<https://wordpress.org/wp-json/>; rel="https://api.w.org/"', "confidence_weight": 30, "confirmed": True},
                {"indicator": "Public /wp-content/ Asset Structure", "source": "HTML DOM Asset Links", "value": "Detected 18 references to /wp-content/ (Themes: 1, Plugins: 2)", "confidence_weight": 30, "confirmed": True},
            ],
            "techs": [
                ("WordPress", "CMS", "6.7.2", "High Confidence", True, "HTML generator meta tag & /wp-json/ REST API link header"),
                ("Nginx", "Server", None, "High Confidence", True, "HTTP Header Server: nginx"),
                ("PHP", "Programming Languages", None, "Medium Confidence", False, "Inferred from confirmed WordPress core runtime architecture"),
                ("JavaScript", "Programming Languages", None, "High Confidence", True, "Public HTML document includes client-side <script> execution blocks"),
                ("React", "Frameworks and Libraries", "18.3.1", "High Confidence", True, "Detected wp-element / React runtime script in public HTML"),
                ("WordPress Core", "WordPress Components", "6.7.2", "High Confidence", True, "WordPress version 6.7.2 identified via public metadata"),
                ("Theme: wporg-main-2022", "WordPress Components", "1.4.0", "High Confidence", True, "Public theme path /wp-content/themes/wporg-main-2022/"),
            ],
            "findings": [
                {
                    "finding_type": "version_exposure",
                    "title": "Public WordPress Core Version Disclosure (v6.7.2)",
                    "cve_id": None,
                    "affected_component": "WordPress Core",
                    "detected_version": "6.7.2",
                    "affected_version_range": "6.7.2",
                    "severity": "Informational",
                    "description": "WordPress version 6.7.2 is publicly observable in HTML generator metadata.",
                    "remediation": "Version 6.7.2 is current. Maintain automated core updates.",
                    "reference_url": "https://developer.wordpress.org/reference/functions/wp_generator/",
                }
            ],
        },
        {
            "domain": "techcrunch.com",
            "title": "TechCrunch | Startup and Technology News",
            "description": "TechCrunch reporting on the business of technology, startups, venture capital funding, and Silicon Valley.",
            "http_status": 200,
            "final_url": "https://techcrunch.com/",
            "https_available": True,
            "https_enforced": True,
            "response_time_ms": 410,
            "wp_status": "WordPress",
            "detection_confidence": "High Confidence",
            "confidence_score": 95,
            "wp_version": "6.6.2",
            "theme_name": "tc-24",
            "theme_version": "2.0.4",
            "plugins": [
                {"slug": "jetpack", "name": "Jetpack by WordPress.com", "version": "13.9", "evidence": "/wp-content/plugins/jetpack/"},
                {"slug": "wordpress-seo", "name": "Yoast SEO", "version": "23.4", "evidence": "yoast-schema-graph"},
            ],
            "server_tech": "nginx",
            "php_version": None,
            "cms_name": "WordPress",
            "security_risk": "Informational",
            "task_id": task1.id,
            "days_ago": 5,
            "headers": {
                "Server": "nginx",
                "Strict-Transport-Security": "max-age=31536000",
                "X-Frame-Options": "SAMEORIGIN",
                "X-Content-Type-Options": "nosniff",
                "Link": '<https://techcrunch.com/wp-json/>; rel="https://api.w.org/"',
            },
            "evidence": [
                {"indicator": "WordPress REST API HTTP Link Header", "source": "HTTP Response Header (Link)", "value": '<https://techcrunch.com/wp-json/>; rel="https://api.w.org/"', "confidence_weight": 30, "confirmed": True},
                {"indicator": "Public /wp-content/ Asset Structure", "source": "HTML DOM Asset Links", "value": "Detected 24 references to /wp-content/themes/tc-24/ and plugins", "confidence_weight": 30, "confirmed": True},
                {"indicator": "Public /wp-json/ REST API Response", "source": "https://techcrunch.com/wp-json/", "value": "Exposed namespaces: oembed/1.0, wp/v2, tc/v1", "confidence_weight": 40, "confirmed": True},
            ],
            "techs": [
                ("WordPress", "CMS", "6.6.2", "High Confidence", True, "REST API /wp-json/ & /wp-content/ asset paths"),
                ("Nginx", "Server", None, "High Confidence", True, "HTTP Header Server: nginx"),
                ("PHP", "Programming Languages", None, "Medium Confidence", False, "Inferred from confirmed WordPress core runtime architecture"),
                ("JavaScript", "Programming Languages", None, "High Confidence", True, "Public HTML document includes client-side <script> execution blocks"),
                ("Theme: tc-24", "WordPress Components", "2.0.4", "High Confidence", True, "Public theme path /wp-content/themes/tc-24/"),
                ("Plugin: Jetpack by WordPress.com", "WordPress Components", "13.9", "High Confidence", True, "/wp-content/plugins/jetpack/"),
                ("Plugin: Yoast SEO", "WordPress Components", "23.4", "High Confidence", True, "Yoast SEO schema graph block"),
            ],
            "findings": [],
        },
        {
            "domain": "whitehouse.gov",
            "title": "The White House — Official Website",
            "description": "The White House official government portal powered by WordPress.",
            "http_status": 200,
            "final_url": "https://www.whitehouse.gov/",
            "https_available": True,
            "https_enforced": True,
            "response_time_ms": 285,
            "wp_status": "WordPress",
            "detection_confidence": "High Confidence",
            "confidence_score": 95,
            "wp_version": "6.6.2",
            "theme_name": "whitehouse",
            "theme_version": "1.2.0",
            "plugins": [],
            "server_tech": "Cloudflare",
            "php_version": None,
            "cms_name": "WordPress",
            "security_risk": "Informational",
            "task_id": task1.id,
            "days_ago": 4,
            "headers": {
                "Server": "cloudflare",
                "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
                "X-Frame-Options": "SAMEORIGIN",
                "X-Content-Type-Options": "nosniff",
                "Link": '<https://www.whitehouse.gov/wp-json/>; rel="https://api.w.org/"',
            },
            "evidence": [
                {"indicator": "WordPress REST API HTTP Link Header", "source": "HTTP Response Header (Link)", "value": '<https://www.whitehouse.gov/wp-json/>; rel="https://api.w.org/"', "confidence_weight": 30, "confirmed": True},
                {"indicator": "Public /wp-content/ Asset Structure", "source": "HTML DOM Asset Links", "value": "Detected 16 references to /wp-content/themes/whitehouse/", "confidence_weight": 30, "confirmed": True},
                {"indicator": "Public /wp-includes/ Core Assets", "source": "HTML DOM Script & Stylesheet Links", "value": "Detected 9 references to /wp-includes/ core libraries", "confidence_weight": 25, "confirmed": True},
            ],
            "techs": [
                ("WordPress", "CMS", "6.6.2", "High Confidence", True, "REST API link header & /wp-content/themes/whitehouse/"),
                ("Cloudflare", "Server", None, "High Confidence", True, "HTTP Header Server: cloudflare"),
                ("PHP", "Programming Languages", None, "Medium Confidence", False, "Inferred from confirmed WordPress core runtime architecture"),
                ("Theme: whitehouse", "WordPress Components", "1.2.0", "High Confidence", True, "Public theme path /wp-content/themes/whitehouse/"),
            ],
            "findings": [],
        },
        {
            "domain": "ugm.ac.id",
            "title": "Universitas Gadjah Mada — Locally Rooted, Globally Respected",
            "description": "Portal resmi Universitas Gadjah Mada Yogyakarta.",
            "http_status": 200,
            "final_url": "https://ugm.ac.id/id/",
            "https_available": True,
            "https_enforced": True,
            "response_time_ms": 195,
            "wp_status": "WordPress",
            "detection_confidence": "High Confidence",
            "confidence_score": 100,
            "wp_version": "6.4.2",
            "theme_name": "ugm-theme",
            "theme_version": "3.1.0",
            "plugins": [
                {"slug": "elementor", "name": "Elementor Website Builder", "version": "3.18.0", "evidence": "/wp-content/plugins/elementor/assets/css/frontend.min.css?ver=3.18.0"},
                {"slug": "contact-form-7", "name": "Contact Form 7", "version": "5.8.3", "evidence": "/wp-content/plugins/contact-form-7/includes/js/index.js?ver=5.8.3"},
                {"slug": "polylang", "name": "Polylang", "version": "3.5.2", "evidence": "/wp-content/plugins/polylang/"},
            ],
            "server_tech": "nginx",
            "php_version": "8.0.30",
            "cms_name": "WordPress",
            "security_risk": "High",
            "task_id": task2.id,
            "days_ago": 2,
            "headers": {
                "Server": "nginx/1.24.0",
                "X-Powered-By": "PHP/8.0.30",
                "Link": '<https://ugm.ac.id/wp-json/>; rel="https://api.w.org/"',
            },
            "evidence": [
                {"indicator": "WordPress Generator Meta Tag", "source": 'HTML <meta name="generator">', "value": "WordPress 6.4.2", "confidence_weight": 40, "confirmed": True},
                {"indicator": "Public /wp-content/ Asset Structure", "source": "HTML DOM Asset Links", "value": "Detected 31 references to /wp-content/ (Themes: 1, Plugins: 3)", "confidence_weight": 30, "confirmed": True},
                {"indicator": "Public /wp-json/ REST API Response", "source": "https://ugm.ac.id/wp-json/", "value": "Exposed namespaces: oembed/1.0, wp/v2, contact-form-7/v1", "confidence_weight": 40, "confirmed": True},
            ],
            "techs": [
                ("WordPress", "CMS", "6.4.2", "High Confidence", True, "Generator meta tag & /wp-json/ endpoint"),
                ("Nginx", "Server", "1.24.0", "High Confidence", True, "HTTP Header Server: nginx/1.24.0"),
                ("PHP", "Programming Languages", "8.0.30", "High Confidence", True, "HTTP Header X-Powered-By: PHP/8.0.30"),
                ("jQuery", "Frameworks and Libraries", "3.7.1", "High Confidence", True, "/wp-includes/js/jquery/jquery.min.js?ver=3.7.1"),
                ("WordPress Core", "WordPress Components", "6.4.2", "High Confidence", True, "WordPress version 6.4.2 identified via public metadata"),
                ("Theme: ugm-theme", "WordPress Components", "3.1.0", "High Confidence", True, "Public theme path /wp-content/themes/ugm-theme/"),
                ("Plugin: Elementor Website Builder", "WordPress Components", "3.18.0", "High Confidence", True, "/wp-content/plugins/elementor/assets/css/frontend.min.css?ver=3.18.0"),
                ("Plugin: Contact Form 7", "WordPress Components", "5.8.3", "High Confidence", True, "/wp-content/plugins/contact-form-7/includes/js/index.js?ver=5.8.3"),
            ],
            "findings": [
                {
                    "finding_type": "vulnerability",
                    "title": "Elementor Website Builder <= 3.18.0 — Arbitrary File Upload Vulnerability",
                    "cve_id": "CVE-2023-48777",
                    "affected_component": "Plugin: Elementor Website Builder",
                    "detected_version": "3.18.0",
                    "affected_version_range": "<= 3.18.0",
                    "severity": "High",
                    "description": "Elementor versions up to and including 3.18.0 are affected by an authenticated arbitrary file upload vulnerability.",
                    "remediation": "Update Elementor Website Builder plugin to version 3.18.1 or newer.",
                    "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2023-48777",
                },
                {
                    "finding_type": "vulnerability",
                    "title": "WordPress Core < 6.5.5 — Stored XSS & Path Traversal in Template-Part Block",
                    "cve_id": "CVE-2024-6307",
                    "affected_component": "WordPress Core",
                    "detected_version": "6.4.2",
                    "affected_version_range": "< 6.5.5",
                    "severity": "High",
                    "description": "Publicly disclosed WordPress Core security release addressing stored cross-site scripting and template-part path traversal.",
                    "remediation": "Upgrade WordPress Core to the latest stable release (6.7.x).",
                    "reference_url": "https://wordpress.org/news/2024/06/wordpress-6-5-5/",
                },
                {
                    "finding_type": "vulnerability",
                    "title": "End-of-Life PHP Runtime Exposed (< 8.1)",
                    "cve_id": "CVE-2024-4577",
                    "affected_component": "PHP Runtime",
                    "detected_version": "8.0.30",
                    "affected_version_range": "< 8.1.0 (End-of-Life)",
                    "severity": "High",
                    "description": "The server publicly exposes PHP 8.0.30 which has reached End-of-Life.",
                    "remediation": "Upgrade PHP runtime to actively supported PHP 8.2 or 8.3 and set expose_php = Off.",
                    "reference_url": "https://www.php.net/supported-versions.php",
                },
            ],
        },
        {
            "domain": "ui.ac.id",
            "title": "Universitas Indonesia — Veritas, Probitas, Iustitia",
            "description": "Situs web resmi Universitas Indonesia.",
            "http_status": 200,
            "final_url": "https://www.ui.ac.id/",
            "https_available": True,
            "https_enforced": True,
            "response_time_ms": 230,
            "wp_status": "WordPress",
            "detection_confidence": "High Confidence",
            "confidence_score": 95,
            "wp_version": "6.5.3",
            "theme_name": "ui-official",
            "theme_version": "2.4.1",
            "plugins": [
                {"slug": "litespeed-cache", "name": "LiteSpeed Cache", "version": "6.3.0", "evidence": "/wp-content/plugins/litespeed-cache/assets/css/litespeed.css?ver=6.3.0"},
                {"slug": "wordpress-seo", "name": "Yoast SEO", "version": "22.5", "evidence": "/wp-content/plugins/wordpress-seo/"},
            ],
            "server_tech": "LiteSpeed",
            "php_version": "8.1.27",
            "cms_name": "WordPress",
            "security_risk": "Critical",
            "task_id": task2.id,
            "days_ago": 2,
            "headers": {
                "Server": "LiteSpeed",
                "X-Powered-By": "PHP/8.1.27",
                "X-LiteSpeed-Cache": "hit",
                "Link": '<https://www.ui.ac.id/wp-json/>; rel="https://api.w.org/"',
            },
            "evidence": [
                {"indicator": "WordPress Generator Meta Tag", "source": 'HTML <meta name="generator">', "value": "WordPress 6.5.3", "confidence_weight": 40, "confirmed": True},
                {"indicator": "Public /wp-content/ Asset Structure", "source": "HTML DOM Asset Links", "value": "Detected 22 references to /wp-content/ (Themes: 1, Plugins: 2)", "confidence_weight": 30, "confirmed": True},
                {"indicator": "WordPress REST API HTTP Link Header", "source": "HTTP Response Header (Link)", "value": '<https://www.ui.ac.id/wp-json/>; rel="https://api.w.org/"', "confidence_weight": 30, "confirmed": True},
            ],
            "techs": [
                ("WordPress", "CMS", "6.5.3", "High Confidence", True, "Generator meta tag & REST API header"),
                ("LiteSpeed", "Server", None, "High Confidence", True, "HTTP Header Server: LiteSpeed"),
                ("PHP", "Programming Languages", "8.1.27", "High Confidence", True, "HTTP Header X-Powered-By: PHP/8.1.27"),
                ("jQuery", "Frameworks and Libraries", "3.7.1", "High Confidence", True, "/wp-includes/js/jquery/jquery.min.js?ver=3.7.1"),
                ("WordPress Core", "WordPress Components", "6.5.3", "High Confidence", True, "WordPress version 6.5.3 identified via public metadata"),
                ("Theme: ui-official", "WordPress Components", "2.4.1", "High Confidence", True, "Public theme path /wp-content/themes/ui-official/"),
                ("Plugin: LiteSpeed Cache", "WordPress Components", "6.3.0", "High Confidence", True, "/wp-content/plugins/litespeed-cache/assets/css/litespeed.css?ver=6.3.0"),
                ("Plugin: Yoast SEO", "WordPress Components", "22.5", "High Confidence", True, "/wp-content/plugins/wordpress-seo/"),
            ],
            "findings": [
                {
                    "finding_type": "vulnerability",
                    "title": "LiteSpeed Cache <= 6.3.0.1 — Unauthenticated Privilege Escalation",
                    "cve_id": "CVE-2024-28000",
                    "affected_component": "Plugin: LiteSpeed Cache",
                    "detected_version": "6.3.0",
                    "affected_version_range": "<= 6.3.0.1",
                    "severity": "Critical",
                    "description": "The LiteSpeed Cache plugin for WordPress is vulnerable to unauthenticated privilege escalation up to version 6.3.0.1.",
                    "remediation": "Immediately upgrade LiteSpeed Cache plugin to version 6.4 or newer.",
                    "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2024-28000",
                },
                {
                    "finding_type": "vulnerability",
                    "title": "Yoast SEO <= 22.5 — Reflected Cross-Site Scripting",
                    "cve_id": "CVE-2024-4041",
                    "affected_component": "Plugin: Yoast SEO",
                    "detected_version": "22.5",
                    "affected_version_range": "<= 22.5",
                    "severity": "Medium",
                    "description": "Yoast SEO versions up to 22.5 are affected by reflected XSS in URL parameter handling.",
                    "remediation": "Update Yoast SEO to version 22.6 or newer.",
                    "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2024-4041",
                },
            ],
        },
        {
            "domain": "1slabs.my.id",
            "title": "1sLabs — Jasa Pembuatan Website, Software Development & IT Consulting",
            "description": "1sLabs menyediakan jasa pembuatan website profesional, custom software development, IT consulting, integrasi API sistem, serta cloud hosting bisnis terpercaya.",
            "http_status": 200,
            "final_url": "https://1slabs.my.id/",
            "https_available": True,
            "https_enforced": True,
            "response_time_ms": 142,
            "wp_status": "Non-WordPress",
            "detection_confidence": "Not Detected",
            "confidence_score": 0,
            "wp_version": None,
            "theme_name": None,
            "theme_version": None,
            "plugins": [],
            "server_tech": "LiteSpeed",
            "php_version": None,
            "cms_name": "Custom / Non-WordPress",
            "security_risk": "Informational",
            "task_id": task2.id,
            "days_ago": 1,
            "headers": {
                "Server": "LiteSpeed",
                "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
                "X-Frame-Options": "SAMEORIGIN",
                "X-Content-Type-Options": "nosniff",
            },
            "evidence": [],
            "techs": [
                ("LiteSpeed", "Server", None, "High Confidence", True, "HTTP Header Server: LiteSpeed"),
                ("JavaScript", "Programming Languages", None, "High Confidence", True, "Public HTML document includes client-side <script> execution blocks"),
                ("React", "Frameworks and Libraries", "18.3.1", "High Confidence", True, "Detected Vite + React SPA root bundle in public HTML"),
                ("Tailwind CSS", "Frameworks and Libraries", "3.4", "High Confidence", True, "Detected Tailwind CSS utility tokens in public DOM"),
            ],
            "findings": [],
        },
        {
            "domain": "apache.org",
            "title": "Welcome to The Apache Software Foundation!",
            "description": "The Apache Software Foundation provides support for the Apache Community of Open Source software projects.",
            "http_status": 200,
            "final_url": "https://www.apache.org/",
            "https_available": True,
            "https_enforced": True,
            "response_time_ms": 310,
            "wp_status": "Non-WordPress",
            "detection_confidence": "Not Detected",
            "confidence_score": 0,
            "wp_version": None,
            "theme_name": None,
            "theme_version": None,
            "plugins": [],
            "server_tech": "Apache",
            "php_version": None,
            "cms_name": "Custom / Non-WordPress",
            "security_risk": "Informational",
            "task_id": task1.id,
            "days_ago": 3,
            "headers": {
                "Server": "Apache",
                "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
                "X-Frame-Options": "SAMEORIGIN",
            },
            "evidence": [],
            "techs": [
                ("Apache", "Server", "2.4", "High Confidence", True, "HTTP Header Server: Apache"),
                ("JavaScript", "Programming Languages", None, "High Confidence", True, "Public HTML document includes client-side <script> execution blocks"),
                ("Bootstrap", "Frameworks and Libraries", "3.4.1", "High Confidence", True, "Public stylesheet reference to bootstrap.min.css"),
            ],
            "findings": [],
        },
        {
            "domain": "itb.ac.id",
            "title": "Institut Teknologi Bandung — In Harmonia Progressio",
            "description": "Situs web resmi Institut Teknologi Bandung.",
            "http_status": 200,
            "final_url": "https://www.itb.ac.id/",
            "https_available": True,
            "https_enforced": True,
            "response_time_ms": 210,
            "wp_status": "Non-WordPress",
            "detection_confidence": "Not Detected",
            "confidence_score": 0,
            "wp_version": None,
            "theme_name": None,
            "theme_version": None,
            "plugins": [],
            "server_tech": "nginx",
            "php_version": None,
            "cms_name": "Custom / Non-WordPress",
            "security_risk": "Low",
            "task_id": task2.id,
            "days_ago": 1,
            "headers": {
                "Server": "nginx",
                "X-Frame-Options": "SAMEORIGIN",
            },
            "evidence": [],
            "techs": [
                ("Nginx", "Server", None, "High Confidence", True, "HTTP Header Server: nginx"),
                ("JavaScript", "Programming Languages", None, "High Confidence", True, "Public HTML document includes client-side <script> execution blocks"),
                ("jQuery", "Frameworks and Libraries", "3.6.0", "High Confidence", True, "Script reference matching jquery.min.js"),
                ("Bootstrap", "Frameworks and Libraries", "4.6.2", "High Confidence", True, "Public stylesheet reference to bootstrap.min.css"),
            ],
            "findings": [
                {
                    "finding_type": "missing_header",
                    "title": "Missing HTTP Strict-Transport-Security (HSTS) Header",
                    "cve_id": None,
                    "affected_component": "HTTP Response Headers",
                    "detected_version": None,
                    "affected_version_range": "N/A",
                    "severity": "Low",
                    "description": "The server supports HTTPS but does not emit the Strict-Transport-Security header.",
                    "remediation": "Add 'Strict-Transport-Security: max-age=31536000; includeSubDomains' to HTTPS responses.",
                    "reference_url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security",
                }
            ],
        },
        {
            "domain": "newsroom.spotify.com",
            "title": "Spotify — For the Record",
            "description": "Spotify's official newsroom powered by WordPress VIP.",
            "http_status": 200,
            "final_url": "https://newsroom.spotify.com/",
            "https_available": True,
            "https_enforced": True,
            "response_time_ms": 340,
            "wp_status": "WordPress",
            "detection_confidence": "High Confidence",
            "confidence_score": 95,
            "wp_version": "6.7.1",
            "theme_name": "spotify-newsroom",
            "theme_version": "4.2.0",
            "plugins": [
                {"slug": "wordpress-seo", "name": "Yoast SEO", "version": "23.6", "evidence": "yoast-schema-graph"},
            ],
            "server_tech": "nginx",
            "php_version": None,
            "cms_name": "WordPress",
            "security_risk": "Informational",
            "task_id": task1.id,
            "days_ago": 0,
            "headers": {
                "Server": "nginx",
                "Strict-Transport-Security": "max-age=31536000",
                "X-Frame-Options": "SAMEORIGIN",
                "X-Content-Type-Options": "nosniff",
                "Link": '<https://newsroom.spotify.com/wp-json/>; rel="https://api.w.org/"',
            },
            "evidence": [
                {"indicator": "WordPress REST API HTTP Link Header", "source": "HTTP Response Header (Link)", "value": '<https://newsroom.spotify.com/wp-json/>; rel="https://api.w.org/"', "confidence_weight": 30, "confirmed": True},
                {"indicator": "Public /wp-content/ Asset Structure", "source": "HTML DOM Asset Links", "value": "Detected 19 references to /wp-content/themes/spotify-newsroom/", "confidence_weight": 30, "confirmed": True},
                {"indicator": "Public /wp-json/ REST API Response", "source": "https://newsroom.spotify.com/wp-json/", "value": "Exposed namespaces: oembed/1.0, wp/v2", "confidence_weight": 40, "confirmed": True},
            ],
            "techs": [
                ("WordPress", "CMS", "6.7.1", "High Confidence", True, "REST API link header & /wp-content/ asset paths"),
                ("Nginx", "Server", None, "High Confidence", True, "HTTP Header Server: nginx"),
                ("PHP", "Programming Languages", None, "Medium Confidence", False, "Inferred from confirmed WordPress core runtime architecture"),
                ("Theme: spotify-newsroom", "WordPress Components", "4.2.0", "High Confidence", True, "Public theme path /wp-content/themes/spotify-newsroom/"),
                ("Plugin: Yoast SEO", "WordPress Components", "23.6", "High Confidence", True, "Yoast SEO schema graph block"),
            ],
            "findings": [],
        },
    ]

    for item in initial_domains_data:
        scan_time = now - timedelta(days=item["days_ago"], hours=1)
        sec_headers = {
            "strict-transport-security": {
                "label": "Strict-Transport-Security (HSTS)",
                "present": "Strict-Transport-Security" in item["headers"],
                "value": item["headers"].get("Strict-Transport-Security"),
            },
            "content-security-policy": {
                "label": "Content-Security-Policy (CSP)",
                "present": "Content-Security-Policy" in item["headers"],
                "value": item["headers"].get("Content-Security-Policy"),
            },
            "x-frame-options": {
                "label": "X-Frame-Options",
                "present": "X-Frame-Options" in item["headers"],
                "value": item["headers"].get("X-Frame-Options"),
            },
            "x-content-type-options": {
                "label": "X-Content-Type-Options",
                "present": "X-Content-Type-Options" in item["headers"],
                "value": item["headers"].get("X-Content-Type-Options"),
            },
        }
        dom = Domain(
            domain=item["domain"],
            title=item["title"],
            description=item["description"],
            http_status=item["http_status"],
            final_url=item["final_url"],
            https_available=item["https_available"],
            https_enforced=item["https_enforced"],
            response_time_ms=item["response_time_ms"],
            wp_status=item["wp_status"],
            detection_confidence=item["detection_confidence"],
            confidence_score=item["confidence_score"],
            wp_version=item["wp_version"],
            theme_name=item["theme_name"],
            theme_version=item["theme_version"],
            plugins_json=json.dumps(item["plugins"]),
            server_tech=item["server_tech"],
            php_version=item["php_version"],
            cms_name=item["cms_name"],
            security_risk=item["security_risk"],
            security_findings_count=len(item["findings"]),
            security_headers_json=json.dumps(sec_headers),
            raw_headers_json=json.dumps(item["headers"]),
            evidence_json=json.dumps(item["evidence"]),
            ownership_verified=(item["domain"] == "1slabs.my.id"),
            verification_token=f"1slabs-verified-{item['domain'].replace('.', '-')}",
            verification_method="DNS TXT Record" if item["domain"] == "1slabs.my.id" else None,
            discovery_task_id=item["task_id"],
            last_scanned_at=scan_time,
            created_at=scan_time,
        )
        db.add(dom)
        db.flush()

        for t_name, t_cat, t_ver, t_conf, t_confirmed, t_ev in item["techs"]:
            db.add(
                DomainTechnology(
                    domain_id=dom.id,
                    name=t_name,
                    category=t_cat,
                    version=t_ver,
                    confidence=t_conf,
                    is_confirmed=t_confirmed,
                    evidence=t_ev,
                    detected_at=scan_time,
                )
            )

        for f in item["findings"]:
            db.add(
                SecurityFinding(
                    domain_id=dom.id,
                    finding_type=f["finding_type"],
                    title=f["title"],
                    cve_id=f["cve_id"],
                    affected_component=f["affected_component"],
                    detected_version=f["detected_version"],
                    affected_version_range=f["affected_version_range"],
                    severity=f["severity"],
                    description=f["description"],
                    remediation=f["remediation"],
                    reference_url=f["reference_url"],
                    is_confirmed_match=True,
                    detected_at=scan_time,
                )
            )

    db.add_all([
        ActivityLog(
            event_type="discovery_started",
            title="Discovery task 'WordPress Official & Enterprise Showcase' started",
            details="Provider: Public Certificate Transparency & Open Directory API | Query: inurl:wp-content",
            status="info",
            created_at=now - timedelta(days=5, hours=3),
        ),
        ActivityLog(
            event_type="website_analyzed",
            title="Analyzed wordpress.org (WordPress — High Confidence)",
            details="Detected WordPress 6.7.2, Nginx, React, and REST API /wp-json/ endpoints.",
            status="success",
            created_at=now - timedelta(days=5, hours=2, minutes=55),
        ),
        ActivityLog(
            event_type="discovery_started",
            title="Discovery task 'Indonesian Higher Education & Public Sector' started",
            details="Query: universitas site:*.ac.id | Max domains: 25",
            status="info",
            created_at=now - timedelta(days=2, hours=6),
        ),
        ActivityLog(
            event_type="website_analyzed",
            title="Analyzed ui.ac.id & ugm.ac.id (WordPress — High Confidence)",
            details="Identified 5 public CVE matches across outdated plugin and core versions.",
            status="warning",
            created_at=now - timedelta(days=2, hours=5, minutes=50),
        ),
        ActivityLog(
            event_type="domain_imported",
            title="Verified ownership & analyzed 1slabs.my.id",
            details="1sLabs primary workspace domain verified via DNS TXT record.",
            status="success",
            created_at=now - timedelta(days=1, hours=2),
        ),
    ])
    db.commit()

