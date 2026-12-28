# KOLEKT by 1sLabs — Revised Product Demo Storyboard (Code-Native V2)

- **Format:** `1920 × 1080` (16:9) · `60 FPS` · `52 seconds` (`3,120 frames`)
- **Safe Area:** Strict 5% margin (`96px` horizontal, `54px` vertical) on all frames including transitions.
- **Visual Craft:** 100% code-rendered React + TypeScript + SVG UI mockups and vector product illustrations. Official KOLEKT logo (`logo-kolekt.png`) revealed directly without any card, box, or frame.

---

| Scene | Timecode | Frames | Visual Sequence & Native Components | Copy |
|---|---|---|---|---|
| **01 — Manual Ordering Problem** | `0:00 – 0:06` | `0 – 360` | `ProductCard` enters → curved `AnimatedCursor` picks Size `L` & clicks `Order via WhatsApp` → `OrderFlowConnector` draws animated SVG bezier path to `WhatsAppConversation` → typing indicator + staggered messages (*"Hi, saya mau pesan produk ini."*, *"Ukuran: L"*, *"Jumlah: 2"*, *"Apakah masih tersedia?"*) + incoming manual chat overload badges. | *"Still managing orders manually?"* |
| **02 — KOLEKT Brand Reveal** | `0:06 – 0:09` | `360 – 540` | Direct unboxed `BrandLogoReveal` (clip-path reveal + subtle scale, no "Meet KOLEKT", no box/container) + minimal tagline hold. | *"Your Product Catalog, Simplified."* |
| **03 — Product Catalog** | `0:09 – 0:17` | `540 – 1020` | `CatalogBrowser` enters with gentle perspective → staggered vector product grid → curved cursor filters `National Team Kits` → types `"Argentina"` into Search → opens Product Detail panel → selects Size `M` & clicks `Order via WhatsApp` with subtle `CameraController` push-in. | *"Showcase your products beautifully."* |
| **04 — Admin Dashboard** | `0:17 – 0:27` | `1020 – 1620` | `AdminDashboard`: Overview KPI count-up → clicks `+ Add Product` → types product details & uploads media (`0% → 100%`) → navigates `Categories` & `Collections` → clicks `Save Changes` → `Saved & Published ✓` + toast. | *"Manage everything in one place."* |
| **05 — Customization** | `0:27 – 0:37` | `1620 – 2220` | `ThemeCustomizer` split panel with real-time live catalog preview: interpolates brand color (`#171717 → #1E3A8A → #0F766E → #1E3A8A`) → edits Navigation label (`Collections → Curated Drops`) → toggles `Featured Products` OFF/ON & `Promo Strip` ON with smooth preview layout reflow. | *"Make it yours."* |
| **06 — Responsive Experience** | `0:37 – 0:46` | `2220 – 2760` | Balanced flat side-by-side Desktop `CatalogBrowser` + `MobilePreview` carrying customized `#1E3A8A` theme & consistent `KOLEKT_PRODUCTS` data → synchronized scroll → mobile detail sheet slides open. | *"One catalog. Every screen."* |
| **07 — Closing** | `0:46 – 0:52` | `2760 – 3120` | Staggered *"Create." "Manage." "Showcase."* → direct unboxed `BrandLogoReveal` → *"Powered by 1sLabs"* → `kolekt.1slabs.my.id`. | *"Create. Manage. Showcase."* / *"Powered by 1sLabs"* / `kolekt.1slabs.my.id` |
