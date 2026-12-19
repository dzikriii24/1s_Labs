# KOLEKT — Public Website CMS Audit & Implementation Checklist

> **Document Purpose:** Mandatory pre-implementation audit of the existing Phase 1 public website (`https://kolekt.1slabs.my.id/`), mapping every public route, component, layout, hardcoded string, design token, image asset, and SEO detail to its Phase 2 Admin Dashboard & CMS module and MySQL storage.
>
> **Core Principle:** Under the default published CMS configuration, the public website **must remain visually identical** to the approved Phase 1 build. Features intentionally removed in Phase 1 (favorites/wishlist hearts, product card badges, product attribution bar, official external reference link, and the bottom `Built by 1sLabs` homepage callout) remain **disabled (`false`) by default** in CMS feature flags and settings.

---

## 1. Existing Public Routes Inventory

| # | Route | Page Component | Hardcoded Content / Static Config Found | Required Admin Module | DB Table / Config Key | Default State | Status |
|---|---|---|---|---|---|---|---|
| 1 | `/` | `HomePage.tsx` | 8 ordered sections: Hero Banner, Featured Jerseys (`Featured Jerseys`, subtitle, `/products`, `View all products`), Explore Your Favorite Clubs (`Explore Your Favorite Clubs`, subtitle, `/clubs?type=club`, `All clubs`, 7-col grid), Popular Collections (`Popular Collections`, subtitle, `/collections`, `All collections`), Recently Added Jerseys (`Recently Added Jerseys`, subtitle, `/products?sort=newest`, `See newest`), National Teams (`National Teams`, subtitle, `/clubs?type=national_team`, `All national teams`, 9-col grid), Categories (`Categories`, subtitle, `/categories`, `All categories`), Brands & Manufacturers (`Brands & Manufacturers`, subtitle, `/brands`, `All brands`, 5-col grid); SEO title/desc | Homepage Sections (`/admin/homepage`), Banners (`/admin/banners`), Pages (`/admin/pages`), SEO (`/admin/settings/seo`) | `cms_config.homepage_sections`, `hero_banners`, `cms_config.banner_settings`, `pages(home)`, `cms_config.seo` | Exact 8 sections in order; NO bottom `Built by 1sLabs` callout | Planned |
| 2 | `/products` | `ProductsPage.tsx` | Eyebrow (`Catalog`), title (`All Products`), description, search placeholder (`Search jersey, club, or season...`), `limit=12`, grid cols (`4`), filter pills (`entity_type`, `category`, `club`, `brand`, `season`, `type`, `price`), sort options (`newest`, `price_asc`, `price_desc`, `name_asc`), price presets (`Under Rp 1.5M`, `Rp 1.5M – 2M`), pagination, empty state text | Pages (`/admin/pages`), Catalog Settings (`/admin/settings/catalog`), Product Cards (`/admin/appearance/product-cards`), Products (`/admin/products`) | `pages(products)`, `cms_config.catalog_settings`, `cms_config.product_card_settings`, `products` | `limit=12`, `columns=4`, all active filters shown | Planned |
| 3 | `/product/:slug` | `ProductDetailPage.tsx` | Breadcrumb, gallery zoom, master size chart card (`CM`/`IN`), club/brand/category links, authenticity & stock pills, price, description, variant selector, quantity stepper, `Order via WhatsApp` CTA (uses `6285156296580` fallback & Indonesian WhatsApp message template), `Share` button, `Specifications & Details` 2-col grid w/ copyable code, `Related Items` section (4 items); SEO fallback | Products (`/admin/products/:id`), Size Charts (`/admin/size-charts`), Pages (`/admin/pages` → Product Detail toggles), Contact (`/admin/settings/contact`), Features (`/admin/settings/features`) | `products`, `product_images`, `product_attributes`, `product_variants`, `size_charts`, `cms_config.product_detail_settings`, `cms_config.contact_settings`, `cms_config.features` | `show_whatsapp_button=true`, `show_share_button=true`, `show_external_cta=false`, `show_favorite_button=false`, `show_image_attribution=false`, `show_size_chart=true` | Planned |
| 4 | `/categories` | `CategoriesPage.tsx` | Eyebrow (`Browse`), title (`Categories`), description, 4-col grid, empty state, SEO | Pages (`/admin/pages`), Categories (`/admin/categories`), Features (`/admin/settings/features`) | `pages(categories)`, `categories`, `cms_config.features.categories_directory_enabled` | Enabled | Planned |
| 5 | `/category/:slug` | `CategoryDetailPage.tsx` | Breadcrumb, eyebrow (`Category`), category header, scoped search, scoped filters, product grid, pagination, empty state | Categories (`/admin/categories`), Catalog Settings (`/admin/settings/catalog`), Product Cards (`/admin/appearance/product-cards`) | `categories` (incl. `seo_title`, `seo_description`, `parent_id`), `cms_config.catalog_settings`, `cms_config.product_card_settings` | Enabled | Planned |
| 6 | `/brands` | `BrandsPage.tsx` | Eyebrow (`Directory`), title (`Brands & Stores`), description, 5-col grid, empty state, SEO | Pages (`/admin/pages`), Brands (`/admin/brands`), Features (`/admin/settings/features`) | `pages(brands)`, `brands`, `cms_config.features.brands_directory_enabled` | Enabled | Planned |
| 7 | `/brand/:slug` | `BrandDetailPage.tsx` | Breadcrumb, cover image, logo, country, description, `Official Website` external CTA, scoped search & filters, product grid, pagination | Brands (`/admin/brands`), Catalog Settings (`/admin/settings/catalog`) | `brands` (incl. `seo_title`, `seo_description`), `cms_config.catalog_settings` | Enabled | Planned |
| 8 | `/clubs` | `ClubsPage.tsx` | Eyebrow (`Directory`), title (`Clubs & National Teams`), description, smart search (`/` shortcut + Quick Jump dropdown), segmented tabs (`All`, `Football Clubs`, `National Teams`), League & searchable Country popovers, `Has Jerseys Only` toggle, Sort popover, 6-col grid | Pages (`/admin/pages`), Clubs (`/admin/clubs`), Features (`/admin/settings/features`) | `pages(clubs)`, `clubs`, `cms_config.features.clubs_directory_enabled` | Enabled | Planned |
| 9 | `/clubs/:slug` | `ClubDetailPage.tsx` | Breadcrumb, cover image, crest/flag logo, entity type/league/country meta, description, jersey count badge, scoped search & filters, product grid, pagination | Clubs (`/admin/clubs`), Catalog Settings (`/admin/settings/catalog`) | `clubs` (incl. `seo_title`, `seo_description`), `cms_config.catalog_settings` | Enabled | Planned |
| 10 | `/collections` | `CollectionsPage.tsx` | Eyebrow (`Curated`), title (`Collections`), description, 4-col grid, empty state | Pages (`/admin/pages`), Collections (`/admin/collections`), Features (`/admin/settings/features`) | `pages(collections)`, `collections` | Enabled | Planned |
| 11 | `/collections/:slug` | `CollectionDetailPage.tsx` | Breadcrumb, subtitle/eyebrow, title, description, scoped search & filters, product grid, pagination | Collections (`/admin/collections`), Catalog Settings (`/admin/settings/catalog`) | `collections`, `collection_products` | Enabled | Planned |
| 12 | `/search` | `SearchPage.tsx` | Eyebrow (`Search`), title, `SearchBar`, popular clubs & categories suggestions, grouped results (Products, Clubs, Categories, Brands), empty state | Pages (`/admin/pages`), Features (`/admin/settings/features`) | `pages(search)`, `cms_config.features.search_enabled` | Enabled | Planned |
| 13 | `/about` | `AboutPage.tsx` | Editorial hero split (badge, headline, body, 2 CTAs, `/images/banner-studio-rack.jpg`), live 4-stat strip (`/api/health`), 4 numbered `PRINCIPLES` cards, `Universal Architecture` section (6 `FUTURE_CATEGORIES` + 2 images), dark `Powered by 1sLabs` callout | Pages (`/admin/pages` → About editor + `layout_settings_json`), Features (`/admin/settings/features`) | `pages(about)`, `cms_config.features.about_page_enabled` | Enabled; exact current copy/images preserved | Planned |
| 14 | `/contact` | `ContactPage.tsx` | Badge (`Contact & Store`), headline, intro copy, 4 channel cards (WhatsApp, Email w/ copy, Instagram `@1slabs.id`, 1sLabs Website), 4 `QUICK_INQUIRY_TOPICS` WhatsApp templates, Offline Store card (`store_name`, `store_address`, `store_hours`, `store_appointment_note`, fitting note, `Book Visit` & `Open in Google Maps`), interactive grayscale Google Maps iframe (`store_map_query`) | Contact & Social (`/admin/settings/contact`), Pages (`/admin/pages`), Features (`/admin/settings/features`) | `cms_config.contact_settings`, `site_settings`, `pages(contact)`, `cms_config.features.contact_page_enabled` | Enabled; Bandung studio & WhatsApp `6285156296580` | Planned |
| 15 | `/page/:slug` *(new)* | `CustomPage.tsx` | Dynamic informational pages (FAQ, How to Order, Shipping, Privacy, Terms, etc.) rendered with sanitized safe HTML | Pages (`/admin/pages`) | `pages` | None seeded active by default (zero public visual change) | Planned |
| 16 | `*` (404) | `NotFoundPage.tsx` | `404`, `Page not found`, description, `Return to Homepage` & `Explore Clubs` buttons | Identity / Theme tokens | `cms_config.theme`, `cms_config.identity` | Enabled | Planned |

---

## 2. Shared Public Components & Layouts Audit

| Component | Hardcoded Elements Found | Configurable Via | Storage |
|---|---|---|---|
| `Layout.tsx` | `bg-white`, `text-[#171717]` | Theme & Appearance (`/admin/appearance`) | CSS vars from `cms_config.theme` |
| `Navbar.tsx` | Logo `/images/logo-kolekt.png`, height `h-16` (64px), bg `bg-white/95`, sticky, 7 hardcoded `NAV_ITEMS` (`Catalog`, `Categories`, `Collections`, `Clubs`, `Brands`, `About`, `Contact`), dropdown labels & footers, `Search catalog...` placeholder, `⌘K` shortcut | Navigation (`/admin/navigation`), Identity (`/admin/settings/identity`), Theme (`/admin/appearance`), Features (`/admin/settings/features`) | `navigation_items`, `cms_config.navbar`, `cms_config.identity`, `cms_config.theme`, `cms_config.features` |
| `MobileNavigation.tsx` | Hardcoded logo, search prompt (`Search clubs, jerseys...`), 5 accordion labels + `About` / `Contact` links | Navigation (`/admin/navigation`), Identity (`/admin/settings/identity`), Features (`/admin/settings/features`) | Same as `Navbar.tsx` |
| `SearchModal.tsx` | `QUICK_QUERIES`, placeholder, labels, recent searches in `localStorage` | Features (`search_enabled`), Navigation (`search_placeholder`), Identity | `cms_config.features`, `cms_config.navbar` |
| `HeroBanner.tsx` | `AUTO_SLIDE_INTERVAL_MS = 5000`, `lg:h-[540px]`, dark gradient scrim, left text alignment, `object-[72%_center] sm:object-[center_45%]`, fallback slide copy | Banners (`/admin/banners`), Features (`hero_banner_enabled`) | `hero_banners` (extended columns), `cms_config.banner_settings`, `cms_config.features` |
| `SectionHeader.tsx` | Heading/subtitle colors & typography, `View all` link | Homepage Sections (`/admin/homepage`), Theme (`/admin/appearance`) | `cms_config.homepage_sections`, `cms_config.theme` |
| `ProductGrid.tsx` | Default `4` columns (`grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4`) | Catalog Settings (`/admin/settings/catalog`), Theme (`/admin/appearance`) | `cms_config.catalog_settings`, `cms_config.theme` |
| `ProductCard.tsx` | `aspect-[3/4]`, `object-cover`, `rounded-xl`, border `#EAEAEA`, bg `#F8F8F8`, hover scale `1.03`, shows club/brand + season + name + price + secondary brand; **no badge**, **no heart/favorite** | Product Cards (`/admin/appearance/product-cards`), Features (`show_prices`, `show_favorites`) | `cms_config.product_card_settings`, `cms_config.features` |
| `ProductGallery.tsx` | Multi-image hover zoom (`1.85x`), counter pill, fullscreen lightbox (`1x/2x`), no attribution bar | Product Detail settings (`/admin/pages`), `product_images` | `cms_config.product_detail_settings`, `product_images` |
| `SizeChartCard.tsx` | `CM`/`IN` toggle, header label, table styling | Size Charts (`/admin/size-charts`), Product Detail settings (`show_size_chart`) | `size_charts`, `cms_config.product_detail_settings` |
| `ProductFilters.tsx` | Segmented tabs, facet popovers, price presets, sort labels, removable chips | Catalog Settings (`/admin/settings/catalog`), Features (`filters_enabled`, `sorting_enabled`) | `cms_config.catalog_settings`, `cms_config.features` |
| `ClubCard.tsx` | Crest/flag above name, `product_count` label (`jersey`/`jerseys`) | Theme tokens, Clubs (`/admin/clubs`) | `clubs`, `cms_config.theme` |
| `BrandCard.tsx` | Logo box `h-11 w-16`, fallback initials, item count | Theme tokens, Brands (`/admin/brands`) | `brands`, `cms_config.theme` |
| `CategoryCard.tsx` | `aspect-[4/3]`, item count | Theme tokens, Categories (`/admin/categories`) | `categories`, `cms_config.theme` |
| `CollectionCard.tsx` | `aspect-[4/3]`, jersey count | Theme tokens, Collections (`/admin/collections`) | `collections`, `cms_config.theme` |
| `Footer.tsx` | Logo `/images/logo-kolekt.png`, hardcoded description suffix, 3 hardcoded columns (`Explore`, `Categories`, `Platform`), hardcoded links, copyright `© {year} KOLEKT. All rights reserved.`, `Powered by 1sLabs` (`https://1slabs.my.id`) | Footer (`/admin/footer`), Identity (`/admin/settings/identity`), Contact & Social (`/admin/settings/contact`), Features (`footer_enabled`, `social_links_enabled`) | `cms_config.footer`, `navigation_items(location='footer')`, `cms_config.identity`, `cms_config.contact_settings` |
| `index.html` & `useSeo.ts` | Static `<title>`, `<meta name="description">`, OG tags, favicon `/images/favicon.png`, canonical URL, Google Font `Inter` | SEO (`/admin/settings/seo`), Identity (`/admin/settings/identity`), Theme (`/admin/appearance`) | `cms_config.seo`, `cms_config.identity`, `cms_config.theme`, dynamic `/sitemap.xml` |

---

## 3. Existing Design Tokens (Default Theme Preset: `KOLEKT Default`)

| Token | Default Value |
|---|---|
| `primary_color` | `#171717` |
| `secondary_color` | `#525252` |
| `accent_color` | `#18181B` |
| `bg_color` | `#FFFFFF` |
| `section_bg_color` | `#F8F8F8` |
| `card_bg_color` | `#FFFFFF` |
| `text_primary_color` | `#171717` |
| `text_secondary_color` | `#737373` |
| `border_color` | `#EAEAEA` |
| `navbar_bg_color` | `#FFFFFF` |
| `footer_bg_color` | `#F8F8F8` |
| `footer_text_color` | `#737373` |
| `button_bg_color` | `#171717` |
| `button_text_color` | `#FFFFFF` |
| `link_color` | `#171717` |
| `font_family` | `Inter` |
| `heading_font_family` | `Inter` |
| `body_font_size` | `14px` |
| `heading_size_scale` | `1` |
| `heading_weight` | `700` |
| `body_weight` | `400` |
| `line_height` | `1.5` |
| `max_width` | `1280px` |
| `section_spacing` | `80px` |
| `card_spacing` | `24px` |
| `card_radius` | `12px` |
| `button_radius` | `8px` |
| `image_radius` | `12px` |
| `navbar_height` | `64px` |
| `product_grid_columns` | `4` |
| `category_grid_columns` | `4` |
| `club_grid_columns` | `7` |

---

## 4. Existing Local Image Assets (Seeded into `media_assets`)

- `/images/logo-kolekt.png` (main logo)
- `/images/favicon.png` (favicon)
- `/images/banner-studio-rack.jpg` (hero banner 1 & About hero)
- `/images/hero-editorial.jpg` (hero banner 2 & OG image)
- `/images/banner-heritage.jpg` (hero banner 3 & About gallery)
- `/images/collection-home.jpg`
- `/images/collection-away.jpg`
- `/images/collection-retro.jpg`
- `/images/collection-national.jpg`
- `/images/brands/adidas.svg`
- `/images/brands/nike.svg`
- `/images/brands/puma.svg`
- `/images/brands/new-balance.svg`
- `/images/brands/erspo.webp`

*(Note: 57 official product images reside in `product_images` pointing to verified Adidas/Nike/PUMA CDNs — preserved untouched.)*

---

## 5. Existing Database Schema (12 Tables — Preserved & Extended Safely)

Existing tables kept intact: `site_settings`, `hero_banners`, `size_charts`, `categories`, `brands`, `clubs`, `collections`, `products`, `product_images`, `product_attributes`, `product_variants`, `collection_products`.

New CMS tables added in `database/cms_phase2_migration.sql`:
- `admin_users`, `admin_sessions`, `login_attempts`, `activity_logs`
- `cms_config`, `cms_revisions`
- `navigation_items`, `pages`, `media_assets`

Safe column extensions (via `information_schema` guards):
- `products`: `sku`, `short_description`, `material`, `seo_title`, `seo_description`, `status`
- `categories`: `parent_id`, `is_featured`, `seo_title`, `seo_description`
- `brands`: `seo_title`, `seo_description`
- `clubs`: `seo_title`, `seo_description`
- `hero_banners`: `mobile_image_url`, `cta_label`, `show_overlay`, `text_align`, `overlay_opacity`, `banner_height`, `image_position`, `start_date`, `end_date`

---

## 6. Security & RBAC Checklist

- [x] No hardcoded default admin password; CLI-only `database/create_admin.php` script
- [x] No public admin registration route
- [x] Password hashing with `PASSWORD_DEFAULT` / Argon2id (`password_verify`)
- [x] DB-backed opaque session tokens (`admin_sessions`, SHA-256 hash stored, `HttpOnly`, `Secure`, `SameSite=Lax` cookie)
- [x] CSRF token verified on every mutating `/api/admin/*` request (`X-CSRF-Token`)
- [x] Login rate limiting (`login_attempts`: max 5 failed attempts per IP/email in 15 min)
- [x] Server-side RBAC enforcement for `super_admin`, `administrator`, `content_editor`, `catalog_manager`
- [x] Draft / Preview / Publish isolation (public `/api/bootstrap` returns `published_json` only; `?preview=1` requires authenticated admin session)
- [x] Atomic publish transaction + `cms_revisions` snapshot + server file cache invalidation (`api/storage/cache/`)
- [x] Safe HTML sanitizer for rich text page content (strips `<script>`, event handlers, `javascript:` URLs)
- [x] Validated image uploads (MIME + `getimagesize` + extension allowlist + size limit + random filenames + `uploads/.htaccess` blocking PHP execution)
- [x] `.htaccess` blocks direct HTTP access to `api/config/`, `api/lib/`, `api/routes/`, `api/storage/`, `database/`, dotfiles, `.env`, `.sql`
- [x] Activity logging without ever logging passwords, tokens, or secrets

---

## 7. Implementation Status Tracker

- [x] Phase 1: Mandatory Public Audit (`docs/public-cms-audit.md`)
- [x] Phase 2: Database Migrations & Auth/CMS Foundation
- [x] Phase 3: Modular PHP API (Public + Admin + RBAC + Draft/Publish + Uploads + Sitemap)
- [x] Phase 4: Admin Design System & Protected Shell (`/admin`)
- [x] Phase 5: Catalog Management Modules (Products, Categories, Brands, Clubs, Collections, Size Charts, Media)
- [x] Phase 6: Website CMS Modules (Identity, Theme, Product Cards, Homepage Sections, Navigation, Banners, Pages, Footer, Contact, SEO, Features, Revisions, Security, Activity Logs)
- [x] Phase 7: Full Public Website Integration (preserving exact default visuals)
- [x] Phase 8: End-to-End Verification, Deployment & Git Push
