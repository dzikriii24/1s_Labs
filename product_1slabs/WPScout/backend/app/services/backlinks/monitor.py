import time
from datetime import datetime
from typing import Any, Dict, Optional
from urllib.parse import urlparse
from bs4 import BeautifulSoup
import httpx
from sqlalchemy.orm import Session

from app.core.safety import validate_safe_url
from app.models.models import BacklinkCheckLog, BacklinkMonitor
from app.services.detection.wp_detector import USER_AGENT, fetch_url_safely


def _normalize_compare_url(url: str) -> str:
    parsed = urlparse((url or "").strip())
    host = (parsed.netloc or "").lower()
    if host.startswith("www."):
        host = host[4:]
    path = (parsed.path or "").rstrip("/")
    return f"{host}{path}"


async def check_single_backlink_monitor(
    db: Session,
    monitor: BacklinkMonitor,
    timeout_seconds: int = 12,
) -> BacklinkMonitor:
    """
    Fetches live source_url, verifies HTTP status, extracts outbound link matching
    destination_url, checks anchor text and rel attribute (dofollow/nofollow/sponsored/ugc),
    evaluates indexability (meta robots, X-Robots-Tag, robots.txt), and logs history.
    """
    now = datetime.utcnow()
    ok_safe, reason = validate_safe_url(monitor.source_url)
    if not ok_safe:
        monitor.link_status = "Error"
        monitor.last_checked_at = now
        db.add(
            BacklinkCheckLog(
                monitor_id=monitor.id,
                http_status=None,
                link_status="Error",
                rel_attribute=monitor.rel_attribute,
                indexability_status="Unknown",
                anchor_found=False,
                change_note=f"SSRF Guard blocked URL: {reason}",
                response_time_ms=0,
                checked_at=now,
            )
        )
        db.commit()
        return monitor

    prev_link_status = monitor.link_status
    prev_http = monitor.http_status
    prev_rel = monitor.rel_attribute
    prev_idx = monitor.indexability_status

    t0 = time.monotonic()
    http_status: Optional[int] = None
    link_status = "Missing Link"
    rel_found = monitor.rel_attribute or "unknown"
    indexability = "Indexable"
    anchor_matched = False
    note = ""

    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
    }

    try:
        async with httpx.AsyncClient(timeout=float(timeout_seconds), verify=False, headers=headers) as client:
            resp, final_url = await fetch_url_safely(client, monitor.source_url, max_redirects=3)
            ms = int((time.monotonic() - t0) * 1000)
            http_status = resp.status_code

            if http_status >= 400:
                link_status = "HTTP Error" if http_status != 404 else "Removed"
                indexability = "Non-200 HTTP"
                note = f"Source URL returned HTTP {http_status}."
            else:
                x_robots = (resp.headers.get("x-robots-tag") or "").lower()
                if "noindex" in x_robots:
                    indexability = "Noindex"

                soup = BeautifulSoup(resp.text or "", "lxml")
                meta_robots = soup.find("meta", attrs={"name": lambda v: v and v.lower() == "robots"})
                if meta_robots:
                    mr_content = str(meta_robots.get("content") or "").lower()
                    if "noindex" in mr_content:
                        indexability = "Noindex"

                # Check robots.txt disallow for source path cleanly
                parsed_src = urlparse(final_url or monitor.source_url)
                robots_url = f"{parsed_src.scheme}://{parsed_src.netloc}/robots.txt"
                if validate_safe_url(robots_url)[0]:
                    try:
                        rb_resp = await client.get(robots_url, timeout=4.0)
                        if rb_resp.status_code == 200:
                            src_path = parsed_src.path or "/"
                            for line in (rb_resp.text or "").splitlines():
                                clean = line.strip().lower()
                                if clean.startswith("disallow:"):
                                    dis = clean.split(":", 1)[1].strip()
                                    if dis and dis != "" and src_path.lower().startswith(dis):
                                        indexability = "Robots Blocked"
                                        break
                    except Exception:
                        pass

                # Parse all <a> links looking for destination_url
                target_norm = _normalize_compare_url(monitor.destination_url)
                matched_tag = None
                for a in soup.find_all("a", href=True):
                    href_val = str(a.get("href") or "")
                    if target_norm in _normalize_compare_url(href_val) or monitor.destination_url.rstrip("/") in href_val:
                        matched_tag = a
                        break

                if matched_tag:
                    text_found = " ".join(matched_tag.get_text(" ", strip=True).split())
                    rel_raw = matched_tag.get("rel") or []
                    if isinstance(rel_raw, str):
                        rel_tokens = [t.lower() for t in rel_raw.split()]
                    else:
                        rel_tokens = [str(t).lower() for t in rel_raw]

                    if "sponsored" in rel_tokens:
                        rel_found = "sponsored"
                    elif "ugc" in rel_tokens:
                        rel_found = "ugc"
                    elif "nofollow" in rel_tokens:
                        rel_found = "nofollow"
                    else:
                        rel_found = "dofollow"

                    expected_anchor = (monitor.anchor_text or "").strip().lower()
                    anchor_matched = expected_anchor in text_found.lower() if expected_anchor else True
                    link_status = "Active" if anchor_matched else "Anchor Mismatch"

                    if not monitor.first_detected_at:
                        monitor.first_detected_at = now
                    note = (
                        f"Backlink verified (HTTP {http_status}, rel={rel_found}, indexability={indexability}"
                        + (f", observed anchor='{text_found[:80]}'" if text_found else "")
                        + ")."
                    )
                else:
                    link_status = "Missing Link"
                    note = f"Source page returned HTTP {http_status} but destination link was not found in HTML."
                    if monitor.publication_status in ("draft", "pending", "future"):
                        note += f" Note: Post status is currently '{monitor.publication_status}'."

    except Exception as exc:
        ms = int((time.monotonic() - t0) * 1000)
        link_status = "HTTP Error"
        indexability = "Unknown"
        note = f"Check failed: {str(exc)[:220]}"

    changes = []
    if prev_link_status != link_status:
        changes.append(f"link_status: {prev_link_status} -> {link_status}")
    if prev_http != http_status:
        changes.append(f"http_status: {prev_http} -> {http_status}")
    if prev_rel != rel_found:
        changes.append(f"rel: {prev_rel} -> {rel_found}")
    if prev_idx != indexability:
        changes.append(f"indexability: {prev_idx} -> {indexability}")
    if changes:
        note = f"Changes detected ({'; '.join(changes)}). {note}"

    monitor.http_status = http_status
    monitor.link_status = link_status
    monitor.rel_attribute = rel_found
    monitor.indexability_status = indexability
    monitor.last_checked_at = now

    db.add(
        BacklinkCheckLog(
            monitor_id=monitor.id,
            http_status=http_status,
            link_status=link_status,
            rel_attribute=rel_found,
            indexability_status=indexability,
            anchor_found=anchor_matched,
            change_note=note[:500],
            response_time_ms=ms,
            checked_at=now,
        )
    )
    db.commit()
    db.refresh(monitor)
    return monitor

