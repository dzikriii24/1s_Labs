const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

const UAPI_PATH = '/usr/bin/uapi';
const HAS_UAPI = fs.existsSync(UAPI_PATH);

const CLOUDLINUX_SELECTOR_PATH = fs.existsSync('/usr/sbin/cloudlinux-selector')
  ? '/usr/sbin/cloudlinux-selector'
  : 'cloudlinux-selector';

const RLIMIT_NPROC_MAX = 100;

/**
 * Scan /proc directly using pure Node.js fs calls (ZERO fork / child_process).
 * Counts all processes and threads (NLWP) owned by the current UID so we can
 * detect and mitigate RLIMIT_NPROC thread exhaustion even when fork() would fail with EAGAIN.
 */
function scanProcZeroFork() {
  if (!fs.existsSync('/proc') || typeof process.getuid !== 'function') {
    return { totalProcs: 0, totalThreads: 0, processes: [] };
  }

  const targetUid = process.getuid();
  const myPid = process.pid;
  const myPpid = process.ppid;
  const processes = [];
  let totalProcs = 0;
  let totalThreads = 0;

  let entries = [];
  try {
    entries = fs.readdirSync('/proc');
  } catch (_) {
    return { totalProcs: 0, totalThreads: 0, processes: [] };
  }

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (!/^\d+$/.test(entry)) continue;
    const pid = parseInt(entry, 10);
    if (!pid) continue;

    try {
      const statusText = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
      const uidMatch = statusText.match(/^Uid:\s+(\d+)/m);
      if (!uidMatch || parseInt(uidMatch[1], 10) !== targetUid) continue;

      const ppidMatch = statusText.match(/^PPid:\s+(\d+)/m);
      const threadsMatch = statusText.match(/^Threads:\s+(\d+)/m);
      const stateMatch = statusText.match(/^State:\s+([A-Z])/m);
      const rssMatch = statusText.match(/^VmRSS:\s+(\d+)/m);
      const vszMatch = statusText.match(/^VmSize:\s+(\d+)/m);

      const ppid = ppidMatch ? parseInt(ppidMatch[1], 10) : 0;
      const threads = threadsMatch ? parseInt(threadsMatch[1], 10) : 1;
      const state = stateMatch ? stateMatch[1] : 'S';
      const rssKb = rssMatch ? parseInt(rssMatch[1], 10) : 0;
      const vszKb = vszMatch ? parseInt(vszMatch[1], 10) : 0;

      let cmdline = '';
      try {
        cmdline = fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').split('\x00').join(' ').trim();
      } catch (_) {}

      if (!cmdline) {
        const nameMatch = statusText.match(/^Name:\s+(.+)$/m);
        cmdline = nameMatch ? nameMatch[1].trim() : 'process';
      }

      let ctimeMs = Date.now();
      try {
        const st = fs.statSync(`/proc/${pid}`);
        ctimeMs = st.ctimeMs || st.mtimeMs || Date.now();
      } catch (_) {}

      const ageSec = Math.max(0, Math.round((Date.now() - ctimeMs) / 1000));
      const isCurrentProcess = pid === myPid || pid === myPpid || ppid === myPid;
      const isLsnode = cmdline.includes('lsnode:');
      let appName = null;
      if (isLsnode) {
        const m = cmdline.match(/lsnode:\/home\/u1zh8984\/(.+?)\/?$/);
        if (m) appName = m[1].replace(/\/+$/, '');
      }

      totalProcs++;
      totalThreads += threads;

      processes.push({
        pid,
        ppid,
        threads,
        state,
        rssKb,
        vszKb,
        ageSec,
        cmdline,
        isCurrentProcess,
        isLsnode,
        appName
      });
    } catch (_) {
      // Process exited during scan
    }
  }

  return { totalProcs, totalThreads, processes };
}

/**
 * Ensure sufficient thread headroom under RLIMIT_NPROC (100) before spawning
 * heavy multi-fork binaries like /usr/bin/uapi or cloudlinux-selector.
 * Uses zero-fork /proc inspection and in-process process.kill(pid, 'SIGTERM').
 */
async function ensureForkHeadroomZeroFork(minFreeThreads = 18, aggressive = false) {
  const scan = scanProcZeroFork();
  if (scan.totalThreads === 0) return scan;

  const threshold = RLIMIT_NPROC_MAX - minFreeThreads;
  if (!aggressive && scan.totalThreads < threshold) {
    return scan;
  }

  const killedPids = [];
  const killSafe = (pid, label) => {
    if (!pid || pid <= 1 || pid === process.pid || pid === process.ppid) return false;
    try {
      process.kill(pid, 'SIGTERM');
      killedPids.push({ pid, label });
      return true;
    } catch (_) {
      return false;
    }
  };

  // 1. Prune zombie / dangling / hung stdin or stuck cron processes (> 90s old)
  for (const p of scan.processes) {
    if (p.isCurrentProcess) continue;
    const cmd = p.cmdline;
    const isDanglingStdin =
      cmd.includes("tr -d '\\r'") ||
      cmd === 'bash -s' ||
      cmd.endsWith('/node -') ||
      cmd === 'node -';
    const isStuckCron =
      (cmd.includes('run_content_automation_cron.js') || cmd.includes('run_resource_optimizer.js')) &&
      p.ageSec > 90;
    const isSleepOrTail = (cmd.startsWith('sleep ') || cmd.startsWith('tail ')) && p.ageSec > 60;

    if (isDanglingStdin || isStuckCron || isSleepOrTail) {
      killSafe(p.pid, `hung-bg:${cmd.slice(0, 40)}`);
    }
  }

  // 2. Prune duplicate lsnode workers for the same app (keep current process or newest worker)
  const appGroups = {};
  for (const p of scan.processes) {
    if (p.isLsnode && p.appName) {
      if (!appGroups[p.appName]) appGroups[p.appName] = [];
      appGroups[p.appName].push(p);
    }
  }

  for (const [app, workers] of Object.entries(appGroups)) {
    if (workers.length > 1) {
      // Sort so that isCurrentProcess is kept first, otherwise newest (smallest ageSec) is kept
      const sorted = [...workers].sort((a, b) => {
        if (a.isCurrentProcess !== b.isCurrentProcess) return a.isCurrentProcess ? -1 : 1;
        return a.ageSec - b.ageSec;
      });
      for (let i = 1; i < sorted.length; i++) {
        if (!sorted[i].isCurrentProcess) {
          killSafe(sorted[i].pid, `dup-lsnode:${app}`);
        }
      }
    }
  }

  // 3. If aggressive recovery (e.g. after EAGAIN fork error) or threads still >= 85,
  // recycle the oldest non-core lsnode worker (LiteSpeed respawns it automatically on next web request)
  let currentScan = killedPids.length > 0 ? scanProcZeroFork() : scan;
  if (aggressive || currentScan.totalThreads >= 85) {
    const secondaryWorkers = currentScan.processes
      .filter(
        (p) =>
          p.isLsnode &&
          !p.isCurrentProcess &&
          p.appName !== 'oneslabs-backend' &&
          !killedPids.some((k) => k.pid === p.pid)
      )
      .sort((a, b) => b.ageSec - a.ageSec); // Oldest idle worker first

    let projectedThreads = currentScan.totalThreads;
    for (const sw of secondaryWorkers) {
      if (projectedThreads < threshold) break;
      if (killSafe(sw.pid, `recycle-idle-lsnode:${sw.appName}`)) {
        projectedThreads -= sw.threads;
      }
    }
  }

  if (killedPids.length > 0) {
    console.log(
      `[cPanel NPROC Guard] Freed ${killedPids.length} process(es) (Threads before: ${scan.totalThreads}/${RLIMIT_NPROC_MAX}):`,
      killedPids.map((k) => `${k.pid}(${k.label})`).join(', ')
    );
    await new Promise((r) => setTimeout(r, 650));
    return scanProcZeroFork();
  }

  return scan;
}

/**
 * Execute a cPanel UAPI command securely via execFile (no shell interpolation),
 * with automatic zero-fork NPROC thread headroom protection and EAGAIN retry.
 * @param {string} module cPanel module name (e.g., 'Mysql', 'Ftp', 'Quota', 'SubDomain', 'AddonDomain')
 * @param {string} func cPanel function name (e.g., 'list_databases', 'add_ftp', 'addsubdomain')
 * @param {Object} args Key-value argument map
 * @param {number} [attempt=1]
 * @returns {Promise<any>}
 */
async function execUapi(module, func, args = {}, attempt = 1) {
  if (!HAS_UAPI) {
    console.warn(`[cPanel Service] UAPI not found at ${UAPI_PATH} (running in simulated/dev mode)`);
    return {
      isSimulated: true,
      status: 1,
      data: null,
      message: 'cPanel UAPI is running in simulated environment (local dev)'
    };
  }

  await ensureForkHeadroomZeroFork(18, attempt > 1);

  const commandArgs = ['--output=json', module, func];
  for (const [key, value] of Object.entries(args)) {
    if (value !== undefined && value !== null) {
      commandArgs.push(`${key}=${value}`);
    }
  }

  return new Promise((resolve, reject) => {
    execFile(UAPI_PATH, commandArgs, { timeout: 35000 }, async (error, stdout, stderr) => {
      const combinedErr = `${error?.message || ''} ${stderr || ''}`;
      const isForkExhausted =
        combinedErr.includes('Resource temporarily unavailable') ||
        combinedErr.includes('EAGAIN') ||
        combinedErr.includes('fork: retry') ||
        combinedErr.includes('Cannot allocate memory');

      if (isForkExhausted && !stdout && attempt < 3) {
        console.warn(
          `[cPanel UAPI Retry] ${module}::${func} hit fork/NPROC limit on attempt ${attempt}, freeing threads and retrying...`
        );
        try {
          await ensureForkHeadroomZeroFork(25, true);
          const retryRes = await execUapi(module, func, args, attempt + 1);
          return resolve(retryRes);
        } catch (retryErr) {
          return reject(retryErr);
        }
      }

      // Note: cPanel often prints warning about adminbin on stderr even on success, so we rely on stdout JSON
      if (error && !stdout) {
        console.error(`[cPanel UAPI Error] ${module}::${func}:`, error.message);
        return reject(new Error(error.message || `Eksekusi UAPI ${module}::${func} gagal.`));
      }

      try {
        const parsed = JSON.parse(stdout);
        const result = parsed.result || {};

        if (result.status === 0 || (result.errors && result.errors.length > 0)) {
          const errMessage = (result.errors && result.errors.join('; ')) || 'Operasi cPanel UAPI gagal.';
          return reject(new Error(errMessage));
        }

        return resolve(result.data !== undefined ? result.data : result);
      } catch (parseError) {
        if (isForkExhausted && attempt < 3) {
          try {
            await ensureForkHeadroomZeroFork(25, true);
            const retryRes = await execUapi(module, func, args, attempt + 1);
            return resolve(retryRes);
          } catch (retryErr) {
            return reject(retryErr);
          }
        }
        console.error('[cPanel UAPI Parse Error] Raw stdout:', stdout);
        return reject(new Error('Gagal memproses respon data dari cPanel UAPI.'));
      }
    });
  });
}

/**
 * Execute CloudLinux Selector CLI command securely via execFile with NPROC guard.
 * @param {Array<string>} args
 * @param {number} [attempt=1]
 * @returns {Promise<any>}
 */
async function execSelector(args = [], attempt = 1) {
  await ensureForkHeadroomZeroFork(18, attempt > 1);

  return new Promise((resolve, reject) => {
    execFile(CLOUDLINUX_SELECTOR_PATH, args, { timeout: 45000 }, async (error, stdout, stderr) => {
      const combinedErr = `${error?.message || ''} ${stderr || ''}`;
      const isForkExhausted =
        combinedErr.includes('Resource temporarily unavailable') ||
        combinedErr.includes('EAGAIN') ||
        combinedErr.includes('fork:') ||
        combinedErr.includes('Cannot allocate memory');

      if (isForkExhausted && !stdout && attempt < 3) {
        try {
          await ensureForkHeadroomZeroFork(25, true);
          const retryRes = await execSelector(args, attempt + 1);
          return resolve(retryRes);
        } catch (retryErr) {
          return reject(retryErr);
        }
      }

      if (error && !stdout) {
        console.error('[CloudLinux Selector Error]:', error.message);
        return reject(new Error(error.message || 'Eksekusi CloudLinux Selector gagal.'));
      }

      try {
        const parsed = JSON.parse(stdout);
        if (parsed.result && typeof parsed.result === 'string' && parsed.result.startsWith('ERROR')) {
          return reject(new Error(parsed.result));
        }
        return resolve(parsed);
      } catch (parseErr) {
        if (stdout && stdout.trim()) {
          return resolve({ raw: stdout.trim() });
        }
        return reject(new Error(stderr || 'Respon kosong dari CloudLinux Selector.'));
      }
    });
  });
}

// === FTP OPERATIONS ===
const ftpService = {
  async listAccounts() {
    return execUapi('Ftp', 'list_ftp');
  },

  async createAccount(username, password, homedir, quotaMb = 0) {
    if (!username || !password || !homedir) {
      throw new Error('Username, password, dan homedir wajib diisi.');
    }
    return execUapi('Ftp', 'add_ftp', {
      user: username,
      pass: password,
      homedir,
      quota: quotaMb
    });
  },

  async changePassword(username, newPassword) {
    if (!username || !newPassword) {
      throw new Error('Username dan password baru wajib diisi.');
    }
    return execUapi('Ftp', 'passwd', {
      user: username,
      pass: newPassword
    });
  },

  async deleteAccount(username, destroyHomedir = 0) {
    if (!username) {
      throw new Error('Username FTP wajib diisi.');
    }
    return execUapi('Ftp', 'delete_ftp', {
      user: username,
      destroy: destroyHomedir ? 1 : 0
    });
  }
};

// === MYSQL / MARIADB OPERATIONS ===
const mysqlService = {
  async listDatabases() {
    return execUapi('Mysql', 'list_databases');
  },

  async createDatabase(dbName) {
    if (!dbName || !/^[a-zA-Z0-9_]+$/.test(dbName)) {
      throw new Error('Nama database hanya boleh berisi huruf, angka, dan underscore.');
    }
    return execUapi('Mysql', 'create_database', { name: dbName });
  },

  async deleteDatabase(fullDbName) {
    if (!fullDbName) throw new Error('Nama database wajib diisi.');
    return execUapi('Mysql', 'delete_database', { name: fullDbName });
  },

  async createUser(username, password) {
    if (!username || !password) {
      throw new Error('Username dan password database wajib diisi.');
    }
    return execUapi('Mysql', 'create_user', { name: username, password });
  },

  async deleteUser(fullUserName) {
    if (!fullUserName) throw new Error('Username database wajib diisi.');
    return execUapi('Mysql', 'delete_user', { name: fullUserName });
  },

  async setPrivileges(fullDbName, fullUserName, privileges = 'ALL PRIVILEGES') {
    return execUapi('Mysql', 'set_privileges_on_database', {
      database: fullDbName,
      user: fullUserName,
      privileges
    });
  }
};

// === QUOTA & RESOURCES ===
const quotaService = {
  async getQuota() {
    return execUapi('Quota', 'get_quota_info');
  }
};

// === DOMAIN & VIRTUAL HOST OPERATIONS (cPanel AddonDomain) ===
const domainService = {
  async listAddonDomains() {
    return execUapi('AddonDomain', 'listaddondomains');
  },

  async addAddonDomain(domain, subDomain = null, dir = null) {
    if (!domain || typeof domain !== 'string') {
      throw new Error('Nama domain wajib diisi.');
    }
    const cleanDomain = domain.trim().toLowerCase();
    // Subdomain alias prefix (letters and numbers only, max 32 chars)
    const cleanSubdomain = (subDomain || cleanDomain.replace(/[^a-zA-Z0-9]/g, '')).slice(0, 32);
    // Document root matches cPanel public_html/{domain}
    const docroot = dir || `public_html/${cleanDomain}`;

    try {
      const res = await execUapi('AddonDomain', 'addaddondomain', {
        dir: docroot,
        newdomain: cleanDomain,
        subdomain: cleanSubdomain,
        ftp_is_optional: 1
      });
      console.log(`[cPanel Service] Successfully registered addon domain: ${cleanDomain} -> ${docroot}`);
      return res;
    } catch (err) {
      const msg = err.message || '';
      // If already registered / parked in cPanel, treat as idempotent success
      if (
        msg.includes('already exists') ||
        msg.includes('already parked') ||
        msg.includes('already configured') ||
        msg.includes('is already configured') ||
        msg.includes('Subdomain already exists')
      ) {
        console.log(`[cPanel Service] Domain ${cleanDomain} already active in cPanel: ${msg}`);
        return { alreadyExists: true, domain: cleanDomain, message: msg };
      }
      console.error(`[cPanel Service] Error adding addon domain ${cleanDomain}:`, msg);
      throw err;
    }
  },

  async deleteAddonDomain(domain, subDomain = null) {
    if (!domain) throw new Error('Nama domain wajib diisi.');
    const cleanDomain = domain.trim().toLowerCase();
    const cleanSubdomain = (subDomain || cleanDomain.replace(/[^a-zA-Z0-9]/g, '')).slice(0, 32);
    return execUapi('AddonDomain', 'deladdondomain', {
      domain: cleanDomain,
      subdomain: cleanSubdomain
    });
  }
};

// === SUBDOMAIN OPERATIONS (cPanel SubDomain UAPI) ===
const subdomainService = {
  async listSubdomains() {
    const res = await execUapi('SubDomain', 'listsubdomains');
    return Array.isArray(res) ? res : (res?.data || []);
  },

  async getReservedSubdomains() {
    const res = await execUapi('SubDomain', 'getreservedsubdomains');
    return Array.isArray(res) ? res : (res?.data || []);
  },

  async addSubdomain(subdomain, rootdomain = '1slabs.my.id', dir = null) {
    if (!subdomain || !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(subdomain)) {
      throw new Error('Nama subdomain tidak valid (gunakan huruf kecil, angka, tanda hubung, 3-63 karakter).');
    }
    const cleanSub = subdomain.trim().toLowerCase();
    const docroot = dir || `public_html/${cleanSub}.${rootdomain}`;

    try {
      const res = await execUapi('SubDomain', 'addsubdomain', {
        domain: cleanSub,
        rootdomain: rootdomain,
        dir: docroot
      });
      console.log(`[cPanel Subdomain] Added ${cleanSub}.${rootdomain} -> ${docroot}`);
      return res;
    } catch (err) {
      const msg = err.message || '';
      if (
        msg.includes('already exists') ||
        msg.includes('already configured') ||
        msg.includes('is already configured')
      ) {
        return { alreadyExists: true, domain: `${cleanSub}.${rootdomain}`, message: msg };
      }
      throw err;
    }
  },

  async delSubdomain(domain) {
    if (!domain) throw new Error('Nama domain/subdomain wajib diisi.');
    return execUapi('SubDomain', 'delsubdomain', {
      domain: domain.trim().toLowerCase()
    });
  },

  async checkAvailability(subdomain, rootdomain = '1slabs.my.id') {
    const cleanSub = subdomain.trim().toLowerCase();
    
    // System reserved blacklist
    const systemReserved = [
      'mail', 'cpanel', 'whm', 'webmail', 'demo', 'api', 'admin', 'administrator',
      'ns1', 'ns2', 'ns3', 'ns4', 'dns', 'mx', 'ftp', 'smtp', 'pop', 'imap',
      'root', 'test', 'testing', 'dev', 'developer', 'staging', 'prod', 'production',
      'app', 'apps', 'auth', 'oneslabs', '1slabs', 'status', 'portal', 'server',
      'panel', 'dashboard', 'billing', 'support', 'help', 'blog', 'shop', 'store'
    ];

    if (systemReserved.includes(cleanSub)) {
      return { available: false, reason: 'Nama subdomain ini dicadangkan untuk infrastruktur sistem 1sLabs.' };
    }

    try {
      const subs = await this.listSubdomains();
      const conflict = subs.find(s => 
        (s.subdomain && s.subdomain.toLowerCase() === cleanSub && s.rootdomain === rootdomain) ||
        (s.domain && s.domain.toLowerCase() === `${cleanSub}.${rootdomain}`)
      );
      if (conflict) {
        return { available: false, reason: 'Subdomain ini sudah aktif digunakan di server cPanel.' };
      }
      return { available: true };
    } catch (err) {
      console.warn('[cPanel checkAvailability notice]:', err.message);
      return { available: true };
    }
  }
};

// === NODE.JS APPLICATION MANAGER (CloudLinux Node.js Selector) ===
const nodejsService = {
  async getAvailableVersions() {
    try {
      const res = await execSelector(['get', '--json', '--interpreter', 'nodejs']);
      const versions = res?.available_versions ? Object.keys(res.available_versions) : ['10.24.1', '20.20.2', '22.23.4', '24.22.1'];
      return versions;
    } catch (err) {
      console.warn('[nodejsService getAvailableVersions error]:', err.message);
      return ['20.20.2', '22.23.4', '24.22.1'];
    }
  },

  async listApplications() {
    try {
      const res = await execSelector(['get', '--json', '--interpreter', 'nodejs', '--user', 'u1zh8984']);
      const apps = [];
      const versions = res?.available_versions || {};
      for (const [ver, verData] of Object.entries(versions)) {
        const userApps = verData?.users?.['u1zh8984']?.applications || {};
        for (const [appName, appData] of Object.entries(userApps)) {
          apps.push({
            app_name: appName,
            version: ver,
            ...appData
          });
        }
      }
      return apps;
    } catch (err) {
      console.warn('[nodejsService listApplications error]:', err.message);
      return [];
    }
  },

  async createApplication({ appRoot, appUri, domain, version = '22.23.4', appMode = 'production', startupFile = 'index.js' }) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    const cleanUri = appUri ? appUri.trim().replace(/^\/+/, '') : '';
    const cleanDomain = domain.trim().toLowerCase();
    const args = [
      'create', '--json', '--interpreter', 'nodejs',
      '--app-root', cleanRoot,
      '--app-uri', cleanUri,
      '--domain', cleanDomain,
      '--version', version,
      '--app-mode', appMode,
      '--startup-file', startupFile
    ];
    return execSelector(args);
  },

  async updateApplication({ appRoot, newVersion, appMode, startupFile, newAppRoot, envVars }) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    const args = ['set', '--json', '--interpreter', 'nodejs', '--app-root', cleanRoot];
    if (newVersion) args.push('--new-version', newVersion);
    if (appMode) args.push('--app-mode', appMode);
    if (startupFile) args.push('--startup-file', startupFile);
    if (newAppRoot) args.push('--new-app-root', newAppRoot.trim().replace(/^\/+/, ''));
    if (envVars && typeof envVars === 'object') {
      args.push('--env-vars', JSON.stringify(envVars));
    }
    return execSelector(args);
  },

  async startApplication(appRoot) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    return execSelector(['start', '--json', '--interpreter', 'nodejs', '--app-root', cleanRoot]);
  },

  async stopApplication(appRoot) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    return execSelector(['stop', '--json', '--interpreter', 'nodejs', '--app-root', cleanRoot]);
  },

  async restartApplication(appRoot) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    const restartFile = path.join('/home/u1zh8984', cleanRoot, 'tmp', 'restart.txt');
    try {
      if (fs.existsSync(path.dirname(restartFile))) {
        fs.utimesSync(restartFile, new Date(), new Date());
      }
    } catch (e) {
      // ignore
    }
    return execSelector(['restart', '--json', '--interpreter', 'nodejs', '--app-root', cleanRoot]);
  },

  async destroyApplication(appRoot) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    return execSelector(['destroy', '--json', '--interpreter', 'nodejs', '--app-root', cleanRoot]);
  },

  async installModules(appRoot) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    return execSelector(['install-modules', '--json', '--interpreter', 'nodejs', '--app-root', cleanRoot, '--skip-web-check']);
  },

  async checkHealth(url) {
    const startTime = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': '1sLabs-HealthMonitor/1.0' }
      });
      clearTimeout(timeoutId);
      const responseTimeMs = Date.now() - startTime;
      return {
        healthy: res.status >= 200 && res.status < 400,
        status: res.status,
        statusText: res.statusText,
        responseTimeMs,
        checkedAt: new Date().toISOString()
      };
    } catch (err) {
      return {
        healthy: false,
        status: 0,
        statusText: err.name === 'AbortError' ? 'Timeout' : err.message,
        responseTimeMs: Date.now() - startTime,
        checkedAt: new Date().toISOString()
      };
    }
  }
};

// === PYTHON APPLICATIONS (CloudLinux Selector) ===
const pythonService = {
  async getAvailableVersions() {
    try {
      const res = await execSelector(['get', '--json', '--interpreter', 'python']);
      const versions = res?.available_versions ? Object.keys(res.available_versions) : ['3.11.17', '3.9.23', '3.8.20', '3.7.17'];
      return versions;
    } catch (err) {
      console.warn('[pythonService getAvailableVersions error]:', err.message);
      return ['3.11.17', '3.9.23', '3.8.20'];
    }
  },

  async listApplications() {
    try {
      const res = await execSelector(['get', '--json', '--interpreter', 'python', '--user', 'u1zh8984']);
      const apps = [];
      const versions = res?.available_versions || {};
      for (const [ver, verData] of Object.entries(versions)) {
        const userApps = verData?.users?.['u1zh8984']?.applications || {};
        for (const [appName, appData] of Object.entries(userApps)) {
          apps.push({
            app_name: appName,
            version: ver,
            ...appData
          });
        }
      }
      return apps;
    } catch (err) {
      console.warn('[pythonService listApplications error]:', err.message);
      return [];
    }
  },

  async createApplication({ appRoot, appUri, domain, version = '3.11.17', startupFile = 'passenger_wsgi.py', entryPoint = 'application' }) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    const cleanUri = appUri ? appUri.trim().replace(/^\/+/, '') : '';
    const cleanDomain = domain.trim().toLowerCase();
    const args = [
      'create', '--json', '--interpreter', 'python',
      '--app-root', cleanRoot,
      '--app-uri', cleanUri,
      '--domain', cleanDomain,
      '--version', version,
      '--startup-file', startupFile,
      '--entry-point', entryPoint
    ];
    return execSelector(args);
  },

  async updateApplication({ appRoot, newVersion, startupFile, newAppRoot, envVars }) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    const args = ['set', '--json', '--interpreter', 'python', '--app-root', cleanRoot];
    if (newVersion) args.push('--new-version', newVersion);
    if (startupFile) args.push('--startup-file', startupFile);
    if (newAppRoot) args.push('--new-app-root', newAppRoot.trim().replace(/^\/+/, ''));
    if (envVars && typeof envVars === 'object') {
      args.push('--env-vars', JSON.stringify(envVars));
    }
    return execSelector(args);
  },

  async startApplication(appRoot) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    return execSelector(['start', '--json', '--interpreter', 'python', '--app-root', cleanRoot]);
  },

  async stopApplication(appRoot) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    return execSelector(['stop', '--json', '--interpreter', 'python', '--app-root', cleanRoot]);
  },

  async restartApplication(appRoot) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    const restartFile = path.join('/home/u1zh8984', cleanRoot, 'tmp', 'restart.txt');
    try {
      if (fs.existsSync(path.dirname(restartFile))) {
        fs.utimesSync(restartFile, new Date(), new Date());
      }
    } catch (e) {
      // ignore
    }
    return execSelector(['restart', '--json', '--interpreter', 'python', '--app-root', cleanRoot]);
  },

  async destroyApplication(appRoot) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    return execSelector(['destroy', '--json', '--interpreter', 'python', '--app-root', cleanRoot]);
  },

  async installModules({ appRoot, requirementsFile = 'requirements.txt' }) {
    const cleanRoot = appRoot.trim().replace(/^\/+/, '');
    return execSelector([
      'install-modules', '--json', '--interpreter', 'python',
      '--app-root', cleanRoot,
      '--requirements-file', requirementsFile
    ]);
  },

  async checkHealth(url) {
    const startTime = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': '1sLabs-HealthMonitor/1.0' }
      });
      clearTimeout(timeoutId);
      const responseTimeMs = Date.now() - startTime;
      return {
        healthy: res.status >= 200 && res.status < 400,
        status: res.status,
        statusText: res.statusText,
        responseTimeMs,
        checkedAt: new Date().toISOString()
      };
    } catch (err) {
      return {
        healthy: false,
        status: 0,
        statusText: err.name === 'AbortError' ? 'Timeout' : err.message,
        responseTimeMs: Date.now() - startTime,
        checkedAt: new Date().toISOString()
      };
    }
  }
};

// === RESOURCE & SERVER HEALTH (CloudLinux LVE / cPanel UAPI) ===
const resourceService = {
  async getUsages() {
    const data = await execUapi('ResourceUsage', 'get_usages');
    return Array.isArray(data) ? data : (data?.data || []);
  },
  async getServerInfo() {
    const data = await execUapi('ServerInformation', 'get_information');
    return Array.isArray(data) ? data : (data?.data || []);
  },
  async getStatsBar() {
    const data = await execUapi('StatsBar', 'get_stats');
    return Array.isArray(data) ? data : (data?.data || []);
  }
};

// === SSL CERTIFICATES & AUTOSSL OPERATIONS ===
const sslService = {
  async getInstalledHosts() {
    const data = await execUapi('SSL', 'installed_hosts');
    return Array.isArray(data) ? data : (data?.data || []);
  },
  async listCerts() {
    const data = await execUapi('SSL', 'list_certs');
    return Array.isArray(data) ? data : (data?.data || []);
  },
  async startAutoSslCheck() {
    return execUapi('SSL', 'start_autossl_check');
  },
  async isAutoSslInProgress() {
    return execUapi('SSL', 'is_autossl_check_in_progress');
  },
  async getAutoSslProblems() {
    const data = await execUapi('SSL', 'get_autossl_problems');
    return Array.isArray(data) ? data : (data?.data || []);
  },
  async getAutoSslRenewalStatus() {
    return execUapi('SSL', 'get_autossl_renewal_status');
  }
};

// === SAFE PROCESS & SYSTEM MONITORING ===
const systemProcessService = {
  async listProcesses() {
    return new Promise((resolve) => {
      execFile('ps', ['-u', 'u1zh8984', '-o', 'pid,%cpu,%mem,etime,args'], { timeout: 10000 }, (err, stdout) => {
        if (err || !stdout) {
          return resolve([]);
        }
        const lines = stdout.trim().split('\n');
        if (lines.length <= 1) return resolve([]);
        const procs = [];
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;
          const parts = line.split(/\s+/);
          const pid = parseInt(parts[0], 10);
          const cpu = parseFloat(parts[1]) || 0;
          const mem = parseFloat(parts[2]) || 0;
          const elapsed = parts[3] || '';
          const command = parts.slice(4).join(' ');
          if (pid && command) {
            procs.push({ pid, cpu, mem, elapsed, command });
          }
        }
        resolve(procs);
      });
    });
  },

  async terminateProcess(targetPid) {
    const pid = parseInt(targetPid, 10);
    if (!pid || pid <= 1) {
      throw new Error('PID proses tidak valid.');
    }
    if (pid === process.pid || pid === process.ppid) {
      throw new Error('Dilarang mematikan proses master server yang sedang aktif.');
    }

    const procs = await this.listProcesses();
    const targetProc = procs.find(p => p.pid === pid);
    if (!targetProc) {
      throw new Error(`Proses dengan PID ${pid} tidak ditemukan atau bukan milik akun ini.`);
    }

    const cmdLower = targetProc.command.toLowerCase();
    if (cmdLower.includes('passenger') && cmdLower.includes('core')) {
      throw new Error('Dilarang mematikan Passenger Core daemon.');
    }

    return new Promise((resolve, reject) => {
      execFile('kill', ['-15', String(pid)], (err) => {
        if (err) {
          execFile('kill', ['-9', String(pid)], (err2) => {
            if (err2) return reject(new Error(`Gagal menghentikan proses: ${err2.message}`));
            resolve({ success: true, pid, command: targetProc.command, forceKilled: true });
          });
        } else {
          resolve({ success: true, pid, command: targetProc.command, forceKilled: false });
        }
      });
    });
  },

  async getUptime() {
    return new Promise((resolve) => {
      execFile('uptime', [], (err, stdout) => {
        if (err || !stdout) return resolve('Uptime info unavailable');
        resolve(stdout.trim());
      });
    });
  }
};

// === EMAIL ACCOUNT OPERATIONS (cPanel POP/IMAP) ===
const emailAccountService = {
  /**
   * List all POP/IMAP email accounts from cPanel filtered by domain.
   * Default domain is '1slabs.my.id'.
   */
  async listAccounts(domain = '1slabs.my.id') {
    const raw = await execUapi('Email', 'list_pops_with_disk');
    const list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.data) ? raw.data : []);
    
    // Filter specifically by target domain
    const filtered = list.filter(item => {
      if (!domain) return true;
      return (item.domain || '').toLowerCase() === domain.toLowerCase();
    });

    return filtered.map(item => ({
      email: item.email || `${item.user}@${item.domain}`,
      user: item.user,
      domain: item.domain,
      login: item.login || item.email,
      diskused: item.diskused,
      diskquota: item.diskquota,
      humandiskused: item.humandiskused || `${item.diskused || 0} MB`,
      humandiskquota: (item.diskquota === 'unlimited' || item.diskquota === 0 || item.diskquota === '0' || item.humandiskquota === 'None' || (typeof item.humandiskquota === 'string' && item.humandiskquota.toLowerCase() === 'unlimited'))
        ? 'Unlimited'
        : (item.humandiskquota || `${item.diskquota} MB`),
      diskusedpercent: item.diskusedpercent || 0,
      suspended_login: Boolean(item.suspended_login),
      suspended_incoming: Boolean(item.suspended_incoming),
      mtime: item.mtime ? new Date(item.mtime * 1000).toISOString() : null
    }));
  },

  /**
   * Check if an email account username already exists on domain
   */
  async accountExists(username, domain = '1slabs.my.id') {
    const accounts = await this.listAccounts(domain);
    const cleanUser = String(username).trim().toLowerCase();
    return accounts.some(a => (a.user || '').toLowerCase() === cleanUser);
  },

  /**
   * Create a new company email account in cPanel.
   * Locked to domain '1slabs.my.id' with duplicate prevention.
   */
  async createAccount({ username, password, quota = 500, domain = '1slabs.my.id' }) {
    if (!username || !password) {
      throw new Error('Username dan kata sandi email wajib diisi.');
    }

    const cleanUser = String(username).trim().toLowerCase().replace(/@.*$/, '');
    if (!/^[a-z0-9._-]+$/.test(cleanUser)) {
      throw new Error('Username email hanya boleh memuat huruf kecil, angka, titik, strip (-), atau underscore (_).');
    }

    if (password.length < 8) {
      throw new Error('Kata sandi email minimal harus 8 karakter.');
    }

    // Check duplicate
    const exists = await this.accountExists(cleanUser, domain);
    if (exists) {
      throw new Error(`Email "${cleanUser}@${domain}" sudah terdaftar di cPanel! Mohon gunakan nama/prefix lain.`);
    }

    const parsedQuota = parseInt(quota, 10);
    const quotaParam = isNaN(parsedQuota) || parsedQuota <= 0 ? 0 : parsedQuota;

    const res = await execUapi('Email', 'add_pop', {
      email: cleanUser,
      password: String(password),
      domain: domain,
      quota: quotaParam
    });

    return {
      success: true,
      email: `${cleanUser}@${domain}`,
      user: cleanUser,
      domain,
      quota: quotaParam === 0 ? 'unlimited' : `${quotaParam} MB`,
      raw: res
    };
  },

  /**
   * Change password for existing cPanel email account
   */
  async changePassword({ username, password, domain = '1slabs.my.id' }) {
    const cleanUser = String(username).trim().toLowerCase().replace(/@.*$/, '');
    if (!cleanUser || !password || password.length < 8) {
      throw new Error('Username dan kata sandi baru (min. 8 karakter) wajib diisi.');
    }

    const res = await execUapi('Email', 'passwd_pop', {
      email: cleanUser,
      password: String(password),
      domain
    });

    return {
      success: true,
      email: `${cleanUser}@${domain}`,
      raw: res
    };
  },

  /**
   * Edit storage quota for existing cPanel email account
   */
  async editQuota({ username, quota, domain = '1slabs.my.id' }) {
    const cleanUser = String(username).trim().toLowerCase().replace(/@.*$/, '');
    const parsedQuota = parseInt(quota, 10);
    const quotaParam = isNaN(parsedQuota) || parsedQuota <= 0 ? 0 : parsedQuota;

    const res = await execUapi('Email', 'edit_pop_quota', {
      email: cleanUser,
      quota: quotaParam,
      domain
    });

    return {
      success: true,
      email: `${cleanUser}@${domain}`,
      quota: quotaParam === 0 ? 'unlimited' : `${quotaParam} MB`,
      raw: res
    };
  },

  /**
   * Delete email account from cPanel
   */
  async deleteAccount({ username, domain = '1slabs.my.id' }) {
    const cleanUser = String(username).trim().toLowerCase().replace(/@.*$/, '');
    if (!cleanUser) {
      throw new Error('Username email yang ingin dihapus wajib diisi.');
    }

    // Protected accounts safeguard
    const protectedAccounts = ['info', 'admin', 'dzikri'];
    if (protectedAccounts.includes(cleanUser)) {
      throw new Error(`Akun sistem "${cleanUser}@${domain}" dilindungi dan tidak dapat dihapus melalui antarmuka ini.`);
    }

    const res = await execUapi('Email', 'delete_pop', {
      email: cleanUser,
      domain
    });

    return {
      success: true,
      email: `${cleanUser}@${domain}`,
      raw: res
    };
  }
};

module.exports = {
  execUapi,
  execSelector,
  scanProcZeroFork,
  ensureForkHeadroomZeroFork,
  ftpService,
  mysqlService,
  quotaService,
  domainService,
  subdomainService,
  nodejsService,
  pythonService,
  resourceService,
  sslService,
  systemProcessService,
  emailAccountService,
  HAS_UAPI
};
