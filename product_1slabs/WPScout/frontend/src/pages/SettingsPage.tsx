import React, { useState, useEffect } from 'react';
import {
  Settings,
  Compass,
  Cpu,
  Database,
  Shield,
  Save,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Lock,
  Users,
} from 'lucide-react';
import { apiRequest } from '../services/api';

const TABS = [
  { key: 'general', label: 'General Settings', icon: Settings },
  { key: 'discovery', label: 'Discovery Settings', icon: Compass },
  { key: 'detection', label: 'Detection Settings', icon: Cpu },
  { key: 'database', label: 'Database Settings', icon: Database },
  { key: 'security', label: 'Security Settings', icon: Shield },
  { key: 'rbac', label: 'Workspace RBAC', icon: Users },
];

export const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('general');
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [configuredSecrets, setConfiguredSecrets] = useState<Record<string, boolean>>({});
  const [dbInfo, setDbInfo] = useState<{
    connected: boolean;
    db_type: string;
    connection_string_masked: string;
    message: string;
  } | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [testingDb, setTestingDb] = useState<boolean>(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // RBAC state
  const [rbacUsers, setRbacUsers] = useState<any[]>([]);
  const [rbacRoles, setRbacRoles] = useState<string[]>(['Administrator', 'Security Analyst', 'SEO Manager', 'Viewer']);
  const [newUser, setNewUser] = useState({ username: '', email: '', full_name: '', role: 'Security Analyst', password: '' });
  const [rbacLoading, setRbacLoading] = useState(false);

  const loadRbacUsers = async () => {
    setRbacLoading(true);
    try {
      const res = await apiRequest<{ users: any[]; available_roles: string[] }>('/api/auth/users');
      setRbacUsers(res.users || []);
      if (res.available_roles?.length) setRbacRoles(res.available_roles);
    } catch {
      // Non-admin users receive 403 silently in UI
      setRbacUsers([]);
    } finally {
      setRbacLoading(false);
    }
  };

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/settings');
      setFormData(res.settings || {});
      setConfiguredSecrets(res.configured_secrets || {});
      setDbInfo(res.database_info || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
    loadRbacUsers();
  }, []);

  const updateField = (key: string, val: string) => {
    setFormData((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);
    try {
      await apiRequest('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({ settings: formData }),
      });
      await loadSettings();
      setBanner({
        type: 'success',
        text: 'Settings saved and persisted to the database.',
      });
    } catch (err: any) {
      setBanner({
        type: 'error',
        text: err.message || 'Failed to save settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTestDb = async () => {
    setTestingDb(true);
    setBanner(null);
    try {
      const res = await apiRequest('/api/settings/test-db', { method: 'POST' });
      setDbInfo((prev) => (prev ? { ...prev, ...res } : res));
      setBanner({
        type: res.connected ? 'success' : 'error',
        text: res.message,
      });
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Database connection test failed.' });
    } finally {
      setTestingDb(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Settings Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-card flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => {
                setActiveTab(t.key);
                setBanner(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === t.key
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {banner && (
        <div
          className={`p-4 rounded-xl border text-xs font-medium flex items-center gap-2 ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {banner.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
          Loading persistent system settings...
        </div>
      ) : (
        activeTab !== 'rbac' && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-6"
        >
          {/* TAB 1: GENERAL SETTINGS */}
          {activeTab === 'general' && (
            <div className="space-y-5 max-w-2xl">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">General Settings</h3>
                <p className="text-xs text-slate-500">
                  Core application branding, localization, and default scan behavior
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Application Name
                </label>
                <input
                  type="text"
                  value={formData.app_name || 'WPScout by 1sLabs'}
                  onChange={(e) => updateField('app_name', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Default Language
                  </label>
                  <select
                    value={formData.default_language || 'en'}
                    onChange={(e) => updateField('default_language', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="en">English (International)</option>
                    <option value="id">Bahasa Indonesia</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Workspace Timezone
                  </label>
                  <select
                    value={formData.timezone || 'Asia/Jakarta (UTC+07:00)'}
                    onChange={(e) => updateField('timezone', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="Asia/Jakarta (UTC+07:00)">Asia/Jakarta (UTC+07:00)</option>
                    <option value="UTC (UTC+00:00)">UTC (Coordinated Universal Time)</option>
                    <option value="Asia/Singapore (UTC+08:00)">Asia/Singapore (UTC+08:00)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.default_auto_analyze !== 'false'}
                    onChange={(e) =>
                      updateField('default_auto_analyze', e.target.checked ? 'true' : 'false')
                    }
                    className="w-4 h-4 rounded text-brand-600"
                  />
                  <span className="text-xs font-medium text-slate-700">
                    Automatically queue discovered or imported domains for HTTP technology analysis
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: DISCOVERY SETTINGS */}
          {activeTab === 'discovery' && (
            <div className="space-y-5 max-w-2xl">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">Discovery Settings</h3>
                <p className="text-xs text-slate-500">
                  Default process limits, request intervals, and authorized search provider
                  credentials
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Maximum Domains per Process
                  </label>
                  <input
                    type="number"
                    value={formData.max_domains_per_process || '100'}
                    onChange={(e) => updateField('max_domains_per_process', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Default Search Provider
                  </label>
                  <select
                    value={formData.default_search_provider || 'crt_sh'}
                    onChange={(e) => updateField('default_search_provider', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="crt_sh">
                      Public Certificate Transparency &amp; OpenAlex API
                    </option>
                    <option value="google_cse">Google Custom Search JSON API</option>
                    <option value="bing_api">Microsoft Bing Web Search API</option>
                    <option value="brave_api">Brave Search Web API</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Request Timeout (sec)
                  </label>
                  <input
                    type="number"
                    value={formData.request_timeout || '12'}
                    onChange={(e) => updateField('request_timeout', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Request Delay (ms)
                  </label>
                  <input
                    type="number"
                    value={formData.request_delay_ms || '400'}
                    onChange={(e) => updateField('request_delay_ms', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Retry Attempts
                  </label>
                  <input
                    type="number"
                    value={formData.retry_attempts || '2'}
                    onChange={(e) => updateField('retry_attempts', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Authorized Search Engine Provider API Keys (Server-Masked)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Google Custom Search API Key
                    </label>
                    <input
                      type="password"
                      value={formData.google_cse_api_key || ''}
                      onChange={(e) => updateField('google_cse_api_key', e.target.value)}
                      placeholder="Enter Google CSE API Key"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Google Custom Search Engine ID (CX)
                    </label>
                    <input
                      type="text"
                      value={formData.google_cse_cx || ''}
                      onChange={(e) => updateField('google_cse_cx', e.target.value)}
                      placeholder="e.g., a1b2c3d4e5f6g7h8i"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Microsoft Bing Web Search API Key
                    </label>
                    <input
                      type="password"
                      value={formData.bing_search_api_key || ''}
                      onChange={(e) => updateField('bing_search_api_key', e.target.value)}
                      placeholder="Enter Bing v7 Subscription Key"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Brave Search API Key
                    </label>
                    <input
                      type="password"
                      value={formData.brave_search_api_key || ''}
                      onChange={(e) => updateField('brave_search_api_key', e.target.value)}
                      placeholder="Enter Brave X-Subscription-Token"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DETECTION SETTINGS */}
          {activeTab === 'detection' && (
            <div className="space-y-5 max-w-2xl">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">Detection Settings</h3>
                <p className="text-xs text-slate-500">
                  Configure WordPress multi-indicator confidence thresholds and active detection
                  modules
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Detection HTTP Timeout (seconds)
                  </label>
                  <input
                    type="number"
                    value={formData.detection_timeout || '12'}
                    onChange={(e) => updateField('detection_timeout', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Minimum WordPress Classification Threshold
                  </label>
                  <select
                    value={formData.detection_confidence_threshold || 'Medium Confidence'}
                    onChange={(e) =>
                      updateField('detection_confidence_threshold', e.target.value)
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="High Confidence">
                      High Confidence (&gt;= 65 pts &amp; &gt;= 2 indicators)
                    </option>
                    <option value="Medium Confidence">
                      Medium Confidence (&gt;= 40 pts &amp; &gt;= 2 indicators)
                    </option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="text-xs font-bold text-slate-800">Active Detection Modules</div>
                {[
                  {
                    key: 'enable_module_html_meta',
                    label: 'HTML Generator Meta Tag & DOM Signature Inspection',
                  },
                  {
                    key: 'enable_module_rest_api',
                    label: 'Public WordPress REST API (/wp-json/ & api.w.org Link Header) Check',
                  },
                  {
                    key: 'enable_module_assets',
                    label: 'Public /wp-content/ Theme & Plugin Asset Path Fingerprinting',
                  },
                  {
                    key: 'enable_module_security_headers',
                    label: 'Passive Defensive HTTP Security Header & CVE Version Evaluation',
                  },
                  {
                    key: 'require_ownership_for_active_scan',
                    label:
                      'Require Domain Ownership Verification before manual re-analysis (Strict Mode)',
                  },
                ].map((mod) => (
                  <label key={mod.key} className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData[mod.key] === 'true'}
                      onChange={(e) =>
                        updateField(mod.key, e.target.checked ? 'true' : 'false')
                      }
                      className="w-4 h-4 rounded text-brand-600"
                    />
                    <span className="text-xs text-slate-700">{mod.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: DATABASE SETTINGS */}
          {activeTab === 'database' && (
            <div className="space-y-5 max-w-2xl">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">Database Settings</h3>
                <p className="text-xs text-slate-500">
                  SQLite local development and MySQL / MariaDB production persistence engine status
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500">Connection Status</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          dbInfo?.connected ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                      <span className="text-sm font-bold text-slate-900">
                        {dbInfo?.connected ? 'Connected & Operational' : 'Connection Error'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleTestDb}
                    disabled={testingDb}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${testingDb ? 'animate-spin' : ''}`} />
                    <span>{testingDb ? 'Testing...' : 'Test Database Connection'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500 block">Database Engine Type</span>
                    <span className="font-mono font-bold text-slate-900 mt-0.5 block">
                      {dbInfo?.db_type || 'SQLite'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Active DSN (Credentials Masked)</span>
                    <span className="font-mono text-slate-800 mt-0.5 block">
                      {dbInfo?.connection_string_masked}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SECURITY SETTINGS */}
          {activeTab === 'security' && (
            <div className="space-y-5 max-w-2xl">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">Security Settings</h3>
                <p className="text-xs text-slate-500">
                  Session configuration, SSRF defense policy, and external vulnerability API
                  credential management
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    JWT Session Expiration (Minutes)
                  </label>
                  <input
                    type="number"
                    value={formData.session_timeout_minutes || '1440'}
                    onChange={(e) => updateField('session_timeout_minutes', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div className="flex items-center pt-5">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>SSRF &amp; Private IP Blocking Enforced</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Vulnerability Intelligence API Tokens (Masked in Responses)
                </h4>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      WPScan Vulnerability Database API Token
                    </label>
                    <span className="text-[11px] font-mono text-slate-500">
                      {configuredSecrets.wpscan_api_token ? 'Configured' : 'Not Configured'}
                    </span>
                  </div>
                  <input
                    type="password"
                    value={formData.wpscan_api_token || ''}
                    onChange={(e) => updateField('wpscan_api_token', e.target.value)}
                    placeholder="Enter authorized WPScan API Token"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      NIST NVD CVE API Key
                    </label>
                    <span className="text-[11px] font-mono text-slate-500">
                      {configuredSecrets.nvd_api_key ? 'Configured' : 'Not Configured'}
                    </span>
                  </div>
                  <input
                    type="password"
                    value={formData.nvd_api_key || ''}
                    onChange={(e) => updateField('nvd_api_key', e.target.value)}
                    placeholder="Enter NVD API Key"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          )}

            <div className="pt-4 border-t border-slate-200 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving Configuration...' : 'Save Settings'}</span>
              </button>
            </div>
          </form>
        )
      )}

      {/* TAB 6: WORKSPACE RBAC */}
      {!loading && activeTab === 'rbac' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-6">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-slate-900">Workspace Role-Based Access Control (RBAC)</h3>
            <p className="text-xs text-slate-500">
              Manage workspace operators across Administrator, Security Analyst, SEO Manager, and Viewer privilege boundaries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Username</label>
              <input
                type="text"
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                placeholder="sec_analyst"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                placeholder="analyst@1slabs.my.id"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={newUser.full_name}
                onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                placeholder="Security Analyst"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Role &amp; Password</label>
              <div className="flex gap-1.5">
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-1/2 px-2 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {rbacRoles.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="Min 8 chars"
                  className="w-1/2 px-2 py-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                setBanner(null);
                try {
                  const res = await apiRequest<{ message: string }>('/api/auth/users', {
                    method: 'POST',
                    body: JSON.stringify(newUser),
                  });
                  setBanner({ type: 'success', text: res.message });
                  setNewUser({ username: '', email: '', full_name: '', role: 'Security Analyst', password: '' });
                  await loadRbacUsers();
                } catch (err: any) {
                  setBanner({ type: 'error', text: err.message || 'Failed to provision user.' });
                }
              }}
              className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700"
            >
              Add User
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4">Full Name &amp; Email</th>
                  <th className="py-3 px-4">Assigned Role</th>
                  <th className="py-3 px-4 text-right">Update Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rbacLoading ? (
                  <tr><td colSpan={4} className="py-6 text-center text-slate-400">Loading workspace users...</td></tr>
                ) : rbacUsers.length === 0 ? (
                  <tr><td colSpan={4} className="py-6 text-center text-slate-400">Administrator privileges required to view/manage workspace operators.</td></tr>
                ) : (
                  rbacUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{u.username}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800">{u.full_name}</div>
                        <div className="text-[11px] text-slate-500">{u.email}</div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-brand-700">{u.role}</td>
                      <td className="py-3 px-4 text-right">
                        <select
                          value={u.role}
                          onChange={async (e) => {
                            try {
                              const res = await apiRequest<{ message: string }>(`/api/auth/users/${u.id}/role`, {
                                method: 'PUT',
                                body: JSON.stringify({ role: e.target.value }),
                              });
                              setBanner({ type: 'success', text: res.message });
                              await loadRbacUsers();
                            } catch (err: any) {
                              setBanner({ type: 'error', text: err.message || 'Role update failed.' });
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                        >
                          {rbacRoles.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

