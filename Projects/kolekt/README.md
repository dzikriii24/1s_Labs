# KOLEKT — Modern Digital Product Catalog

Powered by **1sLabs** · Live at `https://kolekt.1slabs.my.id/`

## Architecture
- **Frontend**: React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + React Router v7 (`frontend/`)
- **Backend API**: PHP 8.2 PDO read-only catalog API (`api/index.php` + `api/config/database.php`)
- **Database**: MySQL (`u1zh8984_s32_kolekt`) — universal product catalog schema (`database/schema.sql`, `database/seed.sql`)
- **Hosting**: cPanel Apache/LiteSpeed (`public_html/kolekt.1slabs.my.id` + `.htaccess`)

## Adding Verified Products
Use `database/add_jersey_template.sql` to insert verified product records with authorized imagery, source provenance metadata (`source_url`, `source_platform`, `attribution`, `permission_status`), dynamic attributes, and variants.

