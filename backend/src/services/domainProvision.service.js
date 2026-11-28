const fs = require('fs');
const path = require('path');
const { query, withTransaction } = require('../db');
const {
  generateOrderNumber,
  generateInvoiceNumber,
  generateServiceCode
} = require('../utils/helpers');
const { cleanDomain, isValidDomain } = require('../utils/validation');
const { ensureServiceRoot } = require('../utils/fileSandbox');
const { domainService, subdomainService, sslService } = require('./cpanel.service');
const { logActivity } = require('../utils/activityLogger');
const { sendHostingActivatedEmail, sendMail } = require('./email.service');

const SERVER_IP = '103.119.237.132';
const NAMESERVERS = 'ns1.domainmurah.net, ns2.domainmurah.net';
const DEFAULT_CPANEL_USER = 'u1zh8984';

/**
 * Resolve host filesystem directory for a relative public_html path.
 */
function resolveLocalDocroot(relativeDocroot) {
  const cleanRel = String(relativeDocroot || '').replace(/^\/+/, '');
  if (fs.existsSync('/home/u1zh8984/public_html')) {
    return path.posix.join('/home/u1zh8984', cleanRel);
  }
  return path.join(__dirname, '../../storage', cleanRel);
}

/**
 * Parse domain metadata (internal .1slabs.my.id subdomain vs custom domain).
 */
function parseDomainMetadata(cleanedDomain, customDocroot = '') {
  const isSub1sLabs = cleanedDomain.endsWith('.1slabs.my.id') && cleanedDomain !== '1slabs.my.id';
  const subPrefix = isSub1sLabs ? cleanedDomain.slice(0, -'.1slabs.my.id'.length) : '';
  const domainType = isSub1sLabs ? 'free_subdomain' : 'custom_domain';
  const rootDomain = isSub1sLabs ? '1slabs.my.id' : cleanedDomain;

  const trimmedDoc = String(customDocroot || '').trim().replace(/\\/g, '/');
  const relativeDocroot = trimmedDoc
    ? trimmedDoc.replace(/^\/home\/u1zh8984\//, '').replace(/^\/+/, '')
    : `public_html/${cleanedDomain}`;
  const dbDocroot = `/home/u1zh8984/${relativeDocroot}`;

  return {
    isSub1sLabs,
    subPrefix,
    domainType,
    rootDomain,
    relativeDocroot,
    dbDocroot
  };
}

/**
 * Format JS Date to MySQL DATETIME string (YYYY-MM-DD HH:MM:SS).
 */
function formatMysqlDatetime(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/**
 * Compute expiration date and human-readable period label from admin override or plan defaults.
 */
function computeExpiration(plan, durationValue, durationUnit, explicitExpiresAt) {
  if (explicitExpiresAt) {
    const raw = String(explicitExpiresAt).trim();
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw)
      ? new Date(`${raw}T23:59:59`)
      : new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
      const err = new Error('Format tanggal kedaluwarsa tidak valid.');
      err.statusCode = 400;
      throw err;
    }
    const diffDays = Math.max(1, Math.ceil((parsed.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
    return {
      expiresAtSql: formatMysqlDatetime(parsed),
      expiresAtIso: parsed.toISOString(),
      periodLabel: `${diffDays} Hari`
    };
  }

  let value = Number(durationValue);
  let unit = durationUnit === 'days' || durationUnit === 'months' ? durationUnit : null;

  if (!Number.isFinite(value) || value <= 0 || !unit) {
    if (plan?.slug === 'free-hosting') {
      value = 14;
      unit = 'days';
    } else if (plan?.billing_cycle_months && Number(plan.billing_cycle_months) > 0) {
      value = Number(plan.billing_cycle_months);
      unit = 'months';
    } else {
      value = 12;
      unit = 'months';
    }
  }

  const expiry = new Date();
  if (unit === 'days') {
    expiry.setDate(expiry.getDate() + Math.round(value));
  } else {
    expiry.setMonth(expiry.getMonth() + Math.round(value));
  }

  const periodLabel = unit === 'days'
    ? `${Math.round(value)} Hari`
    : `${Math.round(value)} Bulan`;

  return {
    expiresAtSql: formatMysqlDatetime(expiry),
    expiresAtIso: expiry.toISOString(),
    periodLabel
  };
}

/**
 * Ensure web document root exists with default .htaccess and index.html if empty.
 */
function scaffoldDomainDirectory(relativeDocroot, cleanedDomain, serviceCode = null) {
  if (serviceCode) {
    ensureServiceRoot(serviceCode, cleanedDomain);
    return;
  }

  const localRoot = resolveLocalDocroot(relativeDocroot);
  if (!fs.existsSync(localRoot)) {
    fs.mkdirSync(localRoot, { recursive: true, mode: 0o755 });
  }

  const htaccessPath = path.join(localRoot, '.htaccess');
  if (!fs.existsSync(htaccessPath)) {
    fs.writeFileSync(
      htaccessPath,
      "Options +FollowSymLinks\n<IfModule mod_rewrite.c>\n  RewriteEngine On\n  RewriteBase /\n  RewriteRule ^api/ - [L]\n  RewriteRule ^uploads/ - [L]\n  RewriteRule ^index\\.html$ - [L]\n  RewriteCond %{REQUEST_FILENAME} !-f\n  RewriteCond %{REQUEST_FILENAME} !-d\n  RewriteRule . /index.html [L]\n</IfModule>\n",
      'utf-8'
    );
  }

  const files = fs.readdirSync(localRoot).filter((f) => f !== 'cgi-bin' && f !== '.htaccess');
  if (files.length === 0) {
    const indexPath = path.join(localRoot, 'index.html');
    fs.writeFileSync(
      indexPath,
      `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${cleanedDomain} — 1sLabs Cloud Hosting</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #09090b; color: #f4f4f5; min-height: 100vh; display: grid; place-items: center; margin: 0; padding: 24px; }
    .card { max-width: 540px; width: 100%; background: #18181b; border: 1px solid #27272a; border-radius: 20px; padding: 32px; text-align: center; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; background: rgba(16, 185, 129, 0.14); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); margin-bottom: 16px; }
    h1 { font-size: 24px; margin: 0 0 10px; }
    p { font-size: 14px; color: #a1a1aa; line-height: 1.6; margin: 0; }
    code { color: #e4e4e7; background: #09090b; padding: 2px 6px; border-radius: 6px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Active on 1sLabs Cloud</div>
    <h1>${cleanedDomain}</h1>
    <p>Domain Anda telah aktif dan siap digunakan. Kelola file, aplikasi Node.js/Laravel, dan database langsung melalui <code>1slabs.my.id/portal</code>.</p>
  </div>
</body>
</html>`,
      'utf-8'
    );
  }
}

/**
 * Provision domain or subdomain in cPanel UAPI safely (non-fatal notice on failure).
 */
async function provisionDomainInCpanel(cleanedDomain, meta) {
  try {
    let res;
    if (meta.isSub1sLabs) {
      res = await subdomainService.addSubdomain(meta.subPrefix, '1slabs.my.id', meta.relativeDocroot);
    } else {
      res = await domainService.addAddonDomain(cleanedDomain, null, meta.relativeDocroot);
    }
    return {
      ok: true,
      simulated: Boolean(res?.isSimulated),
      alreadyExists: Boolean(res?.alreadyExists),
      message: res?.message || 'Berhasil didaftarkan ke server cPanel.'
    };
  } catch (err) {
    return {
      ok: false,
      error: err.message || 'Gagal mendaftarkan domain ke cPanel UAPI.'
    };
  }
}

/**
 * List all managed domains across `domains` and `hosting_services`, enriched with SSL status.
 */
async function listAdminDomains() {
  const [domainRows, serviceRows] = await Promise.all([
    query(`
      SELECT d.id as domain_id, d.user_id, d.service_id, d.domain, d.domain_type, d.root_domain,
             d.subdomain_prefix, d.document_root, d.status as domain_status, d.is_free_plan,
             d.ssl_status as db_ssl_status, d.dns_status, d.registered_at, d.expires_at,
             d.notes as domain_notes, d.created_at,
             s.service_code, s.status as service_status, s.server_ip, s.cpanel_username,
             s.activated_at, s.expires_at as service_expires_at, s.plan_id,
             p.name as plan_name, p.slug as plan_slug,
             u.name as customer_name, u.email as customer_email
      FROM domains d
      LEFT JOIN hosting_services s ON d.service_id = s.id
      LEFT JOIN hosting_plans p ON s.plan_id = p.id
      LEFT JOIN users u ON d.user_id = u.id
      ORDER BY d.created_at DESC
    `),
    query(`
      SELECT s.id as service_id, s.service_code, s.user_id, s.plan_id, s.domain,
             s.status as service_status, s.server_ip, s.cpanel_username, s.activated_at,
             s.expires_at, s.created_at,
             p.name as plan_name, p.slug as plan_slug,
             u.name as customer_name, u.email as customer_email
      FROM hosting_services s
      LEFT JOIN hosting_plans p ON s.plan_id = p.id
      JOIN users u ON s.user_id = u.id
      WHERE s.domain IS NOT NULL AND s.domain != ''
      ORDER BY s.created_at DESC
    `)
  ]);

  let sslHosts = [];
  let sslProblems = [];
  try {
    sslHosts = await sslService.getInstalledHosts();
    sslProblems = await sslService.getAutoSslProblems();
  } catch (e) {
    console.warn('[admin.domains] SSL UAPI notice:', e.message);
  }

  const sslMap = {};
  if (Array.isArray(sslHosts)) {
    sslHosts.forEach((host) => {
      const cert = host.certificate || {};
      const isSelfSigned = String(cert.is_self_signed) === '1';
      const notAfter = cert.not_after ? new Date(parseInt(cert.not_after, 10) * 1000) : null;
      const isExpired = Boolean(notAfter && notAfter < new Date());
      const issuer = cert.issuer ? cert.issuer.organizationName || cert.issuer.commonName : 'Unknown';

      const domainsList = host.domains || [host.servername];
      domainsList.forEach((d) => {
        if (d) {
          sslMap[d.toLowerCase()] = {
            installed: true,
            isSelfSigned,
            isExpired,
            expiresAt: notAfter ? notAfter.toISOString() : null,
            issuer,
            subject: cert.subject ? cert.subject.commonName : host.servername
          };
        }
      });
    });
  }

  const problemMap = {};
  if (Array.isArray(sslProblems)) {
    sslProblems.forEach((p) => {
      if (p && p.domain) {
        problemMap[p.domain.toLowerCase()] = p.problem || 'AutoSSL DCV problem';
      }
    });
  }

  // Index hosting_services by lowercase domain for fallback matching when domains.service_id is null
  const serviceByDomain = new Map();
  serviceRows.forEach((s) => {
    const key = String(s.domain || '').trim().toLowerCase();
    if (key && !serviceByDomain.has(key)) {
      serviceByDomain.set(key, s);
    }
  });

  const mergedByDomain = new Map();

  const buildSslInfo = (cleanDom) => {
    const ssl = sslMap[cleanDom];
    const problem = problemMap[cleanDom];
    let sslStatus = 'not_installed';
    if (ssl) {
      if (ssl.isExpired) sslStatus = 'expired';
      else if (ssl.isSelfSigned) sslStatus = 'self_signed';
      else sslStatus = 'active';
    } else if (problem) {
      sslStatus = 'failed';
    }
    return {
      ssl_status: sslStatus,
      ssl_issuer: ssl?.issuer || null,
      ssl_expiration: ssl?.expiresAt || null,
      ssl_details: ssl || null,
      autossl_problem: problem || null
    };
  };

  domainRows.forEach((d) => {
    const cleanDom = String(d.domain || '').trim().toLowerCase();
    if (!cleanDom) return;
    const fallbackSvc = !d.service_id ? serviceByDomain.get(cleanDom) : null;
    const effectiveServiceId = d.service_id || fallbackSvc?.service_id || null;
    const effectiveServiceCode = d.service_code || fallbackSvc?.service_code || null;
    const effectivePlanName = d.plan_name || fallbackSvc?.plan_name || (effectiveServiceId ? 'Cloud Hosting' : 'Domain Only');
    const effectivePlanSlug = d.plan_slug || fallbackSvc?.plan_slug || null;
    const effectiveServiceStatus = d.service_status || fallbackSvc?.service_status || null;

    mergedByDomain.set(cleanDom, {
      id: d.domain_id,
      domain_id: d.domain_id,
      service_id: effectiveServiceId,
      service_code: effectiveServiceCode,
      user_id: d.user_id,
      domain: d.domain,
      domain_type: d.domain_type,
      domain_status: d.domain_status,
      service_status: effectiveServiceStatus || d.domain_status,
      plan_id: d.plan_id || fallbackSvc?.plan_id || null,
      plan_name: effectivePlanName,
      plan_slug: effectivePlanSlug,
      cpanel_username: d.cpanel_username || fallbackSvc?.cpanel_username || DEFAULT_CPANEL_USER,
      document_root: d.document_root,
      customer_name: d.customer_name || fallbackSvc?.customer_name || 'Pelanggan',
      customer_email: d.customer_email || fallbackSvc?.customer_email || '',
      server_ip: d.server_ip || fallbackSvc?.server_ip || SERVER_IP,
      expires_at: d.expires_at || d.service_expires_at || fallbackSvc?.expires_at || null,
      created_at: d.created_at,
      ...buildSslInfo(cleanDom)
    });
  });

  serviceRows.forEach((s) => {
    const cleanDom = String(s.domain || '').trim().toLowerCase();
    if (!cleanDom || mergedByDomain.has(cleanDom)) return;
    const isSub = cleanDom.endsWith('.1slabs.my.id');
    mergedByDomain.set(cleanDom, {
      id: null,
      domain_id: null,
      service_id: s.service_id,
      service_code: s.service_code,
      user_id: s.user_id,
      domain: s.domain,
      domain_type: isSub ? 'free_subdomain' : 'custom_domain',
      domain_status: s.service_status,
      service_status: s.service_status,
      plan_id: s.plan_id || null,
      plan_name: s.plan_name || 'Cloud Hosting',
      plan_slug: s.plan_slug || null,
      cpanel_username: s.cpanel_username || DEFAULT_CPANEL_USER,
      document_root: `/home/u1zh8984/public_html/${cleanDom}`,
      customer_name: s.customer_name || 'Pelanggan',
      customer_email: s.customer_email || '',
      server_ip: s.server_ip || SERVER_IP,
      expires_at: s.expires_at,
      created_at: s.created_at,
      ...buildSslInfo(cleanDom)
    });
  });

  return Array.from(mergedByDomain.values());
}

/**
 * Fetch selectable customers, hosting plans, and existing services for the admin provisioning modal.
 */
async function getProvisionOptions() {
  const [users, plans, services] = await Promise.all([
    query(`
      SELECT u.id, u.name, u.email, u.phone, u.role, u.status, u.email_verified,
             COUNT(DISTINCT s.id) as services_count,
             COUNT(DISTINCT d.id) as domains_count
      FROM users u
      LEFT JOIN hosting_services s ON s.user_id = u.id
      LEFT JOIN domains d ON d.user_id = u.id
      WHERE u.role IN ('customer', 'pengguna')
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `),
    query(`
      SELECT id, slug, name, target, price, period, billing_cycle_months, plan_type,
             storage_gb, databases_count, bandwidth, is_active, display_order
      FROM hosting_plans
      ORDER BY display_order ASC, id ASC
    `),
    query(`
      SELECT s.id, s.service_code, s.user_id, s.plan_id, s.domain, s.status, s.expires_at,
             p.name as plan_name, p.slug as plan_slug
      FROM hosting_services s
      LEFT JOIN hosting_plans p ON s.plan_id = p.id
      ORDER BY s.created_at DESC
    `)
  ]);

  const normalizedUsers = users.map((u) => ({
    ...u,
    services_count: Number(u.services_count || 0),
    domains_count: Number(u.domains_count || 0)
  }));

  return {
    users: normalizedUsers,
    plans,
    services
  };
}

/**
 * Validate domain syntax and availability across DB tables and live cPanel.
 */
async function checkDomainAvailability(rawDomain) {
  const cleaned = cleanDomain(rawDomain);
  if (!isValidDomain(cleaned)) {
    const err = new Error('Format domain tidak valid. Contoh: tokoanda.com atau proyek.1slabs.my.id');
    err.statusCode = 400;
    throw err;
  }

  const meta = parseDomainMetadata(cleaned);

  if (meta.isSub1sLabs && !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(meta.subPrefix)) {
    return {
      available: false,
      domain: cleaned,
      domain_type: meta.domainType,
      message: 'Prefix subdomain .1slabs.my.id minimal 3 karakter (huruf kecil, angka, dan tanda hubung).'
    };
  }

  const [existingDom] = await query(
    `SELECT d.id, d.user_id, u.email as owner_email
     FROM domains d
     LEFT JOIN users u ON d.user_id = u.id
     WHERE d.domain = ? LIMIT 1`,
    [cleaned]
  );
  if (existingDom) {
    return {
      available: false,
      domain: cleaned,
      domain_type: meta.domainType,
      conflict: { source: 'domains', owner_email: existingDom.owner_email },
      message: `Domain ${cleaned} sudah terdaftar atas akun ${existingDom.owner_email || `User #${existingDom.user_id}`}.`
    };
  }

  const [existingSvc] = await query(
    `SELECT s.id, s.service_code, u.email as owner_email
     FROM hosting_services s
     LEFT JOIN users u ON s.user_id = u.id
     WHERE s.domain = ? AND s.status IN ('active', 'pending_provisioning', 'awaiting_domain')
     LIMIT 1`,
    [cleaned]
  );
  if (existingSvc) {
    return {
      available: false,
      domain: cleaned,
      domain_type: meta.domainType,
      conflict: { source: 'hosting_services', service_code: existingSvc.service_code, owner_email: existingSvc.owner_email },
      message: `Domain ${cleaned} sudah dipakai layanan ${existingSvc.service_code} (${existingSvc.owner_email || '-'}).`
    };
  }

  if (meta.isSub1sLabs) {
    const cpCheck = await subdomainService.checkAvailability(meta.subPrefix, '1slabs.my.id');
    if (!cpCheck.available) {
      return {
        available: false,
        domain: cleaned,
        domain_type: meta.domainType,
        conflict: { source: 'cpanel' },
        message: cpCheck.reason || `Subdomain ${cleaned} sudah terpakai di cPanel.`
      };
    }
  } else {
    try {
      const addons = await domainService.listAddonDomains();
      if (Array.isArray(addons)) {
        const match = addons.find(
          (a) =>
            (a.domain && a.domain.toLowerCase() === cleaned) ||
            (a.fullsubdomain && a.fullsubdomain.toLowerCase() === cleaned)
        );
        if (match) {
          return {
            available: false,
            domain: cleaned,
            domain_type: meta.domainType,
            conflict: { source: 'cpanel' },
            message: `Domain ${cleaned} sudah terkonfigurasi sebagai Addon Domain di server cPanel.`
          };
        }
      }
    } catch (_) {
      // Ignore cPanel query failures in local dev
    }
  }

  return {
    available: true,
    domain: cleaned,
    domain_type: meta.domainType,
    message: `Domain ${cleaned} tersedia dan siap di-setup.`
  };
}

/**
 * Provision a domain (and optional new/existing hosting package) directly for a user without manual checkout.
 */
async function provisionDomainForUser(payload, adminUser, reqMeta = {}) {
  const {
    user_id,
    domain,
    setup_mode = 'hosting_and_domain',
    plan_id,
    existing_service_id,
    duration_value,
    duration_unit,
    expires_at,
    status = 'active',
    price_override = 0,
    cpanel_username,
    document_root,
    admin_notes,
    provision_cpanel = true,
    scaffold_files = true,
    send_email = true
  } = payload || {};

  const targetUserId = parseInt(user_id, 10);
  if (!Number.isFinite(targetUserId) || targetUserId <= 0) {
    const err = new Error('Pelanggan / user tujuan wajib dipilih.');
    err.statusCode = 400;
    throw err;
  }

  const validModes = ['hosting_and_domain', 'attach_existing_service', 'domain_only'];
  if (!validModes.includes(setup_mode)) {
    const err = new Error('Mode setup tidak valid.');
    err.statusCode = 400;
    throw err;
  }

  const cleanedDomain = cleanDomain(domain);
  if (!isValidDomain(cleanedDomain)) {
    const err = new Error('Format nama domain tidak valid. Contoh: tokoanda.com atau proyek.1slabs.my.id');
    err.statusCode = 400;
    throw err;
  }

  const meta = parseDomainMetadata(cleanedDomain, document_root);
  if (meta.isSub1sLabs && !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(meta.subPrefix)) {
    const err = new Error('Subdomain .1slabs.my.id minimal 3 karakter (huruf kecil, angka, dan tanda hubung).');
    err.statusCode = 400;
    throw err;
  }

  const users = await query('SELECT id, name, email, role, status FROM users WHERE id = ?', [targetUserId]);
  if (users.length === 0) {
    const err = new Error('User tujuan tidak ditemukan.');
    err.statusCode = 404;
    throw err;
  }
  const targetUser = users[0];

  let selectedPlan = null;
  if (setup_mode === 'hosting_and_domain') {
    const parsedPlanId = parseInt(plan_id, 10);
    if (!Number.isFinite(parsedPlanId) || parsedPlanId <= 0) {
      const err = new Error('Paket hosting wajib dipilih untuk mode Paket Hosting + Domain.');
      err.statusCode = 400;
      throw err;
    }
    const plans = await query('SELECT * FROM hosting_plans WHERE id = ?', [parsedPlanId]);
    if (plans.length === 0) {
      const err = new Error('Paket hosting yang dipilih tidak ditemukan.');
      err.statusCode = 404;
      throw err;
    }
    selectedPlan = plans[0];
    if (selectedPlan.plan_type === 'domain' || selectedPlan.slug === 'subdomain-1slabs') {
      const err = new Error('Paket yang dipilih adalah tipe Domain Only. Pilih paket Cloud Hosting atau gunakan mode Domain Saja.');
      err.statusCode = 400;
      throw err;
    }
  }

  const serviceStatus = status === 'pending_provisioning' ? 'pending_provisioning' : 'active';
  const domainStatus = status === 'pending_provisioning' ? 'pending_dns' : 'active';
  const priceAmount = Math.max(0, Number(price_override) || 0);
  const cpanelUser = cpanel_username && String(cpanel_username).trim()
    ? String(cpanel_username).trim()
    : null;
  const noteText = admin_notes && String(admin_notes).trim()
    ? String(admin_notes).trim()
    : `Diberikan langsung oleh admin (${adminUser.name || adminUser.email})`;

  const expiryInfo = computeExpiration(selectedPlan, duration_value, duration_unit, expires_at);

  const txResult = await withTransaction(async (conn) => {
    const [existingDomain] = await conn.query(
      'SELECT id, user_id FROM domains WHERE domain = ? FOR UPDATE',
      [cleanedDomain]
    );
    if (existingDomain.length > 0) {
      const err = new Error(`Domain ${cleanedDomain} sudah terdaftar di sistem.`);
      err.statusCode = 409;
      throw err;
    }

    const [existingServiceDom] = await conn.query(
      `SELECT id, service_code FROM hosting_services
       WHERE domain = ? AND status IN ('active', 'pending_provisioning', 'awaiting_domain')
       FOR UPDATE`,
      [cleanedDomain]
    );
    if (existingServiceDom.length > 0) {
      const err = new Error(`Domain ${cleanedDomain} sudah terpasang pada layanan ${existingServiceDom[0].service_code}.`);
      err.statusCode = 409;
      throw err;
    }

    let createdServiceId = null;
    let createdServiceCode = null;
    let createdOrderNumber = null;
    let createdInvoiceNumber = null;
    let planDisplayName = selectedPlan?.name || null;
    let finalExpiresSql = expiryInfo.expiresAtSql;
    let finalDomainType = meta.domainType;

    if (setup_mode === 'hosting_and_domain') {
      createdOrderNumber = generateOrderNumber();
      createdServiceCode = generateServiceCode();
      createdInvoiceNumber = generateInvoiceNumber();

      const storageGb = Number(selectedPlan.storage_gb);
      const diskLimitMb = storageGb === -1 ? 102400 : (storageGb > 0 ? storageGb * 1024 : 30720);

      const [orderInsert] = await conn.query(
        `INSERT INTO orders
         (order_number, user_id, plan_id, domain, domain_type, plan_name_snapshot, price_snapshot, period_snapshot, type, status, customer_notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', 'paid', ?)`,
        [
          createdOrderNumber,
          targetUserId,
          selectedPlan.id,
          cleanedDomain,
          meta.isSub1sLabs ? 'new' : 'existing',
          selectedPlan.name,
          priceAmount,
          expiryInfo.periodLabel,
          noteText
        ]
      );
      const orderId = orderInsert.insertId;

      const [serviceInsert] = await conn.query(
        `INSERT INTO hosting_services
         (service_code, user_id, plan_id, order_id, domain, domain_type, status, server_ip, nameservers, cpanel_username, disk_limit_mb, activated_at, expires_at, admin_notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?)`,
        [
          createdServiceCode,
          targetUserId,
          selectedPlan.id,
          orderId,
          cleanedDomain,
          meta.isSub1sLabs ? 'new' : 'existing',
          serviceStatus,
          SERVER_IP,
          NAMESERVERS,
          cpanelUser,
          diskLimitMb,
          finalExpiresSql,
          noteText
        ]
      );
      createdServiceId = serviceInsert.insertId;

      await conn.query(
        'UPDATE orders SET related_service_id = ? WHERE id = ?',
        [createdServiceId, orderId]
      );

      await conn.query(
        `INSERT INTO invoices
         (invoice_number, order_id, user_id, service_id, amount, subtotal, discount_amount, tax_amount, status, invoice_type, plan_name, domain, period, billing_start_date, billing_end_date, paid_at, notes)
         VALUES (?, ?, ?, ?, ?, ?, 0.00, 0.00, 'paid', 'hosting_order', ?, ?, ?, NOW(), ?, NOW(), ?)`,
        [
          createdInvoiceNumber,
          orderId,
          targetUserId,
          createdServiceId,
          priceAmount,
          priceAmount,
          selectedPlan.name,
          cleanedDomain,
          expiryInfo.periodLabel,
          finalExpiresSql,
          noteText
        ]
      );

      await conn.query(
        `INSERT INTO service_events (service_id, event_type, title, description, actor_type, actor_id)
         VALUES (?, 'service_created', 'Layanan & Domain Diaktifkan Admin', ?, 'admin', ?)`,
        [
          createdServiceId,
          `Paket ${selectedPlan.name} dengan domain ${cleanedDomain} di-setup langsung oleh admin (${adminUser.name || adminUser.email}) tanpa transaksi manual.`,
          adminUser.id
        ]
      );
    } else if (setup_mode === 'attach_existing_service') {
      const targetServiceId = parseInt(existing_service_id, 10);
      if (!Number.isFinite(targetServiceId) || targetServiceId <= 0) {
        const err = new Error('Layanan hosting tujuan wajib dipilih.');
        err.statusCode = 400;
        throw err;
      }

      const [existingSvcs] = await conn.query(
        `SELECT s.*, p.name as plan_name
         FROM hosting_services s
         LEFT JOIN hosting_plans p ON s.plan_id = p.id
         WHERE s.id = ? AND s.user_id = ? FOR UPDATE`,
        [targetServiceId, targetUserId]
      );
      if (existingSvcs.length === 0) {
        const err = new Error('Layanan hosting milik user tersebut tidak ditemukan.');
        err.statusCode = 404;
        throw err;
      }

      const targetSvc = existingSvcs[0];
      createdServiceId = targetSvc.id;
      createdServiceCode = targetSvc.service_code;
      planDisplayName = targetSvc.plan_name || 'Cloud Hosting';

      if (!duration_value && !expires_at && targetSvc.expires_at) {
        finalExpiresSql = String(targetSvc.expires_at).slice(0, 19).replace('T', ' ');
      }

      if (!targetSvc.domain || targetSvc.status === 'awaiting_domain') {
        await conn.query(
          `UPDATE hosting_services
           SET domain = ?, domain_type = ?, status = ?, activated_at = COALESCE(activated_at, NOW()), updated_at = NOW()
           WHERE id = ?`,
          [cleanedDomain, meta.isSub1sLabs ? 'new' : 'existing', serviceStatus, targetSvc.id]
        );
      } else if (!meta.isSub1sLabs) {
        finalDomainType = 'addon_domain';
      }

      await conn.query(
        `INSERT INTO service_events (service_id, event_type, title, description, actor_type, actor_id)
         VALUES (?, 'domain_configured', 'Domain Ditambahkan oleh Admin', ?, 'admin', ?)`,
        [
          targetSvc.id,
          `Admin menambahkan domain ${cleanedDomain} ke layanan ${targetSvc.service_code}.`,
          adminUser.id
        ]
      );
    } else {
      planDisplayName = 'Domain Only';
    }

    const isFreePlan = selectedPlan?.slug === 'free-hosting' ? 1 : 0;
    const dnsStatus = meta.isSub1sLabs ? 'connected' : (domainStatus === 'active' ? 'connected' : 'pending');

    const [domainInsert] = await conn.query(
      `INSERT INTO domains
       (user_id, service_id, domain, domain_type, root_domain, subdomain_prefix, document_root, status, is_free_plan, ssl_status, dns_status, registered_at, expires_at, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, NOW(), ?, ?)`,
      [
        targetUserId,
        createdServiceId,
        cleanedDomain,
        finalDomainType,
        meta.rootDomain,
        meta.subPrefix,
        meta.dbDocroot,
        domainStatus,
        isFreePlan,
        dnsStatus,
        finalExpiresSql,
        noteText
      ]
    );

    return {
      domainId: domainInsert.insertId,
      domain: cleanedDomain,
      domainType: finalDomainType,
      documentRoot: meta.dbDocroot,
      serviceId: createdServiceId,
      serviceCode: createdServiceCode,
      orderNumber: createdOrderNumber,
      invoiceNumber: createdInvoiceNumber,
      planName: planDisplayName,
      expiresAt: finalExpiresSql
    };
  });

  const warnings = [];
  let cpanelResult = { ok: false, skipped: true };

  if (provision_cpanel) {
    cpanelResult = await provisionDomainInCpanel(cleanedDomain, meta);
    if (!cpanelResult.ok) {
      warnings.push(`cPanel provisioning notice: ${cpanelResult.error}`);
    }
  }

  if (scaffold_files) {
    try {
      scaffoldDomainDirectory(meta.relativeDocroot, cleanedDomain, txResult.serviceCode);
    } catch (fsErr) {
      warnings.push(`Directory scaffold notice: ${fsErr.message}`);
    }
  }

  await logActivity({
    actorId: adminUser.id,
    actorName: adminUser.name,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: 'admin_domain_provisioned',
    target: cleanedDomain,
    details: {
      targetUserId,
      targetUserEmail: targetUser.email,
      setup_mode,
      planName: txResult.planName,
      serviceCode: txResult.serviceCode,
      domainId: txResult.domainId,
      cpanelResult
    },
    ip: reqMeta.ip || '127.0.0.1',
    userAgent: reqMeta.userAgent,
    result: 'success'
  });

  if (send_email && targetUser.email) {
    try {
      if (txResult.serviceCode) {
        await sendHostingActivatedEmail({
          to: targetUser.email,
          name: targetUser.name,
          serviceCode: txResult.serviceCode,
          domain: cleanedDomain,
          planName: txResult.planName || 'Cloud Hosting',
          serverIp: SERVER_IP,
          nameservers: NAMESERVERS,
          expiresAt: txResult.expiresAt
        });
      } else {
        await sendMail({
          to: targetUser.email,
          subject: `[1sLabs] Domain ${cleanedDomain} Telah Diaktifkan di Akun Anda`,
          templateName: 'admin_domain_granted',
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 16px;">
              <h2 style="margin: 0 0 12px; color: #09090b;">Domain Anda Sudah Aktif di Portal 1sLabs</h2>
              <p style="color: #52525b; font-size: 14px; line-height: 1.6;">Halo <strong>${targetUser.name}</strong>,</p>
              <p style="color: #52525b; font-size: 14px; line-height: 1.6;">Tim administrator 1sLabs telah melakukan setup dan mengaktifkan domain berikut langsung ke dashboard akun Anda:</p>
              <div style="background: #f4f4f5; padding: 16px; border-radius: 12px; margin: 16px 0; font-size: 13px; color: #18181b;">
                <p style="margin: 4px 0;"><strong>Domain:</strong> https://${cleanedDomain}</p>
                <p style="margin: 4px 0;"><strong>Server IP:</strong> ${SERVER_IP}</p>
                <p style="margin: 4px 0;"><strong>Masa Aktif Hingga:</strong> ${txResult.expiresAt}</p>
              </div>
              <a href="https://1slabs.my.id/portal?tab=domains" style="display: inline-block; background: #09090b; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 10px; font-size: 13px; font-weight: 600;">Buka Dashboard Portal</a>
            </div>
          `,
          metadata: { domain: cleanedDomain, userId: targetUserId }
        });
      }
    } catch (mailErr) {
      warnings.push(`Email notifikasi gagal terkirim: ${mailErr.message}`);
    }
  }

  return {
    ...txResult,
    customerName: targetUser.name,
    customerEmail: targetUser.email,
    cpanel: cpanelResult,
    warnings
  };
}

module.exports = {
  listAdminDomains,
  getProvisionOptions,
  checkDomainAvailability,
  provisionDomainForUser
};
