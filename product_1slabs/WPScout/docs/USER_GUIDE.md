# User Guide — WPScout by 1sLabs

**WPScout by 1sLabs** (*Discover. Analyze. Understand.*) provides 10 integrated modules accessible from the collapsible left sidebar.

---

## 1. Authentication & Workspace Profile
- Sign in at `/login` using your administrator username/email and password.
- Click your user profile badge in the sidebar footer or top header at any time to update your **Full Name**, **Email Address**, **Active Workspace Name**, or **Change Password**.

## 2. Main Dashboard (`/dashboard`)
- **6 Dynamic Statistics Cards:** Real-time counts of *Total Domains Discovered*, *WordPress Websites*, *Non-WordPress Websites*, *Pending Analysis*, *Successfully Analyzed*, and *Potential Security Findings*.
- **Discovery Activity Chart:** Filter discovery trends over the **Last 7 days**, **Last 30 days**, or **Last 90 days**.
- **Technology Distribution Chart:** Visual breakdown of detected CMS platforms, web servers (`Nginx`, `Apache`, `LiteSpeed`, `Cloudflare`), and `PHP` runtime presence.
- **Recent Discoveries & Recent Activities:** Inspect the latest scanned domains or trigger a 1-click live re-scan directly from the table.

## 3. Domain Discovery (`/discovery`)
Supports three discovery workflows:
- **Method A — Keyword Discovery:** Select industry presets (*Educational institutions*, *Universities*, *Hospitals*, *Company websites*, *Organization websites*) or enter custom keywords, combine with footprint patterns (`inurl:wp-content`, `inurl:wp-includes`, `intitle:"WordPress"`), and filter by TLD (`.com`, `.net`, `.org`, `.id`, `.ac.id`, `.go.id`, `.sch.id`, `.co.id`, `.or.id`, or custom TLD).
- **Method B — Domain Import:** Upload `.TXT` or `.CSV` files, or bulk paste raw URLs/domains. WPScout automatically normalizes hostnames, strips protocols/paths, removes duplicates, rejects invalid formats, and displays a detailed **Normalization & Deduplication Summary**.
- **Method C — Visual Custom Query Builder:** Combine keywords, search operators, target TLDs, excluded keywords, and custom query strings with a live **Generated Search Query Preview**.
- **Authorized Providers:** Works out-of-the-box with the **Public Certificate Transparency (`crt.sh`) & OpenAlex Institution Registry API**. Commercial providers (**Google Custom Search JSON API**, **Microsoft Bing Web Search API**, **Brave Search API**) can be enabled by adding their API keys in **Settings > Discovery Settings**.

## 4. Domain Explorer (`/explorer`)
- Browse, search, and sort all discovered domains across 9 quick filter tabs (*All Domains*, *WordPress*, *Non-WordPress*, *Unknown*, *High Confidence*, *Failed Analysis*, *HTTPS Enabled*, *HTTPS Disabled*, *Security Findings*).
- Click any row to open the **Quick Preview Drawer** on the right, or click the inspect button to open the full Website Analysis page.
- Select multiple rows with checkboxes to perform **Bulk Re-analyze**, **Bulk Export**, or **Bulk Delete**.

## 5. Website Analysis Detail (`/domains/:id` or `/analysis`)
- **Overview Cards:** Displays HTTP response code & latency, HTTPS status, CMS platform, Web Server, WordPress version, and multi-indicator Detection Confidence score.
- **WordPress Information:** Shows core version, active theme (`slug` & version), publicly exposed plugins, and weighted detection evidence (`+40 pts` Generator meta, `+40 pts` `/wp-json/` REST API, `+30 pts` `/wp-content/` assets, `+25 pts` `/wp-includes/`).
- **Categorized Technology Stack:** Clearly badges every detected technology as **Confirmed** (direct header/DOM evidence) or **Inferred** (inferred from platform architecture).
- **Passive Security Overview:** Lists defensive HTTP security headers (`HSTS`, `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) and matched public CVEs with remediation guidance.
- **Collapsible Raw Scan Evidence:** Inspect the exact HTTP response headers and scan provenance metadata.
- **Ownership Verification:** Verify domain ownership via DNS TXT (`_wpscout.<domain>`) or `/.well-known/wpscout-verify.txt`.

## 6. Technology Intelligence (`/technology`)
- Explore all detected technologies grouped into **CMS**, **Server**, **Programming Languages**, **Frameworks and Libraries**, and **WordPress Components**.
- View verification type (*Confirmed* vs *Inferred*), observed versions, detection evidence, and click any domain tag to jump to its analysis page.

## 7. Security Insights (`/security`)
- Review workspace-wide risk classifications (*Critical*, *High*, *Medium*, *Low*, *Informational*) and security posture counters (*HTTPS Enabled*, *WP Version Exposed*, *Outdated WP Core*, *HTTP-Only*).
- Filter findings by severity or search by CVE identifier, affected component, or domain.

## 8. Search History (`/history`)
- Audit all past discovery and import sessions, filter by status or creation date, view associated domain results, re-run searches, export session results to CSV, or delete old history records.

## 9. Export Center (`/export`)
- Choose from 6 dataset scopes (*All Domains*, *WordPress Only*, *Non-WordPress*, *Selected Domains*, *Security Findings*, *Technology Inventory*).
- Customize which columns are included, inspect the **Live CSV Export Preview**, and download the CSV file (protected against spreadsheet formula injection).

## 10. Settings (`/settings`)
- Manage **General Settings**, **Discovery Settings**, **Detection Settings**, **Database Settings** (with live connection testing), and **Security Settings** (with server-masked API credentials).

