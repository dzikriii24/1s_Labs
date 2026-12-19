<?php
declare(strict_types=1);

/**
 * Loads MySQL credentials strictly from the existing .env file.
 * Never hardcodes credentials or exposes secrets to the client.
 */
function loadKolektEnv(): array
{
    static $cached = null;
    if ($cached !== null) {
        return $cached;
    }

    $candidates = [
        dirname(__DIR__, 2) . '/.env',
        dirname(__DIR__, 3) . '/.env',
    ];

    $env = [];
    foreach ($candidates as $file) {
        if (is_file($file) && is_readable($file)) {
            $lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            if ($lines === false) {
                continue;
            }
            foreach ($lines as $line) {
                $trimmed = trim($line);
                if ($trimmed === '' || str_starts_with($trimmed, '#')) {
                    continue;
                }
                $parts = explode('=', $trimmed, 2);
                if (count($parts) === 2) {
                    $key = trim($parts[0]);
                    $val = trim($parts[1], " \t\n\r\0\x0B\"'");
                    $env[$key] = $val;
                }
            }
            break;
        }
    }

    $host = $env['DB_HOST'] ?? $env['HOST'] ?? getenv('DB_HOST') ?: '';
    $port = $env['DB_PORT'] ?? $env['PORT'] ?? getenv('DB_PORT') ?: '3306';
    $name = $env['DB_NAME'] ?? $env['DATABASE'] ?? getenv('DB_NAME') ?: '';
    $user = $env['DB_USER'] ?? $env['USER'] ?? getenv('DB_USER') ?: '';
    $pass = $env['DB_PASS'] ?? $env['PASSWORD'] ?? getenv('DB_PASS') ?: '';

    if ($host === '' || $name === '' || $user === '') {
        throw new RuntimeException('Database environment configuration is missing.');
    }

    $cached = [
        'host' => $host,
        'port' => $port,
        'name' => $name,
        'user' => $user,
        'pass' => $pass,
    ];

    return $cached;
}

function getKolektDb(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $cfg = loadKolektEnv();
    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        $cfg['host'],
        $cfg['port'],
        $cfg['name']
    );

    $pdo = new PDO($dsn, $cfg['user'], $cfg['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $pdo;
}

