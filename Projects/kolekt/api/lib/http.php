<?php
declare(strict_types=1);

function sendJson(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function sendError(string $message, int $status = 400, array $extra = []): void
{
    sendJson(array_merge(['ok' => false, 'error' => $message], $extra), $status);
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        sendError('Invalid JSON request payload.', 400);
    }
    return $decoded;
}

function clientIp(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return substr((string)$ip, 0, 64);
}

function slugify(string $value): string
{
    $value = strtolower(trim($value));
    $value = preg_replace('/[^a-z0-9]+/', '-', $value) ?? '';
    $value = trim($value, '-');
    return $value !== '' ? substr($value, 0, 180) : 'item-' . substr(bin2hex(random_bytes(3)), 0, 6);
}

function isSafeUrl(?string $url, bool $allowRelative = true): bool
{
    if ($url === null) {
        return false;
    }
    $u = trim($url);
    if ($u === '') {
        return false;
    }
    if ($allowRelative && (str_starts_with($u, '/') && !str_starts_with($u, '//'))) {
        return true;
    }
    $parts = parse_url($u);
    if (!is_array($parts) || empty($parts['scheme'])) {
        return false;
    }
    return in_array(strtolower((string)$parts['scheme']), ['http', 'https', 'mailto', 'tel'], true);
}

function cleanUrl(?string $url, bool $allowRelative = true): ?string
{
    if ($url === null) {
        return null;
    }
    $u = trim($url);
    if ($u === '') {
        return null;
    }
    return isSafeUrl($u, $allowRelative) ? substr($u, 0, 600) : null;
}

function cleanString(mixed $val, int $maxLen = 255): ?string
{
    if ($val === null) {
        return null;
    }
    $str = trim((string)$val);
    if ($str === '') {
        return null;
    }
    return mb_substr($str, 0, $maxLen);
}

function csvCell(mixed $val): string
{
    $s = (string)($val ?? '');
    if ($s !== '' && preg_match('/^[=+\-@\t\r]/', $s)) {
        return "'" . $s;
    }
    return $s;
}

function uniqueSlug(PDO $pdo, string $table, string $baseSlug, ?int $excludeId = null): string
{
    $allowed = ['products', 'categories', 'brands', 'clubs', 'collections', 'pages', 'size_charts', 'attribute_groups'];
    if (!in_array($table, $allowed, true)) {
        throw new InvalidArgumentException('Invalid table for slug check.');
    }
    $slug = slugify($baseSlug);
    $candidate = $slug;
    $i = 2;
    while (true) {
        if ($excludeId !== null) {
            $stmt = $pdo->prepare("SELECT id FROM `{$table}` WHERE slug = ? AND id <> ? LIMIT 1");
            $stmt->execute([$candidate, $excludeId]);
        } else {
            $stmt = $pdo->prepare("SELECT id FROM `{$table}` WHERE slug = ? LIMIT 1");
            $stmt->execute([$candidate]);
        }
        if (!$stmt->fetch()) {
            return $candidate;
        }
        $candidate = $slug . '-' . $i;
        $i++;
    }
}
