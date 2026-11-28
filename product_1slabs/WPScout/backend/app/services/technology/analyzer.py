import re
from typing import Dict, Any, List


def analyze_technologies(scan_result: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Extracts categorized technology records from public scan evidence.
    Categories:
    - CMS
    - Server
    - Programming Languages
    - Frameworks and Libraries
    - WordPress Components
    Clearly distinguishes confirmed information (is_confirmed=True) from inferred information (is_confirmed=False).
    """
    if not scan_result.get("success"):
        return []

    technologies: List[Dict[str, Any]] = []
    seen_keys = set()

    def add_tech(
        name: str,
        category: str,
        evidence: str,
        confidence: str = "High Confidence",
        version: str = None,
        is_confirmed: bool = True,
    ):
        key = (name.lower(), category.lower())
        if key in seen_keys:
            return
        seen_keys.add(key)
        technologies.append({
            "name": name,
            "category": category,
            "version": version,
            "confidence": confidence,
            "is_confirmed": is_confirmed,
            "evidence": evidence,
        })

    headers = scan_result.get("resp_headers_lower", {})
    html = scan_result.get("html_text", "")
    html_low = html.lower()
    wp_status = scan_result.get("wp_status")
    wp_version = scan_result.get("wp_version")

    # 1. CMS Category
    if wp_status == "WordPress":
        ev_str = "; ".join(e["indicator"] for e in scan_result.get("evidence", [])[:3]) or "Multiple WordPress indicators"
        add_tech(
            name="WordPress",
            category="CMS",
            version=wp_version,
            confidence=scan_result.get("detection_confidence", "High Confidence"),
            is_confirmed=True,
            evidence=ev_str,
        )
    else:
        cms_name = scan_result.get("cms_name")
        if cms_name and cms_name not in ("Custom / Non-WordPress", "Unknown"):
            add_tech(
                name=cms_name,
                category="CMS",
                confidence="High Confidence",
                is_confirmed=True,
                evidence=f"Detected {cms_name} generator metadata or core platform asset signatures",
            )

    # 2. Server Category
    server_hdr = headers.get("server", "")
    if server_hdr:
        s_low = server_hdr.lower()
        if "nginx" in s_low:
            ver_m = re.search(r"nginx/([0-9.]+)", server_hdr, re.I)
            add_tech(
                name="Nginx",
                category="Server",
                version=ver_m.group(1) if ver_m else None,
                confidence="High Confidence",
                is_confirmed=True,
                evidence=f"HTTP Header Server: {server_hdr}",
            )
        if "apache" in s_low:
            ver_m = re.search(r"apache/([0-9.]+)", server_hdr, re.I)
            add_tech(
                name="Apache",
                category="Server",
                version=ver_m.group(1) if ver_m else None,
                confidence="High Confidence",
                is_confirmed=True,
                evidence=f"HTTP Header Server: {server_hdr}",
            )
        if "litespeed" in s_low:
            add_tech(
                name="LiteSpeed",
                category="Server",
                confidence="High Confidence",
                is_confirmed=True,
                evidence=f"HTTP Header Server: {server_hdr}",
            )
        if "cloudflare" in s_low or "cf-ray" in headers:
            add_tech(
                name="Cloudflare",
                category="Server",
                confidence="High Confidence",
                is_confirmed=True,
                evidence=f"HTTP Header Server/CF-Ray: {headers.get('cf-ray', server_hdr)}",
            )
        if "openresty" in s_low:
            ver_m = re.search(r"openresty/([0-9.]+)", server_hdr, re.I)
            add_tech(
                name="OpenResty",
                category="Server",
                version=ver_m.group(1) if ver_m else None,
                confidence="High Confidence",
                is_confirmed=True,
                evidence=f"HTTP Header Server: {server_hdr}",
            )
        if "microsoft-iis" in s_low:
            ver_m = re.search(r"microsoft-iis/([0-9.]+)", server_hdr, re.I)
            add_tech(
                name="Microsoft-IIS",
                category="Server",
                version=ver_m.group(1) if ver_m else None,
                confidence="High Confidence",
                is_confirmed=True,
                evidence=f"HTTP Header Server: {server_hdr}",
            )
    elif "cf-ray" in headers:
        add_tech(
            name="Cloudflare",
            category="Server",
            confidence="High Confidence",
            is_confirmed=True,
            evidence=f"HTTP Header CF-Ray: {headers.get('cf-ray')}",
        )

    if "x-litespeed-cache" in headers or "x-turbo-charged-by" in headers:
        add_tech(
            name="LiteSpeed",
            category="Server",
            confidence="High Confidence",
            is_confirmed=True,
            evidence=f"HTTP Header X-LiteSpeed-Cache: {headers.get('x-litespeed-cache', 'hit')}",
        )

    # 3. Programming Languages Category
    php_version = scan_result.get("php_version")
    x_powered = headers.get("x-powered-by", "")
    set_cookie = headers.get("set-cookie", "")
    if php_version or "php" in x_powered.lower():
        add_tech(
            name="PHP",
            category="Programming Languages",
            version=php_version,
            confidence="High Confidence",
            is_confirmed=True,
            evidence=f"HTTP Header X-Powered-By: {x_powered}",
        )
    elif "phpsessid" in set_cookie.lower():
        add_tech(
            name="PHP",
            category="Programming Languages",
            confidence="High Confidence",
            is_confirmed=True,
            evidence="HTTP Set-Cookie header contains PHPSESSID",
        )
    elif wp_status == "WordPress":
        add_tech(
            name="PHP",
            category="Programming Languages",
            confidence="Medium Confidence",
            is_confirmed=False,
            evidence="Inferred from confirmed WordPress core runtime architecture",
        )

    if "<script" in html_low:
        add_tech(
            name="JavaScript",
            category="Programming Languages",
            confidence="High Confidence",
            is_confirmed=True,
            evidence="Public HTML document includes client-side <script> execution blocks",
        )

    # 4. Frameworks and Libraries Category
    if "jquery" in html_low:
        jq_ver = None
        m_jq = re.search(r"jquery[.-]([0-9]+\.[0-9]+\.[0-9]+)(?:\.min)?\.js", html, re.I)
        if not m_jq:
            m_jq = re.search(r"/jquery\.min\.js\?ver=([0-9.]+)", html, re.I)
        if m_jq:
            jq_ver = m_jq.group(1)
        add_tech(
            name="jQuery",
            category="Frameworks and Libraries",
            version=jq_ver,
            confidence="High Confidence",
            is_confirmed=True,
            evidence=f"Script reference matching jquery.js{f' (v{jq_ver})' if jq_ver else ''}",
        )

    if "bootstrap" in html_low and ("bootstrap.min.css" in html_low or "bootstrap.min.js" in html_low):
        bs_ver = None
        m_bs = re.search(r"bootstrap[/@.-]([0-9]+\.[0-9]+(?:\.[0-9]+)?)", html, re.I)
        if m_bs:
            bs_ver = m_bs.group(1)
        add_tech(
            name="Bootstrap",
            category="Frameworks and Libraries",
            version=bs_ver,
            confidence="High Confidence",
            is_confirmed=True,
            evidence="Public stylesheet/script asset reference to bootstrap.min.css / bootstrap.min.js",
        )

    if "tailwindcss" in html_low or "tw-bg-" in html_low:
        add_tech(
            name="Tailwind CSS",
            category="Frameworks and Libraries",
            confidence="Medium Confidence",
            is_confirmed=True,
            evidence="Detected Tailwind CSS asset or stylesheet tokens in public DOM",
        )

    if "_next/static" in html_low or "__next_data__" in html_low:
        add_tech(
            name="Next.js / React",
            category="Frameworks and Libraries",
            confidence="High Confidence",
            is_confirmed=True,
            evidence="Detected /_next/static/ bundle paths and __NEXT_DATA__ hydration state",
        )
    elif "react.production.min.js" in html_low or "wp-element" in html_low:
        add_tech(
            name="React",
            category="Frameworks and Libraries",
            confidence="High Confidence",
            is_confirmed=True,
            evidence="Detected React runtime script / wp-element dependency in public HTML",
        )

    if "vue.runtime" in html_low or "vue.global" in html_low or "data-v-" in html_low:
        add_tech(
            name="Vue.js",
            category="Frameworks and Libraries",
            confidence="High Confidence",
            is_confirmed=True,
            evidence="Detected Vue.js runtime or scoped data-v-* component attributes",
        )

    # 5. WordPress Components (Core, Theme, Plugins)
    if wp_status == "WordPress":
        if wp_version:
            add_tech(
                name="WordPress Core",
                category="WordPress Components",
                version=wp_version,
                confidence="High Confidence" if scan_result.get("wp_version_confirmed") else "Medium Confidence",
                is_confirmed=bool(scan_result.get("wp_version_confirmed", True)),
                evidence=f"WordPress version {wp_version} identified via public metadata/assets",
            )

        theme_name = scan_result.get("theme_name")
        theme_version = scan_result.get("theme_version")
        if theme_name:
            add_tech(
                name=f"Theme: {theme_name}",
                category="WordPress Components",
                version=theme_version,
                confidence="High Confidence",
                is_confirmed=True,
                evidence=f"Public theme path /wp-content/themes/{theme_name}/",
            )

        for plugin in scan_result.get("plugins", []):
            p_name = plugin.get("name") or plugin.get("slug")
            p_ver = plugin.get("version")
            p_ev = plugin.get("evidence") or f"/wp-content/plugins/{plugin.get('slug')}/"
            add_tech(
                name=f"Plugin: {p_name}",
                category="WordPress Components",
                version=p_ver,
                confidence="High Confidence",
                is_confirmed=True,
                evidence=p_ev,
            )

    return technologies

