<?php
declare(strict_types=1);

/**
 * Sanitizes rich-text HTML using a strict tag & attribute allowlist.
 * Prevents XSS, inline event handlers, scripts, iframes, and javascript: URIs.
 */
function sanitizeSafeHtml(?string $html): ?string
{
    if ($html === null) {
        return null;
    }
    $html = trim($html);
    if ($html === '') {
        return null;
    }

    if (!class_exists('DOMDocument')) {
        return nl2br(htmlspecialchars(strip_tags($html), ENT_QUOTES, 'UTF-8'));
    }

    $allowedTags = [
        'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's',
        'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote',
        'a', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'code',
    ];
    $allowedAttrs = [
        'a' => ['href', 'title', 'target', 'rel'],
        'th' => ['colspan', 'rowspan'],
        'td' => ['colspan', 'rowspan'],
    ];

    $dom = new DOMDocument('1.0', 'UTF-8');
    $prev = libxml_use_internal_errors(true);
    $dom->loadHTML(
        '<?xml encoding="utf-8" ?><div id="kolekt-root">' . $html . '</div>',
        LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD
    );
    libxml_clear_errors();
    libxml_use_internal_errors($prev);

    $root = $dom->getElementById('kolekt-root');
    if (!$root) {
        return '';
    }

    $sanitizeNode = static function (DOMNode $node) use (&$sanitizeNode, $allowedTags, $allowedAttrs): void {
        if (!$node->hasChildNodes()) {
            return;
        }
        $children = [];
        foreach ($node->childNodes as $child) {
            $children[] = $child;
        }
        foreach ($children as $child) {
            if ($child instanceof DOMComment) {
                $node->removeChild($child);
                continue;
            }
            if ($child instanceof DOMElement) {
                $tag = strtolower($child->tagName);
                if (in_array($tag, ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'form', 'input', 'button'], true)) {
                    $node->removeChild($child);
                    continue;
                }
                if (!in_array($tag, $allowedTags, true)) {
                    $sanitizeNode($child);
                    while ($child->firstChild) {
                        $node->insertBefore($child->firstChild, $child);
                    }
                    $node->removeChild($child);
                    continue;
                }

                $allowed = $allowedAttrs[$tag] ?? [];
                $attrsToRemove = [];
                foreach ($child->attributes as $attr) {
                    $name = strtolower($attr->name);
                    if (!in_array($name, $allowed, true) || str_starts_with($name, 'on')) {
                        $attrsToRemove[] = $attr->name;
                    }
                }
                foreach ($attrsToRemove as $attrName) {
                    $child->removeAttribute($attrName);
                }

                if ($tag === 'a') {
                    $href = trim((string)$child->getAttribute('href'));
                    if ($href === '' || !isSafeUrl($href, true)) {
                        $child->removeAttribute('href');
                    }
                    if ($child->getAttribute('target') === '_blank') {
                        $child->setAttribute('rel', 'noopener noreferrer');
                    } else {
                        $child->removeAttribute('target');
                    }
                }

                $sanitizeNode($child);
            }
        }
    };

    $sanitizeNode($root);

    $output = '';
    foreach ($root->childNodes as $child) {
        $output .= $dom->saveHTML($child);
    }
    return trim($output);
}

/**
 * Validates and moves an uploaded raster image into /uploads/YYYY/MM/.
 * SVG uploads are intentionally disallowed to prevent stored XSS payloads.
 */
function handleImageUpload(array $file): array
{
    $maxBytes = 8 * 1024 * 1024; // 8 MB
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        $msg = match ($file['error'] ?? UPLOAD_ERR_NO_FILE) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Uploaded file exceeds maximum allowed size.',
            UPLOAD_ERR_NO_FILE => 'No file uploaded.',
            default => 'Upload failed.',
        };
        throw new RuntimeException($msg);
    }

    $size = (int)($file['size'] ?? 0);
    if ($size <= 0 || $size > $maxBytes) {
        throw new RuntimeException('Image must be between 1 byte and 8 MB.');
    }

    $tmp = (string)($file['tmp_name'] ?? '');
    if (!is_uploaded_file($tmp)) {
        throw new RuntimeException('Invalid upload source.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string)$finfo->file($tmp);

    $mimeMap = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];
    if (!isset($mimeMap[$mime])) {
        throw new RuntimeException('Only JPG, PNG, WEBP, and GIF images are allowed.');
    }

    $imgInfo = @getimagesize($tmp);
    if ($imgInfo === false || ($imgInfo[0] ?? 0) <= 0 || ($imgInfo[1] ?? 0) <= 0) {
        throw new RuntimeException('File is not a valid image.');
    }

    $ext = $mimeMap[$mime];
    $origName = (string)($file['name'] ?? ('image.' . $ext));
    $base = pathinfo($origName, PATHINFO_FILENAME);
    $safeBase = substr(slugify($base), 0, 50);
    $random = bin2hex(random_bytes(6));
    $filename = "{$safeBase}-{$random}.{$ext}";

    $subDir = gmdate('Y/m');
    $webRoot = dirname(__DIR__, 2);
    $targetDir = $webRoot . '/uploads/' . $subDir;
    if (!is_dir($targetDir) && !mkdir($targetDir, 0755, true) && !is_dir($targetDir)) {
        throw new RuntimeException('Failed to create uploads directory.');
    }

    $targetPath = $targetDir . '/' . $filename;
    if (!move_uploaded_file($tmp, $targetPath)) {
        throw new RuntimeException('Failed to store uploaded image.');
    }
    @chmod($targetPath, 0644);

    $relativeUrl = '/uploads/' . $subDir . '/' . $filename;

    return [
        'file_name' => $filename,
        'file_path' => $relativeUrl,
        'url' => $relativeUrl,
        'mime_type' => $mime,
        'file_size' => $size,
        'width' => (int)$imgInfo[0],
        'height' => (int)$imgInfo[1],
        'alt_text' => ucwords(str_replace('-', ' ', $safeBase)),
    ];
}
