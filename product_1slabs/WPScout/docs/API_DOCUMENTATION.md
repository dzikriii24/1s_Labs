# REST API Documentation — WPScout by 1sLabs

All protected API endpoints require an `Authorization: Bearer <access_token>` HTTP header obtained from `POST /api/auth/login`.

---

## 1. Authentication

### `POST /api/auth/login`
Authenticates a user by username or email.
- **Request Body:**
  ```json
  {
    "username": "admin",
    "password": "WPScout@1sLabs2026!"
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer",
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@1slabs.my.id",
      "full_name": "Dzikri Rabbani (1sLabs Admin)",
      "role": "Administrator",
      "workspace": "1sLabs Primary Workspace"
    }
  }
  ```

### `POST /api/auth/logout`
Terminates the current session.

### `GET /api/auth/me`
Returns the currently authenticated user profile.

### `PUT /api/auth/profile`
Updates `full_name`, `email`, and `workspace`.

### `POST /api/auth/change-password`
Rotates the current user's password (`current_password`, `new_password`).

---

## 2. Dashboard

### `GET /api/dashboard/statistics`
Returns dynamically calculated workspace counts (`total_domains`, `wordpress_websites`, `non_wordpress_websites`, `pending_analysis`, `successfully_analyzed`, `potential_security_findings`) and `technology_distribution`.

### `GET /api/dashboard/activity?days=7`
Returns daily time-series discovery counts (`discovered`, `wordpress`, `non_wordpress`) for `7`, `30`, or `90` days.

### `GET /api/dashboard/recent`
Returns the latest discovered domains (`recent_discoveries`) and operational event logs (`recent_activities`).

---

## 3. Domain Discovery

### `POST /api/discovery/query-preview`
Builds and previews the search query and Certificate Transparency pattern before execution.

### `POST /api/discovery/start`
Launches a background discovery task via the selected authorized provider (`crt_sh`, `google_cse`, `bing_api`, `brave_api`).

### `POST /api/discovery/import`
Parses, normalizes, deduplicates, and validates TXT/CSV/bulk domain lists, returning an import summary (`total_input`, `valid_normalized_count`, `new_domains_added`, `duplicates_in_batch`, `already_in_database`, `invalid_rejected_count`) and launching background analysis.

### `GET /api/discovery/tasks` & `GET /api/discovery/tasks/{id}`
Returns real-time task progress (`total_discovered`, `domains_queued`, `domains_analyzed`, `wordpress_count`, `failed_count`, `status`).

---

## 4. Domains & Analysis

### `GET /api/domains`
Paginated domain list supporting:
- `search`: Hostname or title substring
- `filter_type`: `all | wordpress | non_wordpress | unknown | high_confidence | failed | https_enabled | https_disabled | security_findings`
- `sort_by` & `sort_dir` (`asc | desc`)
- `page` & `page_size`

### `GET /api/domains/{id}`
Returns full website analysis details including HTTP headers, multi-indicator WordPress evidence, categorized technologies, and security posture findings.

### `POST /api/domains/{id}/scan`
Executes an immediate live HTTP/HTTPS re-analysis of the target domain with SSRF and redirect validation.

### `POST /api/domains/bulk-scan`
Queues multiple domains (`{"domain_ids": [1, 2, 3]}`) for background re-analysis.

### `POST /api/domains/{id}/verify-ownership`
Verifies domain ownership via live DNS TXT (`_wpscout.<domain>`), HTTP verification file (`/.well-known/wpscout-verify.txt`), or operator authorization attestation.

### `DELETE /api/domains/{id}` & `POST /api/domains/bulk-delete`
Removes single or bulk-selected domains and their associated records.

---

## 5. Technology Intelligence & Security Insights

### `GET /api/domains/{id}/technologies`
Returns detected technologies for a specific domain.

### `GET /api/technologies/overview`
Returns workspace-wide technologies grouped by category (`CMS`, `Server`, `Programming Languages`, `Frameworks and Libraries`, `WordPress Components`) with confirmed vs inferred indicators.

### `GET /api/domains/{id}/security`
Returns passive security headers and vulnerability matches for a specific domain.

### `GET /api/security/overview`
Returns risk severity breakdown (`Critical`, `High`, `Medium`, `Low`, `Informational`), posture metrics, and all CVE/posture findings.

---

## 6. Search History, Export & Settings

### `GET /api/history`, `GET /api/history/{id}`, `POST /api/history/{id}/rerun`, `DELETE /api/history/{id}`
Manages persisted discovery and import session history.

### `GET /api/export/columns` & `POST /api/export/csv`
Generates live export previews (`"preview_only": true`) or downloadable CSV files (`"preview_only": false`) with formula injection escaping.

### `GET /api/settings`, `PUT /api/settings`, `POST /api/settings/test-db`
Reads and persists platform configuration while masking secret API tokens in all HTTP responses.

