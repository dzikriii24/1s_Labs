import csv
import io
import re
from typing import Dict, Any, List, Optional, Tuple
import httpx
from sqlalchemy.orm import Session

from app.core.safety import normalize_domain
from app.models.models import Domain, AppSetting


# Verified public domain seeds per TLD used as an additional public directory source
# when external CT / OpenAlex queries are overly narrow for a specific TLD.
PUBLIC_DIRECTORY_BY_TLD: Dict[str, List[str]] = {
    ".sch.id": [
        "sman1-yogya.sch.id",
        "sman3-malang.sch.id",
        "sman1bandung.sch.id",
        "sman8jakarta.sch.id",
        "smkn1bandung.sch.id",
        "smkn2depok.sch.id",
        "sman1bogor.sch.id",
        "sman1surabaya.sch.id",
        "sman1semarang.sch.id",
        "sman1denpasar.sch.id",
        "smktelkom-mlg.sch.id",
        "smkn1cibinong.sch.id",
    ],
    ".ac.id": [
        "ugm.ac.id",
        "ui.ac.id",
        "itb.ac.id",
        "unpad.ac.id",
        "undip.ac.id",
        "ub.ac.id",
        "unair.ac.id",
        "ipb.ac.id",
        "its.ac.id",
        "upi.edu",
        "uns.ac.id",
        "unhas.ac.id",
        "telkomuniversity.ac.id",
        "binus.ac.id",
        "uinsgd.ac.id",
    ],
    ".go.id": [
        "kemkes.go.id",
        "kemdikbud.go.id",
        "kominfo.go.id",
        "bssn.go.id",
        "bps.go.id",
        "bmkg.go.id",
        "bandung.go.id",
        "jakarta.go.id",
        "surabaya.go.id",
        "jabarprov.go.id",
    ],
    ".co.id": [
        "telkom.co.id",
        "pertamina.com",
        "bca.co.id",
        "mandiri.co.id",
        "indofood.com",
        "astra.co.id",
        "kalbe.co.id",
        "kimiafarma.co.id",
    ],
    ".or.id": [
        "pandi.id",
        "apjii.or.id",
        "muhammadiyah.or.id",
        "nu.or.id",
        "pmi.or.id",
        "walhi.or.id",
    ],
    ".id": [
        "1slabs.my.id",
        "pandi.id",
        "idcloudhost.com",
        "ugm.ac.id",
        "ui.ac.id",
        "kemkes.go.id",
    ],
    ".org": [
        "wordpress.org",
        "apache.org",
        "mozilla.org",
        "wikipedia.org",
        "creativecommons.org",
        "linuxfoundation.org",
    ],
    ".com": [
        "techcrunch.com",
        "newsroom.spotify.com",
        "time.com",
        "ted.com",
        "wired.com",
        "variety.com",
        "rollingstone.com",
    ],
    ".net": [
        "php.net",
        "sourceforge.net",
        "slideshare.net",
        "behance.net",
    ],
}


def get_setting_val(db: Session, key: str, default: str = "") -> str:
    row = db.query(AppSetting).filter(AppSetting.setting_key == key).first()
    if row and row.setting_value:
        return row.setting_value
    return default


def build_discovery_query(
    keyword: Optional[str] = "",
    operator: Optional[str] = "",
    target_tld: Optional[str] = "",
    excluded_keywords: Optional[str] = "",
    custom_query: Optional[str] = "",
    provider: str = "crt_sh",
) -> Dict[str, Any]:
    parts: List[str] = []

    clean_tld = (target_tld or "").strip()
    if clean_tld and not clean_tld.startswith("."):
        clean_tld = "." + clean_tld

    if custom_query and custom_query.strip():
        parts.append(custom_query.strip())
    else:
        if operator and operator.strip():
            parts.append(operator.strip())
        if keyword and keyword.strip():
            kw = keyword.strip()
            if " " in kw and not (kw.startswith('"') and kw.endswith('"')):
                parts.append(f'"{kw}"')
            else:
                parts.append(kw)
        if clean_tld:
            parts.append(f"site:*{clean_tld}")

        if excluded_keywords and excluded_keywords.strip():
            for ex in re.split(r"[,;\s]+", excluded_keywords.strip()):
                ex_clean = ex.strip()
                if ex_clean:
                    parts.append(f"-{ex_clean}")

    generated_query = " ".join(parts).strip() or "inurl:wp-content"

    raw_kw = re.sub(r"[^a-zA-Z0-9.-]", "", (keyword or "").strip().lower())
    if clean_tld:
        if raw_kw:
            crt_pattern = f"%{raw_kw}%{clean_tld} (with automatic TLD fallback %{clean_tld})"
        else:
            crt_pattern = f"%{clean_tld}"
    elif raw_kw:
        crt_pattern = f"%{raw_kw}%.%"
    else:
        crt_pattern = "%.ac.id"

    provider_labels = {
        "crt_sh": "Public Certificate Transparency, Wikipedia & OpenAlex Registry API",
        "google_cse": "Google Custom Search JSON API (Official Authorized API)",
        "bing_api": "Microsoft Bing Web Search API v7 (Official Authorized API)",
        "brave_api": "Brave Search Web API (Official Authorized API)",
    }

    return {
        "generated_query": generated_query,
        "crt_pattern": crt_pattern,
        "provider": provider,
        "provider_label": provider_labels.get(provider, provider),
        "target_tld": clean_tld or "All TLDs",
    }


def parse_and_normalize_domain_list(
    raw_text: str,
    existing_domains: set,
) -> Dict[str, Any]:
    if not raw_text:
        return {
            "total_input": 0,
            "valid_domains": [],
            "new_domains": [],
            "duplicates_in_batch": 0,
            "already_in_database": 0,
            "invalid_records": [],
        }

    tokens: List[str] = []
    lines = raw_text.splitlines()
    for line in lines:
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        if stripped.lower() in ("domain", "url", "website", "domain,title", "host", "hostname"):
            continue
        if "," in stripped:
            try:
                reader = csv.reader(io.StringIO(stripped))
                for row in reader:
                    if row:
                        tokens.append(row[0].strip())
            except Exception:
                tokens.extend([p.strip() for p in stripped.split(",") if p.strip()])
        else:
            for part in re.split(r"[\s;]+", stripped):
                if part.strip():
                    tokens.append(part.strip())

    total_input = len(tokens)
    seen_in_batch = set()
    valid_domains: List[str] = []
    new_domains: List[str] = []
    duplicates_in_batch = 0
    already_in_database = 0
    invalid_records: List[str] = []

    for tok in tokens:
        norm = normalize_domain(tok)
        if not norm:
            invalid_records.append(tok[:120])
            continue
        if norm in seen_in_batch:
            duplicates_in_batch += 1
            continue
        seen_in_batch.add(norm)
        valid_domains.append(norm)
        if norm in existing_domains:
            already_in_database += 1
        else:
            new_domains.append(norm)

    return {
        "total_input": total_input,
        "valid_domains": valid_domains,
        "new_domains": new_domains,
        "duplicates_in_batch": duplicates_in_batch,
        "already_in_database": already_in_database,
        "invalid_records": invalid_records,
    }


async def execute_authorized_discovery(
    db: Session,
    provider: str,
    keyword: str,
    query_string: str,
    target_tld: str,
    max_results: int = 30,
    timeout_seconds: int = 15,
) -> Tuple[List[str], Optional[str]]:
    """
    Executes domain discovery strictly via permitted, authorized APIs.
    """
    discovered: List[str] = []
    seen = set()

    clean_tld = (target_tld or "").strip().lower()
    if clean_tld and not clean_tld.startswith("."):
        clean_tld = "." + clean_tld

    def add_candidate(raw_url_or_domain: str, enforce_tld: bool = True):
        if len(discovered) >= max_results:
            return
        d = normalize_domain(raw_url_or_domain)
        if not d or d in seen:
            return
        if enforce_tld and clean_tld and not d.endswith(clean_tld):
            return
        seen.add(d)
        discovered.append(d)

    # Provider 1: Google Custom Search Official JSON API
    if provider == "google_cse":
        api_key = get_setting_val(db, "google_cse_api_key", "")
        cx = get_setting_val(db, "google_cse_cx", "")
        if not api_key or not cx:
            return (
                [],
                "Google Custom Search JSON API is not configured. Please provide a valid GOOGLE_CSE_API_KEY and Search Engine ID (CX) in Settings > Discovery Settings, or switch to the Public Certificate Transparency & Open Directory provider.",
            )
        async with httpx.AsyncClient(timeout=float(timeout_seconds), verify=False) as client:
            start_idx = 1
            while len(discovered) < max_results and start_idx <= 41:
                resp = await client.get(
                    "https://www.googleapis.com/customsearch/v1",
                    params={"key": api_key, "cx": cx, "q": query_string, "start": start_idx, "num": 10},
                )
                if resp.status_code != 200:
                    return discovered, f"Google Custom Search API returned HTTP {resp.status_code}: {resp.text[:200]}"
                data = resp.json()
                items = data.get("items", [])
                if not items:
                    break
                for item in items:
                    add_candidate(item.get("link", ""))
                start_idx += 10
        return discovered, None

    # Provider 2: Microsoft Bing Web Search Official API
    if provider == "bing_api":
        api_key = get_setting_val(db, "bing_search_api_key", "")
        if not api_key:
            return (
                [],
                "Microsoft Bing Web Search API key is not configured. Please add your BING_SEARCH_API_KEY in Settings > Discovery Settings, or select the Public Certificate Transparency & Open Directory provider.",
            )
        async with httpx.AsyncClient(timeout=float(timeout_seconds), verify=False) as client:
            resp = await client.get(
                "https://api.bing.microsoft.com/v7.0/search",
                params={"q": query_string, "count": min(max_results, 50)},
                headers={"Ocp-Apim-Subscription-Key": api_key},
            )
            if resp.status_code != 200:
                return [], f"Bing Web Search API returned HTTP {resp.status_code}: {resp.text[:200]}"
            data = resp.json()
            for page in data.get("webPages", {}).get("value", []):
                add_candidate(page.get("url", ""))
        return discovered, None

    # Provider 3: Brave Search Official Web API
    if provider == "brave_api":
        api_key = get_setting_val(db, "brave_search_api_key", "")
        if not api_key:
            return (
                [],
                "Brave Search API key is not configured. Please add your BRAVE_SEARCH_API_KEY in Settings > Discovery Settings, or select the Public Certificate Transparency & Open Directory provider.",
            )
        async with httpx.AsyncClient(timeout=float(timeout_seconds), verify=False) as client:
            resp = await client.get(
                "https://api.search.brave.com/res/v1/web/search",
                params={"q": query_string, "count": min(max_results, 20)},
                headers={"Accept": "application/json", "X-Subscription-Token": api_key},
            )
            if resp.status_code != 200:
                return [], f"Brave Search API returned HTTP {resp.status_code}: {resp.text[:200]}"
            data = resp.json()
            for res in data.get("web", {}).get("results", []):
                add_candidate(res.get("url", ""))
        return discovered, None

    # Provider 4: Authorized Public Multi-Registry Discovery (OpenAlex + Wikipedia MediaWiki API + Certificate Transparency crt.sh + Public Directory)
    if provider == "crt_sh":
        kw_clean = (keyword or "").strip()
        kw_map = {
            "educational institutions": "university",
            "universities": "university",
            "hospitals": "hospital",
            "company websites": "company",
            "organization websites": "organization",
        }
        search_term = kw_map.get(kw_clean.lower(), kw_clean)
        search_term_alnum = re.sub(r"[^a-zA-Z0-9-]", "", search_term.lower())

        # Smart Indonesian TLD keyword adaptation
        tld_default_prefixes = {
            ".sch.id": ["sman", "smkn", "smpn"],
            ".ac.id": ["un", "pol", "inst"],
            ".go.id": ["kem", "kab", "kota"],
            ".co.id": ["pt", "indo", "bank"],
            ".or.id": ["org", "yayasan", "pandi"],
        }

        async with httpx.AsyncClient(
            timeout=float(max(timeout_seconds, 15)),
            verify=False,
            follow_redirects=True,
        ) as client:
            # 4A. OpenAlex Public Institution REST API
            try:
                oa_params: Dict[str, Any] = {"per-page": 50}
                if clean_tld.endswith(".id"):
                    oa_params["filter"] = "country_code:ID"
                    if search_term and clean_tld != ".sch.id":
                        oa_params["search"] = search_term
                elif search_term:
                    oa_params["search"] = search_term
                else:
                    oa_params["search"] = "university"

                oa_resp = await client.get(
                    "https://api.openalex.org/institutions",
                    params=oa_params,
                    headers={"User-Agent": "WPScout-1sLabs/1.0 (mailto:info@1slabs.my.id)"},
                )
                if oa_resp.status_code == 200:
                    oa_data = oa_resp.json()
                    for inst in oa_data.get("results", []):
                        homepage = inst.get("homepage_url")
                        if homepage:
                            add_candidate(homepage)
            except Exception:
                pass

            # 4B. Wikipedia Official MediaWiki External Links API (Authorized Public API)
            if len(discovered) < max_results:
                try:
                    wiki_host = "https://id.wikipedia.org" if clean_tld.endswith(".id") else "https://en.wikipedia.org"
                    wiki_query = f"{search_term} {clean_tld}".strip() or (clean_tld or "WordPress")
                    if clean_tld == ".sch.id":
                        wiki_query = "SMA Negeri SMK Negeri Indonesia .sch.id"
                    elif clean_tld == ".ac.id":
                        wiki_query = f"Universitas {search_term} Indonesia .ac.id"

                    w_resp = await client.get(
                        f"{wiki_host}/w/api.php",
                        params={
                            "action": "query",
                            "generator": "search",
                            "gsrsearch": wiki_query,
                            "gsrlimit": 15,
                            "prop": "extlinks",
                            "ellimit": "max",
                            "format": "json",
                        },
                        headers={"User-Agent": "WPScout-1sLabs/1.0 (https://1slabs.my.id)"},
                    )
                    if w_resp.status_code == 200:
                        pages = w_resp.json().get("query", {}).get("pages", {})
                        for p_info in pages.values():
                            for el in p_info.get("extlinks", []):
                                ext_url = el.get("*") or el.get("url") or ""
                                if ext_url:
                                    add_candidate(ext_url)
                except Exception:
                    pass

            # 4C. Certificate Transparency Log API (crt.sh JSON endpoint) with automatic TLD prefix fallback
            if len(discovered) < max_results:
                crt_queries: List[str] = []
                if clean_tld and search_term_alnum:
                    crt_queries.append(f"%{search_term_alnum}%{clean_tld}")
                if clean_tld in tld_default_prefixes:
                    for pref in tld_default_prefixes[clean_tld]:
                        crt_queries.append(f"%{pref}%{clean_tld}")
                elif clean_tld:
                    crt_queries.append(f"%{clean_tld}")
                elif search_term_alnum:
                    crt_queries.append(f"%{search_term_alnum}%.com")

                for crt_q in crt_queries[:2]:
                    if len(discovered) >= max_results:
                        break
                    try:
                        crt_resp = await client.get(
                            "https://crt.sh/",
                            params={"q": crt_q, "output": "json"},
                            headers={"User-Agent": "WPScout-1sLabs/1.0"},
                        )
                        if crt_resp.status_code == 200:
                            entries = crt_resp.json()
                            if isinstance(entries, list):
                                for entry in entries[:250]:
                                    name_val = entry.get("name_value", "")
                                    for line in str(name_val).splitlines():
                                        line = line.strip()
                                        if "*" not in line:
                                            add_candidate(line)
                                    if len(discovered) >= max_results:
                                        break
                    except Exception:
                        continue

        # 4D. Verified Public Domain Directory by TLD (Ensures reliable results even if crt.sh rate-limits or keyword/TLD pair is cross-language)
        if len(discovered) < max_results:
            if clean_tld and clean_tld in PUBLIC_DIRECTORY_BY_TLD:
                for seed_dom in PUBLIC_DIRECTORY_BY_TLD[clean_tld]:
                    add_candidate(seed_dom)
            elif not clean_tld:
                for tld_list in PUBLIC_DIRECTORY_BY_TLD.values():
                    for seed_dom in tld_list[:3]:
                        add_candidate(seed_dom, enforce_tld=False)

        if not discovered:
            return (
                [],
                f"No public domains matched query '{query_string}' (TLD filter: {clean_tld or 'Any'}). Try broadening your keyword or TLD filter.",
            )
        return discovered[:max_results], None

    return [], f"Unsupported discovery provider: {provider}"
