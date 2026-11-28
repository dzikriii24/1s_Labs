# WPScout by 1sLabs — Master Product Documentation & Architecture Overview

**Product Name:** WPScout  
**Brand:** 1sLabs  
**Tagline:** Discover. Analyze. Understand.  
**Category:** Website Intelligence & WordPress Discovery Platform  
**Application Path:** [`product_1slabs/WPScout/`](../WPScout/)

---

## 1. Executive Summary

**WPScout by 1sLabs** is a full-stack Website Intelligence & WordPress Discovery SaaS platform built with **React 18 + TypeScript + Vite + Tailwind CSS + Recharts + Lucide Icons** on the frontend and **Python + FastAPI + SQLAlchemy + HTTPX + BeautifulSoup4** on the backend.

It enables technical teams, researchers, and digital agencies to discover publicly accessible websites via authorized search APIs and public domain registries, normalize and deduplicate imported domain lists, detect WordPress installations with multi-indicator confidence scoring, catalog technology stacks (*Confirmed* vs *Inferred*), and assess passive security posture and public CVE advisories.

---

## 2. Implemented Functional Modules (10 Pages)

1. **Authentication (`/login`):** JWT-backed login, logout, user profile management, workspace selection, and password rotation.
2. **Main Dashboard (`/dashboard`):** 6 dynamic database-calculated statistics cards, Discovery Activity chart (`7d / 30d / 90d`), Technology Distribution chart, Recent Discoveries table, and Recent Activities event feed.
3. **Domain Discovery (`/discovery`):**
   - *Method A:* Keyword Discovery with industry presets, footprint patterns (`inurl:wp-content`, `inurl:wp-includes`, `intitle:"WordPress"`), and configurable TLD filters (`.com`, `.net`, `.org`, `.id`, `.ac.id`, `.go.id`, `.sch.id`, `.co.id`, `.or.id`, custom TLD).
   - *Method B:* Domain Import supporting `.TXT` upload, `.CSV` upload, manual entry, and bulk paste with automatic normalization, duplicate removal, and import summary metrics.
   - *Method C:* Visual Custom Query Builder with live query preview and authorized provider selection.
4. **Domain Explorer (`/explorer`):** Full domain management table with 9 filter views, search, column sorting, pagination, bulk re-analysis, bulk CSV export, bulk deletion, and a slide-out **Quick Preview Drawer**.
5. **Website Analysis Detail (`/domains/:id` & `/analysis`):** Complete domain intelligence profile featuring HTTP response telemetry, WordPress version/theme/plugins, weighted detection evidence, categorized technology stack, passive security posture headers, CVE matches, domain ownership verification (DNS TXT / `.well-known`), and collapsible raw HTTP header evidence.
6. **Technology Intelligence (`/technology`):** Categorized inventory across `CMS`, `Server`, `Programming Languages`, `Frameworks and Libraries`, and `WordPress Components` with explicit **Confirmed** vs **Inferred** badges.
7. **Security Insights (`/security`):** Non-intrusive security posture overview, risk classification breakdown (`Critical`, `High`, `Medium`, `Low`, `Informational`), and public CVE vulnerability matching.
8. **Search History (`/history`):** Persistent log of all discovery and import tasks with status/date filters, result inspection, search re-run, CSV export, and deletion.
9. **Export Center (`/export`):** Customizable CSV export across 6 dataset scopes with column checkboxes, live preview table, and spreadsheet formula injection protection.
10. **Settings (`/settings`):** 5 organized configuration tabs (*General*, *Discovery*, *Detection*, *Database* with live connection testing, and *Security* with server-masked API credentials).

---

## 3. Technical Guides

- [README & Quick Start](../WPScout/README.md)
- [Installation Guide](../WPScout/docs/INSTALLATION_GUIDE.md)
- [User Guide](../WPScout/docs/USER_GUIDE.md)
- [REST API Documentation](../WPScout/docs/API_DOCUMENTATION.md)
- [Single VPS Production Deployment Guide](../WPScout/docs/VPS_DEPLOYMENT_GUIDE.md)

