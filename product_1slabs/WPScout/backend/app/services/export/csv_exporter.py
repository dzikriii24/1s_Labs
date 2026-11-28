import csv
import io
import json
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session

from app.models.models import (
    Domain,
    DomainTechnology,
    SecurityFinding,
    WebsiteAuthorization,
    WebsiteConnection,
    LoginEndpoint,
)

FORMULA_TRIGGERS = ("=", "+", "-", "@", "\t", "\r")


def sanitize_csv_value(val: Any) -> str:
    """
    Escapes CSV cell values to prevent spreadsheet formula injection (CSV Injection).
    Prefixes any string starting with =, +, -, @, tab, or carriage return with a single quote.
    """
    if val is None:
        return ""
    if isinstance(val, bool):
        return "Yes" if val else "No"
    text = str(val).strip()
    if text and text.startswith(FORMULA_TRIGGERS):
        return "'" + text
    return text


DEFAULT_DOMAIN_COLUMNS = [
    "domain",
    "title",
    "wp_status",
    "detection_confidence",
    "wp_version",
    "http_status",
    "https_available",
    "server_tech",
    "php_version",
    "theme_name",
    "plugins",
    "security_risk",
    "security_findings_count",
    "last_scanned_at",
]

COLUMN_LABELS = {
    "domain": "Domain",
    "title": "Website Title",
    "description": "Description",
    "wp_status": "WordPress Status",
    "detection_confidence": "Detection Confidence",
    "confidence_score": "Confidence Score",
    "wp_version": "WordPress Version",
    "http_status": "HTTP Status",
    "final_url": "Final URL",
    "https_available": "HTTPS Available",
    "https_enforced": "HTTPS Enforced",
    "server_tech": "Detected Server",
    "php_version": "PHP Version",
    "cms_name": "CMS Platform",
    "theme_name": "WordPress Theme",
    "theme_version": "Theme Version",
    "plugins": "Detected Plugins",
    "security_risk": "Security Risk Level",
    "security_findings_count": "Security Findings Count",
    "last_scanned_at": "Last Scanned",
    "finding_title": "Finding Title",
    "cve_id": "CVE Identifier",
    "affected_component": "Affected Component",
    "detected_version": "Detected Version",
    "affected_version_range": "Affected Range",
    "severity": "Severity",
    "remediation": "Recommended Remediation",
    "reference_url": "Reference URL",
    "tech_name": "Technology Name",
    "tech_category": "Category",
    "tech_version": "Version",
    "tech_confirmed": "Verification Type",
    "tech_confidence": "Confidence Level",
    "tech_evidence": "Detection Evidence",
    "website_url": "Website URL",
    "login_url": "Login URL",
    "authorization_status": "Authorization Status",
    "connection_status": "Connection Status",
    "verified_username": "Verified Username",
    "account_role": "Account Role",
    "last_verified": "Last Verified Timestamp",
    "security_findings_summary": "Security Findings",
}


def build_export_dataset(
    db: Session,
    export_type: str,
    domain_ids: Optional[List[int]] = None,
    columns: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """
    Builds rows and headers for CSV export or preview across the 6 supported export types.
    """
    rows: List[Dict[str, str]] = []

    if export_type == "security_findings":
        default_cols = [
            "domain",
            "finding_title",
            "cve_id",
            "affected_component",
            "detected_version",
            "affected_version_range",
            "severity",
            "remediation",
            "reference_url",
        ]
        selected_cols = [c for c in (columns or default_cols) if c in default_cols] or default_cols
        query = db.query(SecurityFinding, Domain).join(Domain, SecurityFinding.domain_id == Domain.id)
        if domain_ids:
            query = query.filter(Domain.id.in_(domain_ids))
        records = query.order_by(SecurityFinding.id.desc()).all()

        for finding, dom in records:
            row_map = {
                "domain": dom.domain,
                "finding_title": finding.title,
                "cve_id": finding.cve_id or "N/A",
                "affected_component": finding.affected_component,
                "detected_version": finding.detected_version or "N/A",
                "affected_version_range": finding.affected_version_range or "N/A",
                "severity": finding.severity,
                "remediation": finding.remediation,
                "reference_url": finding.reference_url or "",
            }
            rows.append({col: sanitize_csv_value(row_map.get(col, "")) for col in selected_cols})

    elif export_type == "technology_inventory":
        default_cols = [
            "domain",
            "tech_name",
            "tech_category",
            "tech_version",
            "tech_confirmed",
            "tech_confidence",
            "tech_evidence",
        ]
        selected_cols = [c for c in (columns or default_cols) if c in default_cols] or default_cols
        query = db.query(DomainTechnology, Domain).join(Domain, DomainTechnology.domain_id == Domain.id)
        if domain_ids:
            query = query.filter(Domain.id.in_(domain_ids))
        records = query.order_by(Domain.domain.asc(), DomainTechnology.category.asc()).all()

        for tech, dom in records:
            row_map = {
                "domain": dom.domain,
                "tech_name": tech.name,
                "tech_category": tech.category,
                "tech_version": tech.version or "N/A",
                "tech_confirmed": "Confirmed" if tech.is_confirmed else "Inferred",
                "tech_confidence": tech.confidence,
                "tech_evidence": tech.evidence,
            }
            rows.append({col: sanitize_csv_value(row_map.get(col, "")) for col in selected_cols})

    elif export_type == "access_audit":
        # Strictly excludes any passwords or secret tokens from CSV export
        default_cols = [
            "website_url",
            "login_url",
            "authorization_status",
            "connection_status",
            "verified_username",
            "account_role",
            "last_verified",
            "security_findings_summary",
        ]
        selected_cols = [c for c in (columns or default_cols) if c in default_cols] or default_cols
        query = db.query(Domain)
        if domain_ids:
            query = query.filter(Domain.id.in_(domain_ids))
        domains = query.order_by(Domain.id.desc()).all()

        for dom in domains:
            auth = dom.authorization
            auth_status = (
                auth.verification_status
                if auth
                else ("Verified Ownership" if dom.ownership_verified else "Not Authorized")
            )
            login_ep = next(
                (ep for ep in dom.login_endpoints if ep.endpoint_path == "/wp-login.php"),
                dom.login_endpoints[0] if dom.login_endpoints else None,
            )
            conns = sorted(dom.connections, key=lambda c: c.id, reverse=True)
            conn = conns[0] if conns else None
            finding_titles = "; ".join(f"[{f.severity}] {f.title}" for f in dom.security_findings[:5])

            row_map = {
                "website_url": dom.final_url or f"{'https' if dom.https_available else 'http'}://{dom.domain}",
                "login_url": login_ep.login_url if login_ep else "",
                "authorization_status": auth_status,
                "connection_status": conn.connection_status if conn else "Not Connected",
                "verified_username": conn.authenticated_username if conn else "",
                "account_role": conn.verified_role if conn else "",
                "last_verified": (
                    conn.last_verified_at.isoformat()
                    if conn and conn.last_verified_at
                    else (auth.verified_at.isoformat() if auth and auth.verified_at else "")
                ),
                "security_findings_summary": finding_titles or f"{dom.security_findings_count} findings ({dom.security_risk})",
            }
            rows.append({col: sanitize_csv_value(row_map.get(col, "")) for col in selected_cols})

    else:
        # Domain-based exports: all_domains | wordpress_only | non_wordpress | selected_domains
        selected_cols = columns if columns else DEFAULT_DOMAIN_COLUMNS
        query = db.query(Domain)
        if export_type == "wordpress_only":
            query = query.filter(Domain.wp_status == "WordPress")
        elif export_type == "non_wordpress":
            query = query.filter(Domain.wp_status == "Non-WordPress")
        elif export_type == "selected_domains" and domain_ids:
            query = query.filter(Domain.id.in_(domain_ids))
        elif domain_ids:
            query = query.filter(Domain.id.in_(domain_ids))

        domains = query.order_by(Domain.id.desc()).all()
        for dom in domains:
            plugins_list = []
            if dom.plugins_json:
                try:
                    p_data = json.loads(dom.plugins_json)
                    plugins_list = []
                    for p in p_data:
                        p_label = p.get("name") or p.get("slug") or ""
                        p_ver = p.get("version")
                        plugins_list.append(f"{p_label} ({p_ver})" if p_ver else str(p_label))
                except Exception:
                    pass

            row_map = {
                "domain": dom.domain,
                "title": dom.title or "",
                "description": dom.description or "",
                "wp_status": dom.wp_status,
                "detection_confidence": dom.detection_confidence,
                "confidence_score": dom.confidence_score,
                "wp_version": dom.wp_version or "",
                "http_status": dom.http_status or "",
                "final_url": dom.final_url or "",
                "https_available": dom.https_available,
                "https_enforced": dom.https_enforced,
                "server_tech": dom.server_tech or "",
                "php_version": dom.php_version or "",
                "cms_name": dom.cms_name or "",
                "theme_name": dom.theme_name or "",
                "theme_version": dom.theme_version or "",
                "plugins": "; ".join(plugins_list),
                "security_risk": dom.security_risk,
                "security_findings_count": dom.security_findings_count,
                "last_scanned_at": dom.last_scanned_at.isoformat() if dom.last_scanned_at else "",
            }
            rows.append({col: sanitize_csv_value(row_map.get(col, "")) for col in selected_cols})

    headers = [{"key": col, "label": COLUMN_LABELS.get(col, col)} for col in selected_cols]

    output = io.StringIO()
    writer = csv.writer(output, quoting=csv.QUOTE_MINIMAL)
    writer.writerow([h["label"] for h in headers])
    for r in rows:
        writer.writerow([r.get(col, "") for col in selected_cols])

    return {
        "headers": headers,
        "rows": rows,
        "total_rows": len(rows),
        "csv_content": output.getvalue(),
    }
