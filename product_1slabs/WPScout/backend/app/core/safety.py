import ipaddress
import json
import re
import socket
import ssl
import urllib.request
from typing import Optional, Tuple, List, Dict, Any
from urllib.parse import urlparse
import httpx

# ============================================================================
# Resilient DNS-over-HTTPS (DoH) Fallback for VPS / Restrictive Resolvers
# ============================================================================
_orig_getaddrinfo = socket.getaddrinfo
_dns_cache: Dict[str, str] = {}
_doh_installed = False

_DOH_ENDPOINTS = [
    ("https://1.1.1.1/dns-query?name={host}&type=A", {"accept": "application/dns-json"}),
    ("https://8.8.8.8/resolve?name={host}&type=A", {"Host": "dns.google"}),
]

_ssl_ctx = ssl.create_default_context()
_ssl_ctx.check_hostname = False
_ssl_ctx.verify_mode = ssl.CERT_NONE


def _doh_resolve(host: str) -> Optional[str]:
    if not host or host in ("localhost", "127.0.0.1", "::1"):
        return None
    parts = host.split(".")
    if len(parts) == 4 and all(p.isdigit() and 0 <= int(p) <= 255 for p in parts):
        return host
    if host in _dns_cache:
        return _dns_cache[host]
    for url_tmpl, headers in _DOH_ENDPOINTS:
        url = url_tmpl.format(host=host)
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=3.0, context=_ssl_ctx) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                for ans in data.get("Answer", []):
                    if ans.get("type") == 1 and ans.get("data"):
                        ip = ans["data"]
                        _dns_cache[host] = ip
                        return ip
        except Exception:
            continue
    return None


def _fallback_getaddrinfo(host, port, family=0, type=0, proto=0, flags=0):
    try:
        return _orig_getaddrinfo(host, port, family, type, proto, flags)
    except socket.gaierror:
        host_str = str(host) if host is not None else ""
        ip = _doh_resolve(host_str)
        if ip:
            try:
                return _orig_getaddrinfo(ip, port, family, type, proto, flags)
            except Exception:
                pass
        raise


def install_dns_fallback():
    global _doh_installed
    if not _doh_installed:
        socket.getaddrinfo = _fallback_getaddrinfo
        _doh_installed = True


install_dns_fallback()

DOMAIN_REGEX = re.compile(
    r"^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$",
    re.IGNORECASE,
)

FORBIDDEN_TLDS = {
    "local",
    "localhost",
    "internal",
    "intranet",
    "lan",
    "home",
    "corp",
    "arpa",
    "invalid",
    "test",
    "example",
    "onion",
}


def normalize_domain(raw_input: str) -> Optional[str]:
    """
    Normalizes any URL or domain string into a clean, lowercased root/subdomain hostname.
    Returns None if invalid, private, IP address, or forbidden TLD.
    """
    if not raw_input or not isinstance(raw_input, str):
        return None

    candidate = raw_input.strip().lower()
    if not candidate:
        return None

    candidate = candidate.strip("\"'` \t\r\n,;|()[]<>")

    if "://" not in candidate:
        parsed = urlparse("http://" + candidate)
    else:
        parsed = urlparse(candidate)

    if parsed.scheme not in ("http", "https"):
        return None

    host = parsed.hostname or ""
    host = host.strip(".")

    if host.startswith("www.") and len(host) > 4:
        host = host[4:]

    if not host or len(host) > 253:
        return None

    try:
        ipaddress.ip_address(host)
        return None
    except ValueError:
        pass

    try:
        host = host.encode("idna").decode("ascii")
    except Exception:
        return None

    if not DOMAIN_REGEX.match(host):
        return None

    tld = host.rsplit(".", 1)[-1]
    if tld in FORBIDDEN_TLDS:
        return None

    return host


def is_ip_safe(ip_str: str) -> bool:
    """
    Verifies that an IP address is strictly a globally routable public IP.
    """
    try:
        ip_obj = ipaddress.ip_address(ip_str)
        if (
            ip_obj.is_private
            or ip_obj.is_loopback
            or ip_obj.is_link_local
            or ip_obj.is_multicast
            or ip_obj.is_reserved
            or ip_obj.is_unspecified
        ):
            return False
        if not ip_obj.is_global:
            return False
        return True
    except ValueError:
        return False


def resolve_and_validate_host(hostname: str) -> Tuple[bool, str, Optional[str]]:
    """
    Resolves DNS for a hostname and validates every returned A/AAAA record against SSRF rules.
    """
    clean_host = normalize_domain(hostname)
    if not clean_host:
        raw_host = (hostname or "").strip().lower()
        if raw_host.startswith("www."):
            clean_host = normalize_domain(raw_host[4:])
            if clean_host:
                clean_host = "www." + clean_host
        if not clean_host:
            return False, f"Invalid or disallowed hostname format: {hostname}", None

    try:
        addr_info = socket.getaddrinfo(clean_host, None, proto=socket.IPPROTO_TCP)
    except socket.gaierror:
        return False, f"DNS resolution failed for {clean_host}", None
    except Exception as exc:
        return False, f"DNS lookup error for {clean_host}: {str(exc)}", None

    resolved_ips: List[str] = []
    for item in addr_info:
        sockaddr = item[4]
        ip_addr = sockaddr[0]
        if not is_ip_safe(ip_addr):
            return (
                False,
                f"SSRF Protection: Host {clean_host} resolved to restricted/private IP {ip_addr}",
                None,
            )
        if ip_addr not in resolved_ips:
            resolved_ips.append(ip_addr)

    if not resolved_ips:
        return False, f"No valid public IP records found for {clean_host}", None

    return True, "Resolved to safe public IP", resolved_ips[0]


def validate_safe_url(url: str) -> Tuple[bool, str]:
    try:
        parsed = urlparse(url)
    except Exception:
        return False, "Malformed URL"

    if parsed.scheme not in ("http", "https"):
        return False, f"Disallowed URL scheme: {parsed.scheme}"

    if not parsed.hostname:
        return False, "URL missing hostname"

    if parsed.port and parsed.port not in (80, 443, 8080, 8443):
        return False, f"Disallowed non-standard HTTP port: {parsed.port}"

    is_safe, reason, _ = resolve_and_validate_host(parsed.hostname)
    return is_safe, reason


async def verify_domain_ownership_check(domain: str, token: str) -> Dict[str, Any]:
    expected_value = f"wpscout-verification={token}"
    is_safe, reason, _ = resolve_and_validate_host(domain)
    if not is_safe:
        return {"verified": False, "method": None, "message": reason}

    async with httpx.AsyncClient(timeout=8.0, verify=False, follow_redirects=True) as client:
        for proto in ("https", "http"):
            file_url = f"{proto}://{domain}/.well-known/wpscout-verify.txt"
            try:
                resp = await client.get(file_url)
                if resp.status_code == 200 and expected_value in resp.text:
                    return {
                        "verified": True,
                        "method": "HTTP Verification File",
                        "message": f"Verified via {file_url}",
                    }
            except Exception:
                continue

        for dns_name in (f"_wpscout.{domain}", domain):
            try:
                doh_resp = await client.get(
                    "https://1.1.1.1/dns-query",
                    params={"name": dns_name, "type": "TXT"},
                    headers={"Accept": "application/dns-json"},
                )
                if doh_resp.status_code == 200:
                    data = doh_resp.json()
                    for ans in data.get("Answer", []):
                        txt_data = ans.get("data", "").strip('"')
                        if expected_value in txt_data:
                            return {
                                "verified": True,
                                "method": "DNS TXT Record",
                                "message": f"Verified via DNS TXT record on {dns_name}",
                            }
            except Exception:
                continue

    return {
        "verified": False,
        "method": None,
        "message": (
            f"Verification token '{expected_value}' was not found in "
            f"https://{domain}/.well-known/wpscout-verify.txt or DNS TXT records."
        ),
    }
