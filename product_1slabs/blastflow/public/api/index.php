<?php
declare(strict_types=1);

ini_set('display_errors', '0');
error_reporting(E_ALL);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/**
 * Load .env configuration from application root
 */
function loadEnvConfig(): array
{
    $candidates = [
        dirname(__DIR__) . '/.env',
        dirname(__DIR__, 2) . '/.env',
        '/home/u1zh8984/public_html/blastflow.1slabs.my.id/.env',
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

    return [
        'host' => $env['DB_HOST'] ?? $env['HOST'] ?? '127.0.0.1',
        'port' => $env['DB_PORT'] ?? $env['PORT'] ?? '3306',
        'name' => $env['DB_NAME'] ?? $env['DATABASE'] ?? 'u1zh8984_s25_blastflow',
        'user' => $env['DB_USER'] ?? $env['USER'] ?? 'u1zh8984_u25bla',
        'pass' => $env['DB_PASS'] ?? $env['PASSWORD'] ?? '',
    ];
}

function getDatabaseConnection(): PDO
{
    $cfg = loadEnvConfig();
    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        $cfg['host'],
        $cfg['port'],
        $cfg['name']
    );

    return new PDO($dsn, $cfg['user'], $cfg['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}

function ensureSchema(PDO $pdo): void
{
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS bf_state_snapshots (
            id VARCHAR(64) NOT NULL PRIMARY KEY,
            state_json LONGTEXT NOT NULL,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS bf_users (
            id VARCHAR(32) NOT NULL PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(160) NOT NULL,
            company VARCHAR(160) NOT NULL,
            role VARCHAR(32) NOT NULL,
            status VARCHAR(32) NOT NULL,
            plan VARCHAR(64) NOT NULL,
            credits INT NOT NULL DEFAULT 0,
            total_campaigns INT NOT NULL DEFAULT 0,
            connected_accounts INT NOT NULL DEFAULT 0,
            total_spent_idr BIGINT NOT NULL DEFAULT 0,
            phone VARCHAR(64) NOT NULL DEFAULT '',
            joined_at VARCHAR(32) NOT NULL DEFAULT '',
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS bf_wa_accounts (
            id VARCHAR(32) NOT NULL PRIMARY KEY,
            phone_number VARCHAR(64) NOT NULL,
            masked_number VARCHAR(64) NOT NULL,
            display_name VARCHAR(160) NOT NULL,
            owner_name VARCHAR(120) NOT NULL,
            owner_company VARCHAR(160) NOT NULL,
            owner_role VARCHAR(32) NOT NULL,
            provider_name VARCHAR(160) NOT NULL,
            integration_type VARCHAR(120) NOT NULL,
            status VARCHAR(32) NOT NULL,
            health_score INT NOT NULL DEFAULT 100,
            daily_limit INT NOT NULL DEFAULT 10000,
            messages_sent_today INT NOT NULL DEFAULT 0,
            total_messages_sent INT NOT NULL DEFAULT 0,
            earnings_generated_idr BIGINT NOT NULL DEFAULT 0,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS bf_contacts (
            id VARCHAR(32) NOT NULL PRIMARY KEY,
            name VARCHAR(140) NOT NULL,
            phone VARCHAR(64) NOT NULL,
            email VARCHAR(160) NOT NULL,
            company VARCHAR(160) NOT NULL,
            city VARCHAR(96) NOT NULL,
            group_id VARCHAR(32) NOT NULL,
            group_name VARCHAR(120) NOT NULL,
            source VARCHAR(64) NOT NULL,
            opt_in_status VARCHAR(32) NOT NULL,
            engagement_score INT NOT NULL DEFAULT 80,
            created_at VARCHAR(32) NOT NULL DEFAULT '',
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS bf_campaigns (
            id VARCHAR(32) NOT NULL PRIMARY KEY,
            name VARCHAR(180) NOT NULL,
            category VARCHAR(64) NOT NULL,
            type VARCHAR(64) NOT NULL,
            owner_name VARCHAR(120) NOT NULL,
            owner_company VARCHAR(160) NOT NULL,
            target_group_name VARCHAR(120) NOT NULL,
            whatsapp_account_number VARCHAR(64) NOT NULL,
            total_recipients INT NOT NULL DEFAULT 0,
            sent_count INT NOT NULL DEFAULT 0,
            delivered_count INT NOT NULL DEFAULT 0,
            read_count INT NOT NULL DEFAULT 0,
            failed_count INT NOT NULL DEFAULT 0,
            status VARCHAR(32) NOT NULL,
            scheduled_date VARCHAR(32) NOT NULL DEFAULT '',
            estimated_credits INT NOT NULL DEFAULT 0,
            progress_percent INT NOT NULL DEFAULT 0,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS bf_transactions (
            id VARCHAR(32) NOT NULL PRIMARY KEY,
            reference VARCHAR(64) NOT NULL,
            user_name VARCHAR(120) NOT NULL,
            company VARCHAR(160) NOT NULL,
            user_role VARCHAR(32) NOT NULL,
            type VARCHAR(64) NOT NULL,
            credits INT NOT NULL DEFAULT 0,
            amount_idr BIGINT NOT NULL DEFAULT 0,
            payment_method VARCHAR(96) NOT NULL,
            status VARCHAR(32) NOT NULL,
            created_at VARCHAR(32) NOT NULL,
            description VARCHAR(255) NOT NULL DEFAULT ''
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS bf_withdrawals (
            id VARCHAR(32) NOT NULL PRIMARY KEY,
            reference VARCHAR(64) NOT NULL,
            provider_name VARCHAR(160) NOT NULL,
            amount_idr BIGINT NOT NULL DEFAULT 0,
            bank_name VARCHAR(120) NOT NULL,
            account_number VARCHAR(64) NOT NULL,
            account_holder VARCHAR(160) NOT NULL,
            status VARCHAR(32) NOT NULL,
            requested_at VARCHAR(32) NOT NULL,
            processed_at VARCHAR(32) DEFAULT NULL,
            notes VARCHAR(255) DEFAULT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
}

function syncNormalizedTables(PDO $pdo, array $state): void
{
    if (!empty($state['users']) && is_array($state['users'])) {
        $pdo->exec("DELETE FROM bf_users");
        $stmt = $pdo->prepare("
            INSERT INTO bf_users (id, name, email, company, role, status, plan, credits, total_campaigns, connected_accounts, total_spent_idr, phone, joined_at)
            VALUES (:id, :name, :email, :company, :role, :status, :plan, :credits, :total_campaigns, :connected_accounts, :total_spent_idr, :phone, :joined_at)
        ");
        foreach ($state['users'] as $u) {
            $stmt->execute([
                ':id' => (string)($u['id'] ?? ''),
                ':name' => (string)($u['name'] ?? ''),
                ':email' => (string)($u['email'] ?? ''),
                ':company' => (string)($u['company'] ?? ''),
                ':role' => (string)($u['role'] ?? 'client'),
                ':status' => (string)($u['status'] ?? 'Active'),
                ':plan' => (string)($u['plan'] ?? 'Starter'),
                ':credits' => (int)($u['credits'] ?? 0),
                ':total_campaigns' => (int)($u['totalCampaigns'] ?? 0),
                ':connected_accounts' => (int)($u['connectedAccounts'] ?? 0),
                ':total_spent_idr' => (int)($u['totalSpentIDR'] ?? 0),
                ':phone' => (string)($u['phone'] ?? ''),
                ':joined_at' => (string)($u['joinedAt'] ?? ''),
            ]);
        }
    }

    if (!empty($state['whatsappAccounts']) && is_array($state['whatsappAccounts'])) {
        $pdo->exec("DELETE FROM bf_wa_accounts");
        $stmt = $pdo->prepare("
            INSERT INTO bf_wa_accounts (id, phone_number, masked_number, display_name, owner_name, owner_company, owner_role, provider_name, integration_type, status, health_score, daily_limit, messages_sent_today, total_messages_sent, earnings_generated_idr)
            VALUES (:id, :phone_number, :masked_number, :display_name, :owner_name, :owner_company, :owner_role, :provider_name, :integration_type, :status, :health_score, :daily_limit, :messages_sent_today, :total_messages_sent, :earnings_generated_idr)
        ");
        foreach ($state['whatsappAccounts'] as $wa) {
            $stmt->execute([
                ':id' => (string)($wa['id'] ?? ''),
                ':phone_number' => (string)($wa['phoneNumber'] ?? ''),
                ':masked_number' => (string)($wa['maskedNumber'] ?? ''),
                ':display_name' => (string)($wa['displayName'] ?? ''),
                ':owner_name' => (string)($wa['ownerName'] ?? ''),
                ':owner_company' => (string)($wa['ownerCompany'] ?? ''),
                ':owner_role' => (string)($wa['ownerRole'] ?? 'client'),
                ':provider_name' => (string)($wa['providerName'] ?? ''),
                ':integration_type' => (string)($wa['integrationType'] ?? ''),
                ':status' => (string)($wa['status'] ?? 'Connected'),
                ':health_score' => (int)($wa['healthScore'] ?? 100),
                ':daily_limit' => (int)($wa['dailyLimit'] ?? 10000),
                ':messages_sent_today' => (int)($wa['messagesSentToday'] ?? 0),
                ':total_messages_sent' => (int)($wa['totalMessagesSent'] ?? 0),
                ':earnings_generated_idr' => (int)($wa['earningsGeneratedIDR'] ?? 0),
            ]);
        }
    }

    if (!empty($state['contacts']) && is_array($state['contacts'])) {
        $pdo->exec("DELETE FROM bf_contacts");
        $stmt = $pdo->prepare("
            INSERT INTO bf_contacts (id, name, phone, email, company, city, group_id, group_name, source, opt_in_status, engagement_score, created_at)
            VALUES (:id, :name, :phone, :email, :company, :city, :group_id, :group_name, :source, :opt_in_status, :engagement_score, :created_at)
        ");
        foreach ($state['contacts'] as $c) {
            $stmt->execute([
                ':id' => (string)($c['id'] ?? ''),
                ':name' => (string)($c['name'] ?? ''),
                ':phone' => (string)($c['phone'] ?? ''),
                ':email' => (string)($c['email'] ?? ''),
                ':company' => (string)($c['company'] ?? ''),
                ':city' => (string)($c['city'] ?? ''),
                ':group_id' => (string)($c['groupId'] ?? ''),
                ':group_name' => (string)($c['groupName'] ?? ''),
                ':source' => (string)($c['source'] ?? 'CSV Import'),
                ':opt_in_status' => (string)($c['optInStatus'] ?? 'Opted-In'),
                ':engagement_score' => (int)($c['engagementScore'] ?? 80),
                ':created_at' => (string)($c['createdAt'] ?? ''),
            ]);
        }
    }

    if (!empty($state['campaigns']) && is_array($state['campaigns'])) {
        $pdo->exec("DELETE FROM bf_campaigns");
        $stmt = $pdo->prepare("
            INSERT INTO bf_campaigns (id, name, category, type, owner_name, owner_company, target_group_name, whatsapp_account_number, total_recipients, sent_count, delivered_count, read_count, failed_count, status, scheduled_date, estimated_credits, progress_percent)
            VALUES (:id, :name, :category, :type, :owner_name, :owner_company, :target_group_name, :whatsapp_account_number, :total_recipients, :sent_count, :delivered_count, :read_count, :failed_count, :status, :scheduled_date, :estimated_credits, :progress_percent)
        ");
        foreach ($state['campaigns'] as $cmp) {
            $stmt->execute([
                ':id' => (string)($cmp['id'] ?? ''),
                ':name' => (string)($cmp['name'] ?? ''),
                ':category' => (string)($cmp['category'] ?? ''),
                ':type' => (string)($cmp['type'] ?? ''),
                ':owner_name' => (string)($cmp['ownerName'] ?? ''),
                ':owner_company' => (string)($cmp['ownerCompany'] ?? ''),
                ':target_group_name' => (string)($cmp['targetGroupName'] ?? ''),
                ':whatsapp_account_number' => (string)($cmp['whatsappAccountNumber'] ?? ''),
                ':total_recipients' => (int)($cmp['totalRecipients'] ?? 0),
                ':sent_count' => (int)($cmp['sentCount'] ?? 0),
                ':delivered_count' => (int)($cmp['deliveredCount'] ?? 0),
                ':read_count' => (int)($cmp['readCount'] ?? 0),
                ':failed_count' => (int)($cmp['failedCount'] ?? 0),
                ':status' => (string)($cmp['status'] ?? 'Draft'),
                ':scheduled_date' => (string)($cmp['scheduledDate'] ?? ''),
                ':estimated_credits' => (int)($cmp['estimatedCredits'] ?? 0),
                ':progress_percent' => (int)($cmp['progressPercent'] ?? 0),
            ]);
        }
    }

    if (!empty($state['transactions']) && is_array($state['transactions'])) {
        $pdo->exec("DELETE FROM bf_transactions");
        $stmt = $pdo->prepare("
            INSERT INTO bf_transactions (id, reference, user_name, company, user_role, type, credits, amount_idr, payment_method, status, created_at, description)
            VALUES (:id, :reference, :user_name, :company, :user_role, :type, :credits, :amount_idr, :payment_method, :status, :created_at, :description)
        ");
        foreach ($state['transactions'] as $trx) {
            $stmt->execute([
                ':id' => (string)($trx['id'] ?? ''),
                ':reference' => (string)($trx['reference'] ?? ''),
                ':user_name' => (string)($trx['userName'] ?? ''),
                ':company' => (string)($trx['company'] ?? ''),
                ':user_role' => (string)($trx['userRole'] ?? 'client'),
                ':type' => (string)($trx['type'] ?? 'Top-Up'),
                ':credits' => (int)($trx['credits'] ?? 0),
                ':amount_idr' => (int)($trx['amountIDR'] ?? 0),
                ':payment_method' => (string)($trx['paymentMethod'] ?? ''),
                ':status' => (string)($trx['status'] ?? 'Completed'),
                ':created_at' => (string)($trx['createdAt'] ?? ''),
                ':description' => (string)($trx['description'] ?? ''),
            ]);
        }
    }

    if (!empty($state['withdrawals']) && is_array($state['withdrawals'])) {
        $pdo->exec("DELETE FROM bf_withdrawals");
        $stmt = $pdo->prepare("
            INSERT INTO bf_withdrawals (id, reference, provider_name, amount_idr, bank_name, account_number, account_holder, status, requested_at, processed_at, notes)
            VALUES (:id, :reference, :provider_name, :amount_idr, :bank_name, :account_number, :account_holder, :status, :requested_at, :processed_at, :notes)
        ");
        foreach ($state['withdrawals'] as $wd) {
            $stmt->execute([
                ':id' => (string)($wd['id'] ?? ''),
                ':reference' => (string)($wd['reference'] ?? ''),
                ':provider_name' => (string)($wd['providerName'] ?? ''),
                ':amount_idr' => (int)($wd['amountIDR'] ?? 0),
                ':bank_name' => (string)($wd['bankName'] ?? ''),
                ':account_number' => (string)($wd['accountNumber'] ?? ''),
                ':account_holder' => (string)($wd['accountHolder'] ?? ''),
                ':status' => (string)($wd['status'] ?? 'Pending'),
                ':requested_at' => (string)($wd['requestedAt'] ?? ''),
                ':processed_at' => isset($wd['processedAt']) ? (string)$wd['processedAt'] : null,
                ':notes' => isset($wd['notes']) ? (string)$wd['notes'] : null,
            ]);
        }
    }
}

try {
    $pdo = getDatabaseConnection();
    ensureSchema($pdo);

    $uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/api', PHP_URL_PATH) ?: '/api';
    $route = preg_replace('#^.*?/api(?:/index\.php)?#', '', $uriPath);
    $route = '/' . trim((string)$route, '/');

    if ($method === 'GET' && ($route === '/' || $route === '/health')) {
        $counts = [
            'users' => (int)$pdo->query("SELECT COUNT(*) FROM bf_users")->fetchColumn(),
            'wa_accounts' => (int)$pdo->query("SELECT COUNT(*) FROM bf_wa_accounts")->fetchColumn(),
            'contacts' => (int)$pdo->query("SELECT COUNT(*) FROM bf_contacts")->fetchColumn(),
            'campaigns' => (int)$pdo->query("SELECT COUNT(*) FROM bf_campaigns")->fetchColumn(),
            'transactions' => (int)$pdo->query("SELECT COUNT(*) FROM bf_transactions")->fetchColumn(),
            'withdrawals' => (int)$pdo->query("SELECT COUNT(*) FROM bf_withdrawals")->fetchColumn(),
        ];
        echo json_encode([
            'ok' => true,
            'database' => 'u1zh8984_s25_blastflow',
            'status' => 'connected',
            'counts' => $counts,
            'timestamp' => date('c'),
        ]);
        exit;
    }

    if ($method === 'GET' && $route === '/state') {
        $stmt = $pdo->prepare("SELECT state_json, updated_at FROM bf_state_snapshots WHERE id = 'primary' LIMIT 1");
        $stmt->execute();
        $row = $stmt->fetch();

        if (!$row) {
            echo json_encode([
                'ok' => true,
                'seeded' => false,
                'state' => null,
            ]);
            exit;
        }

        $decoded = json_decode((string)$row['state_json'], true);
        echo json_encode([
            'ok' => true,
            'seeded' => true,
            'updatedAt' => $row['updated_at'],
            'state' => $decoded,
        ]);
        exit;
    }

    if ($method === 'POST' && $route === '/state') {
        $rawBody = file_get_contents('php://input');
        $payload = json_decode((string)$rawBody, true);
        if (!is_array($payload) || !isset($payload['state']) || !is_array($payload['state'])) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Invalid state payload']);
            exit;
        }

        $state = $payload['state'];
        $encoded = json_encode($state, JSON_UNESCAPED_UNICODE);

        $pdo->beginTransaction();
        $stmt = $pdo->prepare("
            INSERT INTO bf_state_snapshots (id, state_json)
            VALUES ('primary', :state_json)
            ON DUPLICATE KEY UPDATE state_json = VALUES(state_json)
        ");
        $stmt->execute([':state_json' => $encoded]);

        syncNormalizedTables($pdo, $state);
        $pdo->commit();

        echo json_encode([
            'ok' => true,
            'saved' => true,
            'timestamp' => date('c'),
        ]);
        exit;
    }

    if ($method === 'POST' && $route === '/reset') {
        $pdo->beginTransaction();
        $pdo->exec("DELETE FROM bf_state_snapshots WHERE id = 'primary'");
        $pdo->exec("DELETE FROM bf_users");
        $pdo->exec("DELETE FROM bf_wa_accounts");
        $pdo->exec("DELETE FROM bf_contacts");
        $pdo->exec("DELETE FROM bf_campaigns");
        $pdo->exec("DELETE FROM bf_transactions");
        $pdo->exec("DELETE FROM bf_withdrawals");
        $pdo->commit();

        echo json_encode([
            'ok' => true,
            'reset' => true,
        ]);
        exit;
    }

    http_response_code(404);
    echo json_encode(['ok' => false, 'error' => 'Endpoint not found', 'route' => $route]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Database error: ' . $e->getMessage(),
    ]);
}

