from typing import Dict, Any, List, Optional, Tuple


LATEST_WP_VERSION = "6.7.2"
MINIMUM_SUPPORTED_WP_BRANCH = (6, 6, 0)

# Curated Public Vulnerability Catalog (NVD / CVE / Wordfence Public Advisories)
# Only matched when both component slug/name AND version are reliably established.
PUBLIC_VULNERABILITY_CATALOG: List[Dict[str, Any]] = [
    {
        "component_type": "wordpress_core",
        "slug": "wordpress",
        "component_name": "WordPress Core",
        "max_vulnerable_version": (6, 5, 4),
        "affected_range": "< 6.5.5",
        "cve_id": "CVE-2024-6307",
        "title": "WordPress Core < 6.5.5 — Stored XSS & Path Traversal in Template-Part Block",
        "severity": "High",
        "description": (
            "Publicly disclosed WordPress Core security release addressing stored cross-site scripting "
            "and template-part path traversal vulnerabilities affecting versions prior to 6.5.5."
        ),
        "remediation": "Upgrade WordPress Core to the latest stable release (6.5.5+ or 6.7.x).",
        "reference_url": "https://wordpress.org/news/2024/06/wordpress-6-5-5/",
    },
    {
        "component_type": "wordpress_core",
        "slug": "wordpress",
        "component_name": "WordPress Core",
        "max_vulnerable_version": (6, 4, 2),
        "affected_range": "<= 6.4.2",
        "cve_id": "CVE-2024-31210",
        "title": "WordPress Core <= 6.4.2 — Remote Code Execution via POP Chain / Theme Upload",
        "severity": "High",
        "description": (
            "Older WordPress 6.4.x installations prior to maintenance security releases contain "
            "publicly documented deserialization and privilege escalation exposures."
        ),
        "remediation": "Update WordPress Core to the latest patched maintenance version.",
        "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2024-31210",
    },
    {
        "component_type": "plugin",
        "slug": "elementor",
        "component_name": "Elementor Website Builder",
        "max_vulnerable_version": (3, 18, 0),
        "affected_range": "<= 3.18.0",
        "cve_id": "CVE-2023-48777",
        "title": "Elementor Website Builder <= 3.18.0 — Arbitrary File Upload Vulnerability",
        "severity": "High",
        "description": (
            "Elementor versions up to and including 3.18.0 are affected by an authenticated arbitrary "
            "file upload vulnerability via unfiltered attachment uploads."
        ),
        "remediation": "Update Elementor Website Builder plugin to version 3.18.1 or newer.",
        "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2023-48777",
    },
    {
        "component_type": "plugin",
        "slug": "litespeed-cache",
        "component_name": "LiteSpeed Cache",
        "max_vulnerable_version": (6, 3, 0),
        "affected_range": "<= 6.3.0.1",
        "cve_id": "CVE-2024-28000",
        "title": "LiteSpeed Cache <= 6.3.0.1 — Unauthenticated Privilege Escalation",
        "severity": "Critical",
        "description": (
            "The LiteSpeed Cache plugin for WordPress is vulnerable to unauthenticated privilege "
            "escalation due to weak hash validation in user simulation up to version 6.3.0.1."
        ),
        "remediation": "Immediately upgrade LiteSpeed Cache plugin to version 6.4 or newer.",
        "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2024-28000",
    },
    {
        "component_type": "plugin",
        "slug": "contact-form-7",
        "component_name": "Contact Form 7",
        "max_vulnerable_version": (5, 8, 3),
        "affected_range": "< 5.8.4",
        "cve_id": "CVE-2023-6449",
        "title": "Contact Form 7 < 5.8.4 — Arbitrary File Upload via SWFUpload",
        "severity": "Medium",
        "description": (
            "Contact Form 7 versions prior to 5.8.4 contain an issue in form submission validation "
            "reported in public vulnerability advisories."
        ),
        "remediation": "Update Contact Form 7 plugin to version 5.8.4 or higher.",
        "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2023-6449",
    },
    {
        "component_type": "plugin",
        "slug": "woocommerce",
        "component_name": "WooCommerce",
        "max_vulnerable_version": (8, 7, 0),
        "affected_range": "<= 8.7.0",
        "cve_id": "CVE-2024-37297",
        "title": "WooCommerce <= 8.7.0 — Cross-Site Scripting & Order Attribution Exposure",
        "severity": "Medium",
        "description": (
            "WooCommerce versions up to 8.7.0 are vulnerable to input sanitization issues in the "
            "Order Attribution feature."
        ),
        "remediation": "Upgrade WooCommerce to version 8.8.0 or later.",
        "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2024-37297",
    },
    {
        "component_type": "plugin",
        "slug": "revslider",
        "component_name": "Slider Revolution",
        "max_vulnerable_version": (6, 6, 20),
        "affected_range": "<= 6.6.20",
        "cve_id": "CVE-2024-34443",
        "title": "Slider Revolution <= 6.6.20 — Stored Cross-Site Scripting",
        "severity": "Medium",
        "description": (
            "Slider Revolution versions up to 6.6.20 contain insufficient input sanitization on slider "
            "attributes allowing stored XSS."
        ),
        "remediation": "Update Slider Revolution to version 6.7.0 or later.",
        "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2024-34443",
    },
    {
        "component_type": "plugin",
        "slug": "wordpress-seo",
        "component_name": "Yoast SEO",
        "max_vulnerable_version": (22, 5, 0),
        "affected_range": "<= 22.5",
        "cve_id": "CVE-2024-4041",
        "title": "Yoast SEO <= 22.5 — Reflected Cross-Site Scripting",
        "severity": "Medium",
        "description": (
            "Yoast SEO versions up to 22.5 are affected by reflected XSS in URL parameter handling."
        ),
        "remediation": "Update Yoast SEO to version 22.6 or newer.",
        "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2024-4041",
    },
    {
        "component_type": "php",
        "slug": "php",
        "component_name": "PHP Runtime",
        "max_vulnerable_version": (8, 0, 99),
        "affected_range": "< 8.1.0 (End-of-Life)",
        "cve_id": "CVE-2024-4577",
        "title": "End-of-Life PHP Runtime Exposed (< 8.1)",
        "severity": "High",
        "description": (
            "The server publicly exposes an End-of-Life PHP version below 8.1 that no longer receives "
            "upstream security patches from the PHP Group."
        ),
        "remediation": "Upgrade PHP runtime to actively supported PHP 8.2 or 8.3 and set expose_php = Off.",
        "reference_url": "https://www.php.net/supported-versions.php",
    },
    {
        "component_type": "theme",
        "slug": "astra",
        "component_name": "Astra Theme",
        "max_vulnerable_version": (4, 6, 4),
        "affected_range": "<= 4.6.4",
        "cve_id": "CVE-2024-2120",
        "title": "Astra Theme <= 4.6.4 — Authenticated Stored Cross-Site Scripting",
        "severity": "Medium",
        "description": (
            "Astra theme versions up to and including 4.6.4 contain insufficient sanitization on custom "
            "layout and heading attributes."
        ),
        "remediation": "Update Astra WordPress theme to version 4.6.5 or newer.",
        "reference_url": "https://www.wordfence.com/threat-intel/vulnerabilities/wordpress-themes/astra",
    },
    {
        "component_type": "theme",
        "slug": "hello-elementor",
        "component_name": "Hello Elementor Theme",
        "max_vulnerable_version": (3, 0, 1),
        "affected_range": "<= 3.0.1",
        "cve_id": "CVE-2024-2487",
        "title": "Hello Elementor Theme <= 3.0.1 — Sensitive Information Exposure via Onboarding",
        "severity": "Medium",
        "description": (
            "Hello Elementor versions up to 3.0.1 are documented in public Wordfence advisories."
        ),
        "remediation": "Update Hello Elementor theme to the latest stable version.",
        "reference_url": "https://www.wordfence.com/threat-intel/vulnerabilities/wordpress-themes/hello-elementor",
    },
    {
        "component_type": "theme",
        "slug": "flatsome",
        "component_name": "Flatsome Theme",
        "max_vulnerable_version": (3, 17, 5),
        "affected_range": "<= 3.17.5",
        "cve_id": "CVE-2023-40555",
        "title": "Flatsome Theme <= 3.17.5 — Unauthenticated PHP Object Injection",
        "severity": "Critical",
        "description": (
            "Flatsome WooCommerce theme versions prior to 3.17.6 contain a critical unauthenticated "
            "object injection vulnerability in UX Builder handling."
        ),
        "remediation": "Immediately update Flatsome theme to version 3.17.6 or newer.",
        "reference_url": "https://nvd.nist.gov/vuln/detail/CVE-2023-40555",
    },
]

SEVERITY_RANK = {
    "Critical": 5,
    "High": 4,
    "Medium": 3,
    "Low": 2,
    "Informational": 1,
    "Unknown": 0,
}


def parse_semver(version_str: Optional[str]) -> Optional[Tuple[int, int, int]]:
    if not version_str:
        return None
    clean = version_str.strip().split("-")[0]
    parts = clean.split(".")
    nums: List[int] = []
    for p in parts[:3]:
        if p.isdigit():
            nums.append(int(p))
        else:
            return None
    if not nums:
        return None
    while len(nums) < 3:
        nums.append(0)
    return (nums[0], nums[1], nums[2])


def evaluate_security_posture(scan_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Performs non-intrusive, passive security posture evaluation based strictly on
    publicly observable metadata, headers, and reliably established component versions.
    """
    if not scan_result.get("success"):
        return {
            "overall_risk": "Unknown",
            "findings": [],
            "security_headers": {},
        }

    headers = scan_result.get("resp_headers_lower", {})
    findings: List[Dict[str, Any]] = []

    # 1. Evaluate Basic Security HTTP Headers
    header_checks = {
        "strict-transport-security": {
            "label": "Strict-Transport-Security (HSTS)",
            "present": "strict-transport-security" in headers,
            "value": headers.get("strict-transport-security"),
        },
        "content-security-policy": {
            "label": "Content-Security-Policy (CSP)",
            "present": "content-security-policy" in headers,
            "value": headers.get("content-security-policy"),
        },
        "x-frame-options": {
            "label": "X-Frame-Options",
            "present": "x-frame-options" in headers,
            "value": headers.get("x-frame-options"),
        },
        "x-content-type-options": {
            "label": "X-Content-Type-Options",
            "present": "x-content-type-options" in headers,
            "value": headers.get("x-content-type-options"),
        },
        "referrer-policy": {
            "label": "Referrer-Policy",
            "present": "referrer-policy" in headers,
            "value": headers.get("referrer-policy"),
        },
        "permissions-policy": {
            "label": "Permissions-Policy",
            "present": "permissions-policy" in headers,
            "value": headers.get("permissions-policy"),
        },
    }

    # 2. Check HTTPS Availability
    if not scan_result.get("https_available"):
        findings.append({
            "finding_type": "transport_security",
            "title": "HTTPS Transport Encryption Not Available",
            "cve_id": None,
            "affected_component": "TLS / HTTPS Configuration",
            "detected_version": None,
            "affected_version_range": "HTTP-only",
            "severity": "High",
            "description": (
                "The domain responded over unencrypted HTTP and failed to establish a valid HTTPS connection. "
                "Authentication cookies and traffic may be exposed in transit."
            ),
            "remediation": "Provision a TLS certificate (e.g., Let's Encrypt) and enforce HTTPS redirects.",
            "reference_url": "https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security",
            "is_confirmed_match": True,
        })
    elif not header_checks["strict-transport-security"]["present"]:
        findings.append({
            "finding_type": "missing_header",
            "title": "Missing HTTP Strict-Transport-Security (HSTS) Header",
            "cve_id": None,
            "affected_component": "HTTP Response Headers",
            "detected_version": None,
            "affected_version_range": "N/A",
            "severity": "Low",
            "description": (
                "The server supports HTTPS but does not emit the Strict-Transport-Security header to instruct "
                "browsers to strictly enforce HTTPS connections."
            ),
            "remediation": "Add 'Strict-Transport-Security: max-age=31536000; includeSubDomains' to HTTPS responses.",
            "reference_url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security",
            "is_confirmed_match": True,
        })

    missing_core_headers = [
        info["label"]
        for key, info in header_checks.items()
        if key in ("x-frame-options", "x-content-type-options") and not info["present"]
    ]
    if missing_core_headers:
        findings.append({
            "finding_type": "missing_header",
            "title": f"Missing Defensive Security Headers ({', '.join(missing_core_headers)})",
            "cve_id": None,
            "affected_component": "HTTP Response Headers",
            "detected_version": None,
            "affected_version_range": "N/A",
            "severity": "Informational",
            "description": (
                f"Public HTTP responses omit standard defensive browser headers: {', '.join(missing_core_headers)}."
            ),
            "remediation": (
                "Configure web server to return X-Frame-Options: SAMEORIGIN and X-Content-Type-Options: nosniff."
            ),
            "reference_url": "https://owasp.org/www-project-secure-headers/",
            "is_confirmed_match": True,
        })

    # 3. WordPress Version Exposure & Outdated Version Check
    wp_status = scan_result.get("wp_status")
    wp_version = scan_result.get("wp_version")
    wp_semver = parse_semver(wp_version)

    if wp_status == "WordPress" and wp_version:
        findings.append({
            "finding_type": "version_exposure",
            "title": f"Public WordPress Core Version Disclosure (v{wp_version})",
            "cve_id": None,
            "affected_component": "WordPress Core",
            "detected_version": wp_version,
            "affected_version_range": wp_version,
            "severity": "Informational",
            "description": (
                f"WordPress version {wp_version} is publicly observable in HTML generator metadata or core asset query parameters."
            ),
            "remediation": (
                "Keep WordPress Core updated to the latest stable version and optionally remove the wp_generator hook."
            ),
            "reference_url": "https://developer.wordpress.org/reference/functions/wp_generator/",
            "is_confirmed_match": True,
        })

        if wp_semver and wp_semver < MINIMUM_SUPPORTED_WP_BRANCH:
            findings.append({
                "finding_type": "outdated_core",
                "title": f"Outdated WordPress Core Installation Detected (v{wp_version})",
                "cve_id": None,
                "affected_component": "WordPress Core",
                "detected_version": wp_version,
                "affected_version_range": f"< {'.'.join(map(str, MINIMUM_SUPPORTED_WP_BRANCH))}",
                "severity": "Medium",
                "description": (
                    f"Detected WordPress version {wp_version} is behind the current active release branch ({LATEST_WP_VERSION})."
                ),
                "remediation": f"Test and upgrade WordPress Core to the latest release ({LATEST_WP_VERSION}).",
                "reference_url": "https://wordpress.org/download/releases/",
                "is_confirmed_match": True,
            })

        # Match WordPress Core against Public Vulnerability Catalog
        if wp_semver:
            for adv in PUBLIC_VULNERABILITY_CATALOG:
                if adv["component_type"] == "wordpress_core" and wp_semver <= adv["max_vulnerable_version"]:
                    findings.append({
                        "finding_type": "vulnerability",
                        "title": adv["title"],
                        "cve_id": adv["cve_id"],
                        "affected_component": adv["component_name"],
                        "detected_version": wp_version,
                        "affected_version_range": adv["affected_range"],
                        "severity": adv["severity"],
                        "description": adv["description"],
                        "remediation": adv["remediation"],
                        "reference_url": adv["reference_url"],
                        "is_confirmed_match": True,
                    })

    # 4. Plugin & Theme Version Exposure and Vulnerability Matching
    for plugin in scan_result.get("plugins", []):
        p_slug = plugin.get("slug")
        p_name = plugin.get("name") or p_slug
        p_ver = plugin.get("version")
        p_semver = parse_semver(p_ver)

        if p_ver and p_semver:
            for adv in PUBLIC_VULNERABILITY_CATALOG:
                if adv["component_type"] == "plugin" and adv["slug"] == p_slug:
                    if p_semver <= adv["max_vulnerable_version"]:
                        findings.append({
                            "finding_type": "vulnerability",
                            "title": adv["title"],
                            "cve_id": adv["cve_id"],
                            "affected_component": f"Plugin: {p_name}",
                            "detected_version": p_ver,
                            "affected_version_range": adv["affected_range"],
                            "severity": adv["severity"],
                            "description": adv["description"],
                            "evidence": f"Public asset {plugin.get('evidence', '')} exposed version {p_ver}",
                            "remediation": adv["remediation"],
                            "reference_url": adv["reference_url"],
                            "is_confirmed_match": True,
                        })

    theme_slug = scan_result.get("theme_name")
    theme_ver = scan_result.get("theme_version")
    theme_semver = parse_semver(theme_ver)
    if theme_slug and theme_ver and theme_semver:
        for adv in PUBLIC_VULNERABILITY_CATALOG:
            if adv["component_type"] == "theme" and adv["slug"] == theme_slug.lower():
                if theme_semver <= adv["max_vulnerable_version"]:
                    findings.append({
                        "finding_type": "vulnerability",
                        "title": adv["title"],
                        "cve_id": adv["cve_id"],
                        "affected_component": f"Theme: {adv['component_name']}",
                        "detected_version": theme_ver,
                        "affected_version_range": adv["affected_range"],
                        "severity": adv["severity"],
                        "description": adv["description"],
                        "evidence": f"/wp-content/themes/{theme_slug}/ asset exposed version {theme_ver}",
                        "remediation": adv["remediation"],
                        "reference_url": adv["reference_url"],
                        "is_confirmed_match": True,
                    })

    # 5. PHP Version Exposure & EOL Check
    php_version = scan_result.get("php_version")
    php_semver = parse_semver(php_version)
    if php_version:
        findings.append({
            "finding_type": "version_exposure",
            "title": f"Public PHP Version Disclosure (PHP/{php_version})",
            "cve_id": None,
            "affected_component": "PHP Runtime",
            "detected_version": php_version,
            "affected_version_range": php_version,
            "severity": "Low",
            "description": (
                f"The X-Powered-By HTTP header publicly discloses the exact PHP runtime version (PHP/{php_version})."
            ),
            "remediation": "Set 'expose_php = Off' in php.ini to suppress version disclosure in HTTP headers.",
            "reference_url": "https://www.php.net/manual/en/ini.core.php#ini.expose-php",
            "is_confirmed_match": True,
        })
        if php_semver:
            for adv in PUBLIC_VULNERABILITY_CATALOG:
                if adv["component_type"] == "php" and php_semver <= adv["max_vulnerable_version"]:
                    findings.append({
                        "finding_type": "vulnerability",
                        "title": adv["title"],
                        "cve_id": adv["cve_id"],
                        "affected_component": adv["component_name"],
                        "detected_version": php_version,
                        "affected_version_range": adv["affected_range"],
                        "severity": adv["severity"],
                        "description": adv["description"],
                        "remediation": adv["remediation"],
                        "reference_url": adv["reference_url"],
                        "is_confirmed_match": True,
                    })

    # Determine Overall Risk Classification
    overall_risk = "Informational"
    max_rank = 1
    for f in findings:
        rank = SEVERITY_RANK.get(f["severity"], 1)
        if rank > max_rank:
            max_rank = rank
            overall_risk = f["severity"]

    return {
        "overall_risk": overall_risk,
        "findings": findings,
        "security_headers": header_checks,
    }

