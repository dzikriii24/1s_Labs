# WPScout by 1sLabs

**Discover. Analyze. Understand.**  
*WordPress Discovery, Website Technology Intelligence & Passive Security Posture Platform*

---

## 1. Product Overview

**WPScout by 1sLabs** is a modern SaaS-style website intelligence platform designed for developers, researchers, digital agencies, and IT operations teams to:

- **Discover** publicly accessible websites through authorized search APIs, public Certificate Transparency / OpenAlex registries, and bulk TXT/CSV domain imports.
- **Analyze** WordPress installations using a multi-indicator confidence scoring engine that inspects public HTML generator metadata, `/wp-content/` theme & plugin asset paths, `/wp-includes/` core scripts, and `/wp-json/` REST discovery headers.
- **Understand** the categorized technology stack (`CMS`, `Server`, `Programming Languages`, `Frameworks and Libraries`, `WordPress Components`) and passive security posture (defensive HTTP security headers, TLS availability, version exposure, and public CVE vulnerability matching).

---

## 2. Project Architecture

```text
product_1slabs/WPScout/
├── README.md
├── backend/                              # Python FastAPI + SQLAlchemy Backend
│   ├── .env.example
│   ├── .env
│   ├── requirements.txt
│   ├── migrations/
│   │   └── 001_initial_schema.sql        # SQLite & MySQL compatible schema
│   └── app/
│       ├── main.py                       # FastAPI application entrypoint
│       ├── core/
│       │   ├── config.py                 # Environment configuration loader
│       │   ├── security.py               # JWT authentication & bcrypt password hashing
│       │   └── safety.py                 # Domain normalization, SSRF & DNS rebinding defense
│       ├── database/
│       │   ├── session.py                # SQLAlchemy engine & connection testing
│       │   └── seed.py                   # Initial bootstrap admin, settings & baseline records
│       ├── models/
│       │   └── models.py                 # ORM models (Users, Domains, Tasks, Technologies, Findings)
│       ├── schemas/
│       │   └── schemas.py                # Pydantic request/response validation schemas
│       ├── services/
│       │   ├── discovery/engine.py       # Query builder, authorized search APIs & TXT/CSV parser
│       │   ├── detection/wp_detector.py  # Multi-indicator HTTP WordPress detection engine
│       │   ├── technology/analyzer.py    # Confirmed vs Inferred technology profiler
│       │   ├── security/evaluator.py     # Passive security header & CVE version matcher
│       │   └── export/csv_exporter.py    # CSV export with spreadsheet formula injection guard
│       ├── workers/
│       │   └── task_runner.py            # Background discovery & bulk analysis workers
│       └── api/                          # Modular REST API endpoints
│           ├── auth.py
│           ├── dashboard.py
│           ├── discovery.py
│           ├── domains.py
│           ├── technology.py
│           ├── security.py
│           ├── history.py
│           ├── export.py
│           └── settings.py
├── frontend/                             # React 18 + TypeScript + Vite + Tailwind CSS Frontend
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── src/
│       ├── components/                   # Status badges & Quick Preview Drawer
│       ├── layouts/                      # Collapsible SaaS Sidebar & Workspace Header
│       ├── pages/                        # All 10 functional application modules
│       ├── hooks/                        # Authentication context & hooks
│       ├── services/                     # REST API & CSV export download client
│       ├── types/                        # TypeScript domain interfaces
│       └── utils/                        # Date & relative time formatters
└── docs/
    ├── INSTALLATION_GUIDE.md
    ├── USER_GUIDE.md
    ├── API_DOCUMENTATION.md
    └── VPS_DEPLOYMENT_GUIDE.md
```

---

## 3. Quick Start (Local Development)

### Step 1: Start the FastAPI Backend (`Port 8005`)

```bash
cd product_1slabs/WPScout/backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8005 --reload
```

### Step 2: Start the React Vite Frontend (`Port 5175`)

```bash
cd product_1slabs/WPScout/frontend
npm install
npm run dev
```

Open **http://localhost:5175** in your browser.

- **Default Bootstrap Username:** `admin` (or `admin@1slabs.my.id`)
- **Default Bootstrap Password:** `WPScout@1sLabs2026!`

---

## 4. Documentation Index

- [Installation Guide](./docs/INSTALLATION_GUIDE.md)
- [User Guide](./docs/USER_GUIDE.md)
- [REST API Documentation](./docs/API_DOCUMENTATION.md)
- [Single VPS Production Deployment Guide](./docs/VPS_DEPLOYMENT_GUIDE.md)

