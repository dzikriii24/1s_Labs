import html
import re
from typing import Any, Dict, List, Optional
from urllib.parse import urlparse


VALID_PLACEMENT_TYPES = {"contextual", "editorial", "resource_page", "article_reference"}
VALID_REL_ATTRIBUTES = {"dofollow", "nofollow", "sponsored", "ugc"}


def _build_anchor_tag(target_url: str, anchor_text: str, rel_attribute: str) -> str:
    safe_url = html.escape(target_url.strip(), quote=True)
    safe_anchor = html.escape(anchor_text.strip())
    rel_attr = (rel_attribute or "dofollow").strip().lower()
    if rel_attr == "dofollow":
        return f'<a href="{safe_url}" target="_blank" rel="noopener">{safe_anchor}</a>'
    return f'<a href="{safe_url}" target="_blank" rel="{html.escape(rel_attr)} noopener">{safe_anchor}</a>'


def build_contextual_article_html(
    article_title: str,
    article_content: str,
    target_url: str,
    anchor_text: str,
    placement_type: str = "contextual",
    rel_attribute: str = "dofollow",
) -> str:
    """
    Constructs clean editorial HTML placing the authorized backlink naturally according
    to the requested placement type without destructive mass injection.
    """
    content = (article_content or "").strip()
    anchor_html = _build_anchor_tag(target_url, anchor_text, rel_attribute)
    escaped_anchor = html.escape(anchor_text.strip())

    # If user explicitly marked {{backlink}} token inside article content, replace cleanly
    if "{{backlink}}" in content:
        formatted = content.replace("{{backlink}}", anchor_html)
    elif f"href=\"{target_url.strip()}\"" in content or f"href='{target_url.strip()}'" in content:
        formatted = content
    elif placement_type == "contextual":
        # Replace first contextual mention of the anchor phrase if present cleanly inside text
        pattern = re.compile(re.escape(anchor_text.strip()), re.IGNORECASE)
        if pattern.search(content):
            formatted = pattern.sub(anchor_html, content, count=1)
        else:
            paragraphs = [p.strip() for p in content.split("\n\n") if p.strip()]
            note = (
                f"<p>For deeper technical context and implementation documentation, explore "
                f"{anchor_html}, which aligns directly with the topic discussed above.</p>"
            )
            if len(paragraphs) >= 2:
                wrapped = [f"<p>{p}</p>" if not p.startswith("<") else p for p in paragraphs]
                wrapped.insert(1, note)
                formatted = "\n".join(wrapped)
                return formatted
            formatted = f"<p>{content}</p>\n{note}"
    elif placement_type == "editorial":
        formatted = (
            f"{content}\n\n"
            f'<blockquote class="wpscout-editorial-note"><p><strong>Editorial Note:</strong> '
            f'Recommended further reading on {anchor_html}.</p></blockquote>'
        )
    elif placement_type == "resource_page":
        domain_host = urlparse(target_url).netloc or target_url
        formatted = (
            f"{content}\n\n"
            f"<h3>Featured Technical Resource</h3>\n"
            f"<ul><li>{anchor_html} — Verified resource at <code>{html.escape(domain_host)}</code></li></ul>"
        )
    else:
        # article_reference
        formatted = (
            f"{content}\n\n"
            f"<h3>References &amp; Further Reading</h3>\n"
            f"<ol><li>{anchor_html}</li></ol>"
        )

    # Ensure plain text paragraphs become clean <p> tags for WordPress REST HTML rendering
    if "<p>" not in formatted and "<blockquote" not in formatted and "<ul>" not in formatted and "<ol>" not in formatted:
        paras = [f"<p>{p.strip()}</p>" for p in formatted.split("\n\n") if p.strip()]
        formatted = "\n".join(paras) if paras else f"<p>{formatted}</p>"
    return formatted


def compute_backlink_relevance_and_preview(
    article_title: str,
    article_content: str,
    target_url: str,
    anchor_text: str,
    target_keywords: Optional[str] = None,
    placement_type: str = "contextual",
    rel_attribute: str = "dofollow",
) -> Dict[str, Any]:
    """
    Validates content quality, link density, anchor appropriateness, keyword overlap,
    and generates deterministic article preview HTML for pre-publish approval.
    """
    issues: List[str] = []
    warnings: List[str] = []

    raw_text = re.sub(r"<[^>]+>", " ", article_content or "")
    words = [w for w in re.findall(r"[a-zA-Z0-9_-]+", raw_text) if w]
    word_count = len(words)

    score = 35  # Baseline score

    if word_count >= 150:
        score += 20
    elif word_count >= 60:
        score += 12
    elif word_count >= 25:
        score += 5
        warnings.append("Article content is relatively short (< 60 words); richer editorial context improves backlink quality.")
    else:
        issues.append("Article content must contain at least 25 words for meaningful editorial context.")

    # Keyword / topic alignment check
    kw_tokens: List[str] = []
    if target_keywords:
        kw_tokens = [k.strip().lower() for k in re.split(r"[,;]+", target_keywords) if len(k.strip()) >= 2]
    if not kw_tokens:
        kw_tokens = [w.lower() for w in re.findall(r"[a-zA-Z0-9]+", article_title or "") if len(w) >= 4][:5]

    combined_low = f"{article_title or ''} {raw_text}".lower()
    matched_kws = [kw for kw in kw_tokens if kw in combined_low]
    if kw_tokens:
        overlap_ratio = len(matched_kws) / len(kw_tokens)
        score += int(overlap_ratio * 25)
        if overlap_ratio < 0.25:
            warnings.append("Low topical overlap between target keywords and article body.")
    else:
        score += 12

    # Anchor naturalness check
    generic_anchors = {"click here", "here", "link", "read more", "visit site", "buy now"}
    anchor_clean = (anchor_text or "").strip().lower()
    if anchor_clean in generic_anchors:
        warnings.append(f"Anchor text '{anchor_text}' is overly generic; descriptive contextual anchors are recommended.")
    else:
        score += 10

    if anchor_clean and anchor_clean in raw_text.lower():
        score += 10

    parsed_dest = urlparse((target_url or "").strip())
    if parsed_dest.scheme not in ("http", "https") or not parsed_dest.netloc:
        issues.append("Destination URL must be a valid HTTP or HTTPS web address.")

    if placement_type not in VALID_PLACEMENT_TYPES:
        issues.append(f"Unsupported placement_type '{placement_type}'.")
    if rel_attribute not in VALID_REL_ATTRIBUTES:
        issues.append(f"Unsupported rel_attribute '{rel_attribute}'.")

    preview_html = build_contextual_article_html(
        article_title=article_title,
        article_content=article_content,
        target_url=target_url,
        anchor_text=anchor_text,
        placement_type=placement_type,
        rel_attribute=rel_attribute,
    )

    outbound_links = len(re.findall(r"<a\s+[^>]*href=", preview_html, flags=re.IGNORECASE))
    if outbound_links > 5 and word_count < 300:
        warnings.append("High outbound link density detected relative to article length.")
        score = max(10, score - 15)

    final_score = max(0, min(100, score))
    notes = (
        f"Word count: {word_count}; matched topical terms: {', '.join(matched_kws) or 'title-aligned'}; "
        f"outbound links in preview: {outbound_links}; placement: {placement_type} ({rel_attribute})."
    )
    if warnings:
        notes += " Notes: " + " | ".join(warnings)

    return {
        "valid": len(issues) == 0,
        "relevance_score": final_score,
        "word_count": word_count,
        "outbound_links_count": outbound_links,
        "matched_keywords": matched_kws,
        "issues": issues,
        "warnings": warnings,
        "notes": notes,
        "preview_html": preview_html,
    }

