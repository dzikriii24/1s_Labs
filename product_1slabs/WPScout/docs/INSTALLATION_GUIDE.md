# Installation Guide — WPScout by 1sLabs

This guide covers setting up **WPScout by 1sLabs** on a local machine (Windows, macOS, or Linux) for development or evaluation.

---

## 1. Prerequisites

- **Python:** 3.10 or newer
- **Node.js:** 18.x or newer (with `npm`)
- **Database:** SQLite 3 (included with Python for local development) or MySQL 8.0+ / MariaDB 10.6+ for production.

---

## 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd product_1slabs/WPScout/backend
   ```

2. (Optional) Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # Windows PowerShell:
   .\venv\Scripts\Activate.ps1
   # Linux / macOS:
   source venv/bin/activate
   ```

3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure environment variables:
   Copy `.env.example` to `.env` and review the settings:
   ```bash
   cp .env.example .env
   ```
   Key variables in `.env`:
   - `DATABASE_URL="sqlite:///./wpscout.db"` (default local SQLite database)
   - `JWT_SECRET_KEY`: Random secret string for signing authentication tokens
   - `INITIAL_ADMIN_USERNAME`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`: Initial administrator bootstrap credentials created on first launch.

5. Launch the FastAPI server:
   ```bash
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8005 --reload
   ```
   On startup, the backend automatically creates all database tables, initializes default settings, and seeds baseline domain intelligence records.
   - Health check endpoint: `http://127.0.0.1:8005/api/health`
   - Interactive OpenAPI Docs: `http://127.0.0.1:8005/docs`

---

## 3. Frontend Setup

1. Open a second terminal and navigate to the frontend directory:
   ```bash
   cd product_1slabs/WPScout/frontend
   ```

2. Install Node.js packages:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The Vite server runs on **http://localhost:5175** and automatically proxies `/api/*` requests to `http://127.0.0.1:8005`.

4. To build the production frontend bundle:
   ```bash
   npm run build
   ```
   The static production assets will be output to `product_1slabs/WPScout/frontend/dist/`.

