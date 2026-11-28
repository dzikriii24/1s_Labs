# BlastFlow — WhatsApp Campaign Management SaaS Prototype

**Designed & Developed by [1sLabs](https://1slabs.my.id/)**  
**Live Deployment:** [https://blastflow.1slabs.my.id/](https://blastflow.1slabs.my.id/)

BlastFlow is an interactive commercial-grade SaaS product prototype for centralized WhatsApp campaign management, audience segmentation, multi-account health monitoring, provider node routing, and credit billing.

> **Important Prototype Notice:** All WhatsApp connections (QR Code, Pairing Code, and Cloud API handshakes), outbound message deliveries, credit top-ups, and provider payouts are simulated for demonstration and client evaluation purposes. No unofficial WhatsApp sending mechanisms are implemented.

---

## Demo Accounts & Role Switching

You can sign in via `/login` using any of the three role-specific demo accounts below, or switch roles at any time using the **"Switch Demo Role"** dropdown in the top application bar:

| Role | Demo Email | Password | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| **Client Dashboard** | `client@blastflow.demo` | `demo123` | Campaign creation (6-step wizard), 24+ contact database, CSV import/export, deduplication, message templates, credit top-up, analytics |
| **WhatsApp Provider** | `provider@blastflow.demo` | `demo123` | Hosted WhatsApp node management, simulated QR/Pairing previews, per-account routing earnings, bank withdrawal requests |
| **Platform Admin** | `admin@blastflow.demo` | `demo123` | Global platform telemetry, user & tenant management, database oversight, campaign auditing, withdrawal approval/rejection, system settings |

---

## Local Development

```bash
cd product_1slabs/blastflow
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

---

## Architecture & Persistence

- **Frontend Stack:** React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons, React Router v6.
- **Dual Persistence Layer:**
  - **Browser LocalStorage (`blastflow_1slabs_saas_state_v2`)** for instant offline-capable state persistence across page refreshes.
  - **MySQL REST API (`public/api/index.php`)** connected via `.env` to `u1zh8984_s25_blastflow`, synchronizing state snapshots and normalized relational tables (`bf_users`, `bf_wa_accounts`, `bf_contacts`, `bf_campaigns`, `bf_transactions`, `bf_withdrawals`).

