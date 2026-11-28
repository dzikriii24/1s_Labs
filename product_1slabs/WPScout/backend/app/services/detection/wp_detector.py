import re
import time
from typing import Dict, Any, List, Optional, Tuple
from urllib.parse import urljoin, urlparse
import httpx
from bs4 import BeautifulSoup

from app.core.safety import resolve_and_validate_host, validate_safe_url

USER_AGENT = (
    "Mozilla/5.0 (compatible; WPScout/1.0; +https://1slabs.my.id; "
    "Passive Website Technology Intelligence)"
)

KNOWN_PLUGIN_NAMES: Dict[str, str] = {
    "elementor": "Elementor Website Builder",
    "elementor-pro": "Elementor Pro",
    "woocommerce": "WooCommerce",
    "wordpress-seo": "Yoast SEO",
    "seo-by-rank-math": "Rank Math SEO",
    "contact-form-7": "Contact Form 7",
    "wpforms-lite": "WPForms Lite",
    "wpforms": "WPForms",
    "jetpack": "Jetpack by WordPress.com",
    "revslider": "Slider Revolution",
    "js_composer": "WPBakery Page Builder",
    "litespeed-cache": "LiteSpeed Cache",
    "wp-rocket": "WP Rocket",
    "autoptimize": "Autoptimize",
    "w3-total-cache": "W3 Total Cache",
    "wp-super-cache": "WP Super Cache",
    "wordfence": "Wordfence Security",
    "all-in-one-seo-pack": "All in One SEO (AIOSEO)",
    "google-site-kit": "Site Kit by Google",
    "monsterinsights": "MonsterInsights",
    "advanced-custom-fields": "Advanced Custom Fields (ACF)",
    "acf-pro": "Advanced Custom Fields PRO",
    "polylang": "Polylang",
    "sitepress-multilingual-cms": "WPML Multilingual CMS",
    "cookie-law-info": "CookieYes GDPR Cookie Consent",
    "complianz-gdpr": "Complianz GDPR/CCPA",
    "redirection": "Redirection",
    "tablepress": "TablePress",
    "smush": "Smush Image Optimization",
    "updraftplus": "UpdraftPlus Backup",
    "akismet": "Akismet Anti-Spam",
    "mailchimp-for-wp": "MC4WP: Mailchimp for WordPress",
    "gravityforms": "Gravity Forms",
    "ninja-forms": "Ninja Forms",
    "learndash": "LearnDash LMS",
    "tutor": "Tutor LMS",
    "learnpress": "LearnPress LMS",
    "bbpress": "bbPress",
    "buddypress": "BuddyPress",
}

THEME_REGEX = re.compile(r"/wp-content/themes/([a-zA-Z0-9._-]+)/", re.IGNORECASE)
PLUGIN_REGEX = re.compile(r"/wp-content/plugins/([a-zA-Z0-9._-]+)/", re.IGNORECASE)
VER_PARAM_REGEX = re.compile(r"[?&]ver=([0-9]+\.[0-9]+(?:\.[0-9]+)?(?:-[a-zA-Z0-9._-]+)?)", re.IGNORECASE)
WP_GEN_VERSION_REGEX = re.compile(r"WordPress\s+([0-9]+\.[0-9]+(?:\.[0-9]+)?)", re.IGNORECASE)


async def fetch_url_safely(
    client: httpx.AsyncClient,
    url: str,
    max_redirects: int = 5,
) -> Tuple[httpx.Response, str]:
    """
    Performs a safe HTTP GET following redirects manually so every hop is validated
    against SSRF and DNS rebinding rules.
    """
    current_url = url
    redirects_followed = 0

    while redirects_followed <= max_redirects:
        is_safe, reason = validate_safe_url(current_url)
        if not is_safe:
            raise ValueError(f"Blocked unsafe URL ({current_url}): {reason}")

        response = await client.get(current_url, follow_redirects=False)
        if response.status_code in (301, 302, 303, 307, 308):
            location = response.headers.get("location")
            if not location:
                return response, current_url
            next_url = urljoin(current_url, location)
            current_url = next_url
            redirects_followed += 1
            continue
        return response, current_url

    raise ValueError(f"Exceeded maximum redirects ({max_redirects}) for {url}")


class TupleResult:
    pass


async def detect_wordpress_and_http(
    domain: str,
    timeout_seconds: int = 12,
    check_rest_api: bool = True,
    check_assets: bool = True,
) -> Dict[str, Any]:
    """
    Executes passive, non-intrusive HTTP/HTTPS analysis on a public domain.
    Collects HTTP metadata, evaluates multi-indicator WordPress evidence,
    and determines confidence levels without relying on any single weak indicator.
    """
    start_time = time.perf_counter()

    is_safe, reason, resolved_ip = resolve_and_validate_host(domain)
    if not is_safe:
        return {
            "success": False,
            "error": reason,
            "wp_status": "Failed",
            "detection_confidence": "Unknown",
            "confidence_score": 0,
        }

    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9,id;q=0.8",
    }

    https_available = False
    https_enforced = False
    primary_resp: Optional[httpx.Response] = None
    final_url: Optional[str] = None
    fetch_error: Optional[str] = None

    async with httpx.AsyncClient(
        timeout=float(timeout_seconds),
        verify=False,
        headers=headers,
    ) as client:
        # 1. Try HTTPS first
        try:
            primary_resp, final_url = await fetch_url_safely(client, f"https://{domain}/")
            https_available = True
            if final_url and final_url.startswith("https://"):
                https_enforced = True
        except Exception as https_exc:
            fetch_error = str(https_exc)

        # 2. Fallback to HTTP if HTTPS failed
        if primary_resp is None:
            try:
                primary_resp, final_url = await fetch_url_safely(client, f"http://{domain}/")
                if final_url and final_url.startswith("https://"):
                    https_available = True
                    https_enforced = True
            except Exception as http_exc:
                return {
                    "success": False,
                    "error": f"Connection failed: {str(http_exc)}",
                    "wp_status": "Failed",
                    "detection_confidence": "Unknown",
                    "confidence_score": 0,
                }
        else:
            # Verify whether plain HTTP redirects to HTTPS
            try:
                http_resp, _ = await client.get(f"http://{domain}/", follow_redirects=False)
                if http_resp.status_code in (301, 302, 307, 308):
                    loc = http_resp.headers.get("location", "")
                    if loc.startswith("https://"):
                        https_enforced = True
            except Exception:
                pass

        elapsed_ms = int((time.perf_counter() - start_time) * 1000)
        html_text = primary_resp.text or ""
        resp_headers = {k.lower(): v for k, v in primary_resp.headers.items()}
        raw_headers_display = {k: v for k, v in primary_resp.headers.items()}

        soup = BeautifulSoup(html_text, "html.parser")

        # Title & Meta Description
        title = None
        if soup.title and soup.title.string:
            title = soup.title.string.strip()[:500]
        if not title:
            og_title = soup.find("meta", property="og:title")
            if og_title and og_title.get("content"):
                title = str(og_title.get("content")).strip()[:500]

        description = None
        meta_desc = soup.find("meta", attrs={"name": re.compile(r"^description$", re.I)})
        if not meta_desc:
            meta_desc = soup.find("meta", property="og:description")
        if meta_desc and meta_desc.get("content"):
            description = str(meta_desc.get("content")).strip()[:1000]

        # Multi-Indicator WordPress Detection Engine
        evidence_list: List[Dict[str, Any]] = []
        indicator_categories_hit = set()
        score = 0
        wp_version: Optional[str] = None
        wp_version_confirmed = False

        # Indicator 1: Generator Meta Tag
        generators = soup.find_all("meta", attrs={"name": re.compile(r"^generator$", re.I)})
        generator_values: List[str] = []
        for gen in generators:
            content = str(gen.get("content", "")).strip()
            if content:
                generator_values.append(content)
                if "wordpress" in content.lower():
                    score += 40
                    indicator_categories_hit.add("meta_generator")
                    m = WP_GEN_VERSION_REGEX.search(content)
                    if m:
                        wp_version = m.group(1)
                        wp_version_confirmed = True
                    evidence_list.append({
                        "indicator": "WordPress Generator Meta Tag",
                        "source": "HTML <meta name=\"generator\">",
                        "value": content,
                        "confidence_weight": 40,
                        "confirmed": True,
                    })

        # Indicator 2: Public REST API Link Header or HTML Link Tag (<link rel="https://api.w.org/">)
        link_header = resp_headers.get("link", "")
        if "api.w.org" in link_header:
            score += 30
            indicator_categories_hit.add("rest_api_link")
            evidence_list.append({
                "indicator": "WordPress REST API HTTP Link Header",
                "source": "HTTP Response Header (Link)",
                "value": link_header[:240],
                "confidence_weight": 30,
                "confirmed": True,
            })

        api_link_tag = soup.find("link", attrs={"rel": "https://api.w.org/"})
        if api_link_tag and api_link_tag.get("href"):
            score += 25
            indicator_categories_hit.add("rest_api_link")
            evidence_list.append({
                "indicator": "WordPress REST API Discovery Link Tag",
                "source": "HTML <link rel=\"https://api.w.org/\">",
                "value": str(api_link_tag.get("href"))[:240],
                "confidence_weight": 25,
                "confirmed": True,
            })

        # Indicator 3: /wp-content/ and /wp-includes/ Asset References, Themes, and Plugins
        themes_found: Dict[str, Optional[str]] = {}
        plugins_found: Dict[str, Dict[str, Optional[str]]] = {}
        wp_includes_count = 0
        wp_content_count = 0
        core_asset_versions: List[str] = []

        asset_urls: List[str] = []
        for tag in soup.find_all(["link", "script", "img", "a"]):
            url_val = tag.get("href") or tag.get("src") or tag.get("data-src")
            if url_val and isinstance(url_val, str):
                asset_urls.append(url_val)

        # Also scan raw HTML for inline /wp-content/themes/ and /wp-content/plugins/
        for match in THEME_REGEX.finditer(html_text):
            t_slug = match.group(1).lower()
            if t_slug not in themes_found:
                themes_found[t_slug] = None

        for match in PLUGIN_REGEX.finditer(html_text):
            p_slug = match.group(1).lower()
            if p_slug not in plugins_found:
                plugins_found[p_slug] = {
                    "slug": p_slug,
                    "name": KNOWN_PLUGIN_NAMES.get(p_slug, p_slug.replace("-", " ").title()),
                    "version": None,
                    "evidence": f"/wp-content/plugins/{p_slug}/",
                }

        for asset_url in asset_urls:
            lower_u = asset_url.lower()
            if "/wp-includes/" in lower_u:
                wp_includes_count += 1
                ver_m = VER_PARAM_REGEX.search(asset_url)
                if ver_m:
                    ver_candidate = ver_m.group(1)
                    if (
                        "wp-embed" in lower_u
                        or "wp-emoji" in lower_u
                        or "wp-block-library" in lower_u
                        or "dashicons" in lower_u
                    ):
                        core_asset_versions.append(ver_candidate)
            if "/wp-content/" in lower_u:
                wp_content_count += 1
                t_m = THEME_REGEX.search(asset_url)
                if t_m:
                    t_slug = t_m.group(1).lower()
                    ver_m = VER_PARAM_REGEX.search(asset_url)
                    if t_slug not in themes_found or (ver_m and not themes_found[t_slug]):
                        themes_found[t_slug] = ver_m.group(1) if ver_m else themes_found.get(t_slug)

                p_m = PLUGIN_REGEX.search(asset_url)
                if p_m:
                    p_slug = p_m.group(1).lower()
                    ver_m = VER_PARAM_REGEX.search(asset_url)
                    p_ver = ver_m.group(1) if ver_m else None
                    if p_slug not in plugins_found:
                        plugins_found[p_slug] = {
                            "slug": p_slug,
                            "name": KNOWN_PLUGIN_NAMES.get(p_slug, p_slug.replace("-", " ").title()),
                            "version": p_ver,
                            "evidence": asset_url[:220],
                        }
                    elif p_ver and not plugins_found[p_slug].get("version"):
                        plugins_found[p_slug]["version"] = p_ver
                        plugins_found[p_slug]["evidence"] = asset_url[:220]

        if wp_content_count > 0:
            score += 30
            indicator_categories_hit.add("wp_content_assets")
            evidence_list.append({
                "indicator": "Public /wp-content/ Asset Structure",
                "source": "HTML DOM Asset Links",
                "value": f"Detected {wp_content_count} references to /wp-content/ (Themes: {len(themes_found)}, Plugins: {len(plugins_found)})",
                "confidence_weight": 30,
                "confirmed": True,
            })

        if wp_includes_count > 0:
            score += 25
            indicator_categories_hit.add("wp_includes_assets")
            evidence_list.append({
                "indicator": "Public /wp-includes/ Core Assets",
                "source": "HTML DOM Script & Stylesheet Links",
                "value": f"Detected {wp_includes_count} references to /wp-includes/ core libraries",
                "confidence_weight": 25,
                "confirmed": True,
            })

        if not wp_version and core_asset_versions:
            # Filter plausible WP versions (e.g. 5.x or 6.x)
            for v in core_asset_versions:
                if re.match(r"^[456]\.[0-9]+(?:\.[0-9]+)?$", v):
                    wp_version = v
                    evidence_list.append({
                        "indicator": "WordPress Core Version Parameter on Core Asset",
                        "source": "/wp-includes/ ?ver= parameter",
                        "value": f"ver={v}",
                        "confidence_weight": 15,
                        "confirmed": False,
                    })
                    break

        # Indicator 4: WordPress HTML & Body Class Signatures
        body_tag = soup.find("body")
        body_classes = " ".join(body_tag.get("class", [])) if body_tag else ""
        if any(
            token in body_classes
            for token in ("wp-custom-logo", "wp-embed-responsive", "page-template", "post-template-default")
        ) or "wp-block-" in html_text:
            score += 15
            indicator_categories_hit.add("wp_html_patterns")
            evidence_list.append({
                "indicator": "WordPress DOM & Gutenberg Block Signatures",
                "source": "HTML Body Classes / Gutenberg wp-block-*",
                "value": (body_classes[:140] or "Gutenberg wp-block-* classes present"),
                "confidence_weight": 15,
                "confirmed": True,
            })

        # Indicator 5: Public /wp-json/ REST API Probe (when enabled)
        wp_json_data: Optional[Dict[str, Any]] = None
        if check_rest_api and final_url:
            parsed_final = urlparse(final_url)
            base_origin = f"{parsed_final.scheme}://{parsed_final.netloc}"
            wp_json_url = f"{base_origin}/wp-json/"
            try:
                json_resp, _ = await fetch_url_safely(client, wp_json_url, max_redirects=2)
                if json_resp.status_code == 200 and "application/json" in json_resp.headers.get("content-type", "").lower():
                    data = json_resp.json()
                    if isinstance(data, dict) and ("namespaces" in data or "gmt_offset" in data):
                        wp_json_data = data
                        namespaces = data.get("namespaces", [])
                        if any("wp/v2" in str(ns) for ns in namespaces) or "routes" in data:
                            score += 40
                            indicator_categories_hit.add("wp_json_endpoint")
                            evidence_list.append({
                                "indicator": "Public /wp-json/ REST API Response",
                                "source": wp_json_url,
                                "value": f"Exposed namespaces: {', '.join(str(n) for n in namespaces[:6])}",
                                "confidence_weight": 40,
                                "confirmed": True,
                            })
                            if not title and data.get("name"):
                                title = str(data.get("name")).strip()[:500]
                            if not description and data.get("description"):
                                description = str(data.get("description")).strip()[:1000]
            except Exception:
                pass

        # Cap confidence score at 100
        score = min(score, 100)

        # Rule: Do not classify a website as WordPress based on a single weak indicator.
        distinct_indicators = len(indicator_categories_hit)
        if score >= 65 and distinct_indicators >= 2:
            wp_status = "WordPress"
            detection_confidence = "High Confidence"
        elif score >= 40 and distinct_indicators >= 2:
            wp_status = "WordPress"
            detection_confidence = "Medium Confidence"
        elif score >= 20:
            wp_status = "Unknown"
            detection_confidence = "Low Confidence"
        else:
            wp_status = "Non-WordPress"
            detection_confidence = "Not Detected"

        # Primary Theme Selection
        primary_theme_name = None
        primary_theme_version = None
        if themes_found:
            first_slug = next(iter(themes_found.keys()))
            primary_theme_name = first_slug
            primary_theme_version = themes_found[first_slug]

        # Extract Server and PHP Information from HTTP Headers
        server_header = resp_headers.get("server", "").strip()
        x_powered_by = resp_headers.get("x-powered-by", "").strip()

        server_tech = "Unknown"
        if server_header:
            s_low = server_header.lower()
            if "cloudflare" in s_low:
                server_tech = "Cloudflare"
            elif "nginx" in s_low:
                server_tech = server_header.split()[0]
            elif "litespeed" in s_low:
                server_tech = "LiteSpeed"
            elif "apache" in s_low:
                server_tech = server_header.split()[0]
            elif "openresty" in s_low:
                server_tech = server_header.split()[0]
            elif "iis" in s_low or "microsoft" in s_low:
                server_tech = server_header
            else:
                server_tech = server_header[:64]

        php_version = None
        if "php/" in x_powered_by.lower():
            m_php = re.search(r"PHP/([0-9]+\.[0-9]+(?:\.[0-9]+)?)", x_powered_by, re.I)
            if m_php:
                php_version = m_php.group(1)

        # Determine CMS Name
        cms_name = "WordPress" if wp_status == "WordPress" else None
        if not cms_name:
            for gen_val in generator_values:
                g_low = gen_val.lower()
                if "drupal" in g_low:
                    cms_name = "Drupal"
                elif "joomla" in g_low:
                    cms_name = "Joomla"
                elif "ghost" in g_low:
                    cms_name = "Ghost"
                elif "shopify" in g_low:
                    cms_name = "Shopify"
                elif "webflow" in g_low:
                    cms_name = "Webflow"
                elif "wix" in g_low:
                    cms_name = "Wix"
                elif "hugo" in g_low:
                    cms_name = "Hugo"
            if not cms_name:
                if "cdn.shopify.com" in html_text:
                    cms_name = "Shopify"
                elif "/sites/default/files/" in html_text or "drupal.js" in html_text.lower():
                    cms_name = "Drupal"
                elif "wixstatic.com" in html_text:
                    cms_name = "Wix"
                else:
                    cms_name = "Custom / Non-WordPress"

        return {
            "success": True,
            "domain": domain,
            "title": title or domain,
            "description": description,
            "http_status": primary_resp.status_code,
            "final_url": final_url,
            "https_available": https_available,
            "https_enforced": https_enforced,
            "response_time_ms": elapsed_ms,
            "wp_status": wp_status,
            "detection_confidence": detection_confidence,
            "confidence_score": score,
            "wp_version": wp_version,
            "wp_version_confirmed": wp_version_confirmed,
            "theme_name": primary_theme_name,
            "theme_version": primary_theme_version,
            "all_themes": themes_found,
            "plugins": list(plugins_found.values()),
            "server_tech": server_tech,
            "php_version": php_version,
            "cms_name": cms_name,
            "evidence": evidence_list,
            "raw_headers": raw_headers_display,
            "resp_headers_lower": resp_headers,
            "html_text": html_text,
            "generator_values": generator_values,
            "wp_json_data": wp_json_data,
            "resolved_ip": resolved_ip,
        }

