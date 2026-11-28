# Single VPS Production Deployment Guide — WPScout by 1sLabs

This guide details deploying **WPScout by 1sLabs** on a single Linux VPS (Ubuntu 22.04 / 24.04 LTS or AlmaLinux / CloudLinux) using **MySQL / MariaDB**, **systemd** for the FastAPI backend, and **Nginx** (or LiteSpeed) as the reverse proxy and static frontend host.

---

## 1. System Packages & MySQL Database Provisioning

```bash
sudo apt update && sudo apt install -y python3 python3-venv python3-pip nodejs npm mysql-server nginx
```

Create the production MySQL database and user:

```sql
CREATE DATABASE wpscout_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'wpscout_user'@'127.0.0.1' IDENTIFIED BY 'StrongProductionPassword2026!';
GRANT ALL PRIVILEGES ON wpscout_db.* TO 'wpscout_user'@'127.0.0.1';
FLUSH PRIVILEGES;
```

---

## 2. Backend Configuration (`/opt/1slabs/wpscout/backend`)

1. Copy the project to `/opt/1slabs/wpscout`.
2. Create the virtual environment and install dependencies (`pymysql` included for MySQL):
   ```bash
   cd /opt/1slabs/wpscout/backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt pymysql
   ```

3. Configure `/opt/1slabs/wpscout/backend/.env`:
   ```ini
   APP_NAME="WPScout by 1sLabs"
   APP_ENV="production"
   APP_HOST="127.0.0.1"
   APP_PORT=8005
   DATABASE_URL="mysql+pymysql://wpscout_user:StrongProductionPassword2026!@127.0.0.1:3306/wpscout_db"
   JWT_SECRET_KEY="<generate-with-openssl-rand-hex-32>"
   INITIAL_ADMIN_EMAIL="admin@1slabs.my.id"
   INITIAL_ADMIN_USERNAME="admin"
   INITIAL_ADMIN_PASSWORD="<strong-initial-admin-password>"
   ```

4. Create `/etc/systemd/system/wpscout-backend.service`:
   ```ini
   [Unit]
   Description=WPScout by 1sLabs FastAPI Backend
   After=network.target mysql.service

   [Service]
   User=www-data
   Group=www-data
   WorkingDirectory=/opt/1slabs/wpscout/backend
   EnvironmentFile=/opt/1slabs/wpscout/backend/.env
   ExecStart=/opt/1slabs/wpscout/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8005 --workers 2
   Restart=always
   RestartSec=5

   [Install]
   WantedBy=multi-user.target
   ```

5. Enable and start the service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now wpscout-backend
   ```

---

## 3. Frontend Production Build (`/opt/1slabs/wpscout/frontend`)

```bash
cd /opt/1slabs/wpscout/frontend
npm install
npm run build
```

This outputs static assets to `/opt/1slabs/wpscout/frontend/dist`.

---

## 4. Nginx Reverse Proxy & HTTPS Setup

Create `/etc/nginx/sites-available/wpscout.1slabs.my.id`:

```nginx
server {
    listen 80;
    server_name wpscout.1slabs.my.id;

    root /opt/1slabs/wpscout/frontend/dist;
    index index.html;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Frontend SPA Routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # FastAPI Backend Reverse Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8005/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;
    }
}
```

Enable the site and provision a Let's Encrypt TLS certificate:

```bash
sudo ln -s /etc/nginx/sites-available/wpscout.1slabs.my.id /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d wpscout.1slabs.my.id
```

