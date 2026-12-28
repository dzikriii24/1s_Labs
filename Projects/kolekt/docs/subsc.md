
# KOLEKT by 1sLabs — Product Landing Page & Pricing

## 1. Project Overview

We are continuing the development of KOLEKT, a universal digital product catalog CMS developed by 1sLabs.

The existing public catalog website and admin dashboard have already been implemented and are working well.

Now, we want to create a dedicated **product marketing and sales landing page** for KOLEKT.

This landing page will be used to introduce, promote, and sell KOLEKT to potential customers.

KOLEKT is a ready-to-use digital product catalog solution for businesses, brands, stores, distributors, resellers, and individuals who want to showcase their products professionally without having to build a website from scratch.

KOLEKT is not limited to football jerseys.

It can be used for:

- Fashion and clothing.
- Perfumes and fragrances.
- Skincare and beauty products.
- Shoes and accessories.
- Electronics and gadgets.
- Furniture and home decor.
- Food and beverages.
- Automotive products.
- Sports equipment.
- Digital products.
- Wholesale and retail businesses.
- Other product-based businesses.

The main selling point is that customers can manage their entire catalog independently through an integrated admin CMS.

**Important:**

- Do not redesign the existing public catalog.
- Do not redesign the existing admin dashboard.
- Do not break existing routes or functionality.
- Build a new dedicated marketing landing page.
- Inspect the existing project structure before implementation.
- Reuse the existing technology stack and design system.
- Use real features from the existing application.
- Do not advertise features that have not been implemented.

---

## 2. Product Branding

### Product name

KOLEKT

### Brand

By 1sLabs

### Product positioning

Universal Product Catalog CMS

### Suggested tagline

**Katalog digital profesional, siap pakai untuk bisnismu.**

Alternative supporting copy:

"Kelola seluruh produk bisnismu dalam satu website katalog yang modern, fleksibel, dan mudah digunakan."

The branding should communicate:

- Professional.
- Reliable.
- Modern.
- Elegant.
- Easy to use.
- Flexible.
- Affordable.
- Ready to use.
- Business-oriented.

KOLEKT should feel like a real digital product, not just a generic website development service.

---

## 3. Design Direction

Follow the existing 1sLabs design standards.

### Visual style

- Minimalist.
- Elegant.
- Premium.
- Clean.
- Modern.
- Professional.
- Spacious.
- Consistent.
- Responsive.

### Typography

Use **Inter** as the primary font throughout the landing page.

### Color palette

Use a restrained visual palette consistent with the existing 1sLabs branding.

Suggested direction:

- White background.
- Soft neutral gray backgrounds.
- Dark charcoal typography.
- Subtle blue accent.
- Light gray borders.
- Muted secondary text.

Use the actual 1sLabs brand colors if they already exist in the project.

### Avoid AI-generated design patterns

Do not use:

- Excessive gradients.
- Excessive glassmorphism.
- Random floating shapes.
- Unnecessary glowing effects.
- Excessive rounded cards.
- Too many badges.
- Oversized headings.
- Overly decorative illustrations.
- Generic AI-generated stock imagery.
- Fake testimonials.
- Fake customer statistics.
- Fake trust indicators.
- Excessive animations.
- Repetitive card layouts for every section.
- Unnecessary English marketing buzzwords.

The website should look like a professionally designed SaaS product.

Take inspiration from the visual simplicity and product presentation of modern software companies such as Linear, Vercel, Stripe, and Framer, while maintaining the unique 1sLabs identity.

Do not directly copy their designs.

---

## 4. Landing Page Structure

Create a dedicated landing page for KOLEKT.

Suggested route:

`/`

If the root route is already used by the existing public catalog, use an appropriate dedicated route such as:

`/kolekt`

or:

`/product/kolekt`

Inspect the existing routing architecture and choose the most appropriate implementation without breaking existing pages.

The landing page should contain the following sections:

1. Navbar.
2. Hero section.
3. Product preview.
4. Product introduction.
5. Main advantages.
6. Complete feature overview.
7. Admin CMS preview.
8. Supported business categories.
9. How it works.
10. Pricing packages.
11. Package comparison.
12. Frequently asked questions.
13. Final call to action.
14. Footer.

The page should have a clear visual hierarchy and natural scrolling experience.

---

## 5. Navbar

Create a clean and elegant responsive navbar.

### Left side

- KOLEKT logo.
- Small "by 1sLabs" branding.

### Navigation menu

- Overview
- Features
- Pricing
- FAQ

### Right side

- "Coba Demo" button.
- "Hubungi Kami" primary button.

### Navbar behavior

- Sticky navbar.
- Subtle border.
- Smooth anchor scrolling.
- Responsive mobile navigation.
- Active section indicator where appropriate.
- No unnecessary visual clutter.

The primary contact button must open the official 1sLabs WhatsApp contact.

Inspect the existing project configuration or official 1sLabs website to obtain the correct contact number.

Do not invent a phone number.

---

## 6. Hero Section

The hero section must immediately communicate what KOLEKT does.

### Suggested content

Small product label:

KOLEKT by 1sLabs

Main headline:

**Website katalog produk profesional, siap digunakan.**

Supporting description:

"Bangun katalog digital bisnismu tanpa perlu membuat website dari awal. KOLEKT sudah dilengkapi admin CMS, manajemen produk, kategori, branding, domain, hosting, dan maintenance."

Primary CTA:

"Lihat Paket"

Secondary CTA:

"Coba Demo"

Additional supporting information:

"Mulai dari Rp75.000/bulan"

Use the pricing information naturally without making the hero feel like a promotional banner.

### Hero layout

Use a premium two-column layout on desktop.

Left:

- Product identity.
- Headline.
- Supporting description.
- CTA buttons.
- Starting price.

Right:

- Real KOLEKT public website preview.
- Admin dashboard preview.
- Carefully composed product screenshots.

The preview should use the actual existing application whenever possible.

Do not use unrelated mockups or fake dashboard screenshots.

On mobile:

- Stack the content vertically.
- Keep the headline readable.
- Maintain comfortable spacing.
- Ensure the CTA buttons remain accessible.

---

## 7. Interactive Product Preview

Create a dedicated product showcase section.

The purpose is to show potential customers what they will actually receive.

### Preview tabs

- Public Catalog
- Admin Dashboard
- Product Management
- Website Customization

When a tab is selected, display the corresponding real product screenshot or application preview.

Use actual KOLEKT pages and components.

### Public catalog preview

Show:

- Website navbar.
- Banner.
- Product listing.
- Categories.
- Brands.
- Product details.
- Search functionality.

### Admin dashboard preview

Show:

- Dashboard overview.
- Product management.
- Category management.
- Website settings.
- Theme customization.
- Homepage section management.

### Important

- Do not expose private administrative information.
- Do not expose database credentials.
- Do not expose real customer information.
- Do not fabricate application features.
- Use sanitized screenshots or a safe demo environment.

If screenshots are not available, inspect the application and generate accurate screenshots from the existing pages.

---

## 8. Demo Access

Customers must be able to try KOLEKT before purchasing.

### Demo credentials

Email:

`demo@1slabs.my.id`

Password:

`demo1234`

### Demo section content

Title:

**Coba KOLEKT secara langsung**

Description:

"Jelajahi tampilan katalog dan dashboard admin KOLEKT. Coba bagaimana produk, kategori, dan tampilan website dapat dikelola melalui CMS."

Display the demo credentials clearly in a clean, compact layout.

Provide:

- Copy email button.
- Copy password button.
- Open demo button.

Use the actual existing demo login URL from the project.

Do not invent a demo URL.

The demo should open in a new tab.

### Demo requirements

- Use the dedicated demo account.
- Ensure demo access does not provide access to sensitive production data.
- Do not allow demo users to permanently modify production content.
- If the existing demo environment has restrictions, communicate them clearly.
- Do not change existing production authentication without a valid reason.

---

## 9. Product Introduction

### Section title

**Satu platform untuk seluruh kebutuhan katalog produk.**

Explain that KOLEKT is a complete catalog management solution that allows businesses to create and maintain a professional product catalog independently.

Suggested description:

"KOLEKT membantu bisnis menampilkan produk secara terstruktur melalui website katalog yang mudah dikelola. Mulai dari menambahkan produk, mengatur kategori, mengganti banner, hingga menyesuaikan tampilan website, semuanya dapat dilakukan melalui dashboard admin tanpa perlu mengubah source code."

Highlight the main benefits:

### Ready to use

Website sudah disiapkan dan dikonfigurasi oleh tim 1sLabs sehingga pelanggan tidak perlu melakukan setup teknis sendiri.

### Unlimited product catalog

Tambahkan dan kelola produk tanpa batas jumlah produk yang ditentukan oleh paket.

### Fully customizable CMS

Kelola tampilan, konten, kategori, navigasi, dan section website melalui dashboard admin.

### Domain and hosting included

Paket sudah mencakup domain dan hosting sesuai ketentuan layanan.

### Free maintenance

Pemeliharaan website ditangani oleh tim 1sLabs sesuai periode paket.

### Feature updates

Pelanggan mendapatkan jatah penambahan fitur baru sesuai paket yang dipilih.

Use a clean layout with concise explanations.

---

## 10. Complete Feature Section

This section is extremely important.

Do not only display feature names.

Explain each feature clearly so that non-technical business owners can understand its benefits.

Use a combination of feature groups, product screenshots, and concise descriptions.

Avoid displaying dozens of identical cards.

### A. Product Management

Explain that customers can manage their product catalog independently.

Features include, if supported by the existing application:

- Add products.
- Edit products.
- Delete products.
- Publish and unpublish products.
- Product descriptions.
- Product images.
- Multiple product images.
- Product pricing.
- Product availability.
- Product attributes.
- Product variants.
- Featured products.
- Product status.
- Product search.
- Product filtering.

Suggested copy:

"Kelola seluruh produk melalui dashboard admin. Tambahkan foto, deskripsi, harga, kategori, dan informasi produk tanpa perlu mengedit kode website."

### B. Unlimited Product Catalog

Explain:

"Paket KOLEKT tidak membatasi jumlah produk berdasarkan paket. Pelanggan dapat menambahkan produk baru sesuai kebutuhan katalog bisnisnya."

Do not confuse unlimited product entries with unlimited server storage or bandwidth.

If technical hosting limits apply, communicate them separately and accurately.

### C. Dynamic Category Management

Explain:

"Kelompokkan produk berdasarkan kategori dan subkategori agar pengunjung lebih mudah menemukan produk yang mereka cari."

Examples:

- Fashion → Jersey → Retro.
- Beauty → Perfume → Eau de Parfum.
- Electronics → Laptop → Gaming.

Features:

- Create categories.
- Create subcategories.
- Category images.
- Category descriptions.
- Category ordering.
- Category visibility.

### D. Brand Management

Explain:

"Tampilkan berbagai merek produk dalam satu katalog dengan halaman dan identitas brand masing-masing."

Features:

- Brand name.
- Brand logo.
- Brand description.
- Brand collection.
- Brand-specific product listing.

### E. Collection Management

Explain:

"Kelompokkan produk berdasarkan koleksi, seri, tema, atau pengelompokan khusus sesuai kebutuhan bisnis."

Examples:

- New Arrivals.
- Premium Collection.
- Summer Collection.
- Limited Edition.
- Best Sellers.

Collections must remain general-purpose and not be restricted to football clubs.

### F. Dynamic Product Attributes

Explain:

"Setiap jenis produk memiliki spesifikasi yang berbeda. KOLEKT memungkinkan admin mengatur atribut produk secara fleksibel sesuai kategori."

Examples:

Fashion:

- Size.
- Color.
- Material.

Perfume:

- Volume.
- Fragrance notes.
- Concentration.

Electronics:

- Processor.
- RAM.
- Storage.

Customers should understand that they can configure product information without modifying the application.

### G. Product Variants

Explain:

"Kelola variasi produk seperti ukuran, warna, kapasitas, atau pilihan lainnya dalam satu produk."

Only include this feature if it is already implemented.

### H. Website Theme Customization

Explain:

"Sesuaikan identitas visual website dengan karakter bisnis melalui pengaturan tema di dashboard admin."

Features may include:

- Primary color.
- Secondary color.
- Accent color.
- Background color.
- Typography.
- Website logo.
- Favicon.
- Product card appearance.
- Layout settings.
- Border radius.
- Section spacing.

Only advertise settings that are actually available.

### I. Homepage Section Management

Explain:

"Atur isi halaman utama sesuai kebutuhan bisnis. Admin dapat menentukan section yang ditampilkan, mengganti judul, mengatur urutan, serta mengaktifkan atau menonaktifkan section."

Examples:

- Hero banner.
- Featured products.
- Categories.
- Brands.
- Collections.
- Latest products.
- Promotional banners.

### J. Banner Management

Explain:

"Perbarui banner promosi, informasi produk terbaru, dan campaign bisnis melalui dashboard admin."

Features:

- Upload banner.
- Change banner image.
- Banner title.
- Banner description.
- Banner link.
- Banner visibility.
- Banner ordering.
- Desktop and mobile banners, if supported.

### K. Navigation Management

Explain:

"Atur menu navigasi website, termasuk nama menu, tujuan link, urutan, dan visibilitasnya."

Features:

- Add menu.
- Edit menu.
- Reorder menu.
- Enable or disable menu.
- Internal links.
- External links.
- Dropdown navigation, if supported.

### L. Website Identity Management

Explain:

"Gunakan identitas bisnis sendiri dengan mengatur nama website, logo, favicon, deskripsi, dan informasi kontak."

Features:

- Website name.
- Website logo.
- Favicon.
- Website description.
- Contact information.
- Social media links.
- Footer content.

### M. Search and Filter

Explain:

"Pengunjung dapat mencari produk berdasarkan nama dan mempersempit hasil pencarian menggunakan kategori, brand, atau atribut yang tersedia."

Features:

- Product search.
- Category filters.
- Brand filters.
- Dynamic attribute filters.
- Product sorting.

### N. Responsive Website

Explain:

"Website katalog dapat diakses dengan nyaman melalui komputer, tablet, dan smartphone."

Show actual responsive previews of KOLEKT.

### O. Media Library

Explain:

"Kelola gambar produk, banner, logo, dan aset website melalui media library yang terpusat."

Include available media management features.

### P. SEO Management

Explain:

"Atur metadata halaman dan informasi produk agar website lebih mudah dipahami oleh mesin pencari."

Features may include:

- SEO title.
- Meta description.
- Open Graph image.
- Product metadata.
- Sitemap.
- Search-friendly URLs.

Do not guarantee search engine rankings.

### Q. Admin CMS

Explain:

"Dashboard admin menyediakan satu tempat untuk mengelola seluruh konten dan pengaturan website katalog."

Features:

- Admin login.
- Dashboard overview.
- Product management.
- Category management.
- Brand management.
- Collection management.
- Content management.
- Website settings.
- Theme settings.
- Feature visibility.
- Admin account management, if supported.

### R. Feature Visibility Control

Explain:

"Admin dapat mengaktifkan atau menonaktifkan fitur dan section tertentu sesuai kebutuhan bisnis."

Examples:

- Hide product prices.
- Hide product availability.
- Disable homepage sections.
- Hide navigation menus.
- Disable product filters.
- Disable selected public pages.

Only list supported functionality.

### S. Contact and WhatsApp Integration

Explain:

"Hubungkan katalog dengan WhatsApp bisnis agar calon pelanggan dapat langsung menghubungi penjual."

Features:

- WhatsApp contact button.
- Configurable WhatsApp number.
- Custom contact message.
- Product inquiry button, if supported.
- Contact page.
- Social media links.

Do not describe KOLEKT as a full e-commerce checkout platform unless checkout functionality actually exists.

### T. Domain, Hosting and Maintenance

Explain:

"Pelanggan tidak perlu mengurus instalasi awal, konfigurasi server, atau setup website secara mandiri. Tim 1sLabs membantu menyiapkan website hingga siap digunakan."

Include:

- Domain.
- Hosting.
- Initial website setup.
- Website configuration.
- Deployment.
- Maintenance.
- Technical support according to service terms.

Clearly distinguish maintenance from new feature development.

---

## 11. Admin CMS Showcase

Create a dedicated section to demonstrate the ease of managing KOLEKT.

### Title

**Kelola website sendiri, tanpa perlu coding.**

### Description

"Semua pengaturan utama website tersedia melalui dashboard admin yang sederhana dan mudah digunakan."

Show actual screenshots of:

- Dashboard overview.
- Product management.
- Product creation form.
- Category management.
- Brand management.
- Collection management.
- Theme customization.
- Homepage section management.
- Navigation settings.
- Website settings.

Use a clean tabbed interface or product screenshot carousel.

Do not use fake screenshots.

If possible, include a before-and-after example of changing a website theme or homepage section using the admin dashboard.

---

## 12. Supported Business Categories

### Section title

**Cocok untuk berbagai jenis bisnis.**

### Supporting text

"KOLEKT dirancang sebagai katalog universal yang dapat disesuaikan dengan berbagai jenis produk dan kebutuhan usaha."

Display examples:

- Fashion & Apparel.
- Perfume & Fragrance.
- Beauty & Skincare.
- Electronics & Gadgets.
- Shoes & Accessories.
- Furniture & Home Living.
- Food & Beverage.
- Automotive.
- Sports Equipment.
- Digital Products.
- Wholesale & Distribution.
- Other Product Businesses.

Use tasteful visual representations or relevant product imagery.

Do not make the entire landing page look like a football jersey website.

Football jerseys are only one example of a supported product category.

---

## 13. How It Works

### Section title

**Dari pemesanan hingga website siap digunakan.**

Present the process in four simple steps.

### Step 1 — Pilih Paket

"Pilih paket KOLEKT yang sesuai dengan kebutuhan bisnis."

### Step 2 — Hubungi 1sLabs

"Hubungi tim 1sLabs melalui WhatsApp untuk konsultasi dan proses pemesanan."

### Step 3 — Website Disiapkan

"Tim 1sLabs membantu proses setup domain, hosting, branding, dan konfigurasi awal website."

### Step 4 — Kelola Katalog

"Setelah website siap, pelanggan dapat login ke dashboard admin dan mulai mengelola katalog secara mandiri."

Use a simple horizontal step layout on desktop and vertical layout on mobile.

Do not promise a specific setup duration unless it has been confirmed.

---

## 14. Pricing Packages

This is one of the most important sections.

Create a premium, transparent, and easy-to-understand pricing section.

### Section title

**Pilih paket KOLEKT yang sesuai.**

### Supporting text

"Semua paket sudah termasuk website katalog siap pakai, domain, hosting, dan maintenance."

Display three pricing packages.

### Package 1 — Monthly

**Rp75.000 / bulan**

Suitable for businesses that want to start with a smaller monthly commitment.

Included:

- KOLEKT website catalog.
- Initial website setup.
- Ready-to-use admin CMS.
- Domain.
- Hosting.
- Unlimited product catalog.
- Product management.
- Category management.
- Brand management.
- Collection management.
- Website customization.
- Free maintenance during active subscription.
- 2x new feature updates.

CTA:

**Pilih Paket Bulanan**

The CTA must open WhatsApp with a prefilled message indicating interest in the monthly package.

### Package 2 — Annual

**Rp750.000 / tahun**

Suitable for businesses that want a more economical annual subscription.

Included:

- KOLEKT website catalog.
- Initial website setup.
- Ready-to-use admin CMS.
- Domain.
- Hosting.
- Unlimited product catalog.
- Product management.
- Category management.
- Brand management.
- Collection management.
- Website customization.
- Free maintenance during active subscription.
- 4x new feature updates.

CTA:

**Pilih Paket Tahunan**

Add a subtle "Recommended" label if appropriate.

Do not use fake popularity claims such as "Most Purchased" unless supported by actual sales data.

### Package 3 — Lifetime

**Rp2.600.000 / lifetime**

Suitable for businesses that want a long-term catalog solution with a one-time product purchase.

Included:

- KOLEKT website catalog.
- Initial website setup.
- Ready-to-use admin CMS.
- Domain.
- Hosting.
- Unlimited product catalog.
- Product management.
- Category management.
- Brand management.
- Collection management.
- Website customization.
- Free lifetime maintenance.
- 4x new feature updates.

CTA:

**Pilih Paket Lifetime**

### Important pricing rules

Use the exact prices provided:

- Monthly: Rp75.000.
- Annual: Rp750.000.
- Lifetime: Rp2.600.000.

Do not change these prices.

All packages include the same core KOLEKT functionality unless explicitly configured otherwise.

The main differences are:

- Payment period.
- Maintenance duration.
- Number of new feature updates.

### Feature update explanation

Clearly explain that "new feature updates" refer to requests for additional functionality beyond the existing standard KOLEKT features.

They are different from regular maintenance.

Suggested explanation:

"Update fitur merupakan kesempatan untuk mengajukan penambahan fitur baru sesuai kebutuhan bisnis. Detail dan ruang lingkup pengembangan akan dikonsultasikan bersama tim 1sLabs."

Do not promise unlimited custom development.

Do not automatically reset feature update quotas unless the business owner has confirmed that policy.

### Maintenance explanation

Maintenance refers to maintaining the existing website and its standard functionality.

Suggested explanation:

"Maintenance mencakup pemeliharaan website dan penanganan kendala pada fitur yang sudah tersedia."

For lifetime maintenance, clearly distinguish it from the four included feature development requests.

### Domain and hosting terms

All three packages include domain and hosting.

However, do not invent renewal terms, premium domain coverage, hosting limits, or lifetime infrastructure commitments.

Prepare a configurable terms section so that the 1sLabs administrator can define:

- Included domain extensions.
- Domain registration duration.
- Domain renewal policy.
- Hosting duration.
- Hosting resource limits.
- Lifetime service conditions.
- Additional development terms.

Do not publish unsupported promises regarding permanent domain ownership or unlimited hosting resources.

---

## 15. Pricing Presentation

The pricing section should look premium and professional.

### Desktop

Display three pricing cards side by side.

Each card should contain:

- Package name.
- Price.
- Billing period.
- Short description.
- Feature list.
- Maintenance information.
- Feature update quota.
- CTA button.

Use subtle borders and restrained accent colors.

Avoid excessive gradients and oversized pricing typography.

### Mobile

Stack the pricing cards vertically.

Ensure:

- Prices are easy to read.
- Features are not truncated.
- CTA buttons are full width.
- No horizontal overflow.

### Annual savings

The annual package costs Rp750.000 compared with Rp900.000 for 12 monthly payments.

The annual package therefore saves Rp150.000 per year compared with monthly billing.

This may be displayed as:

"Hemat Rp150.000 per tahun dibandingkan paket bulanan."

Do not display misleading lifetime savings claims.

---

## 16. Package Comparison

Create a comparison table below the pricing cards.

| Feature               | Monthly             | Annual              | Lifetime    |
| --------------------- | ------------------- | ------------------- | ----------- |
| Price                 | Rp75.000            | Rp750.000           | Rp2.600.000 |
| Billing               | Monthly             | Annual              | One-time    |
| Website setup         | Included            | Included            | Included    |
| Domain                | Included            | Included            | Included    |
| Hosting               | Included            | Included            | Included    |
| Unlimited products    | Yes                 | Yes                 | Yes         |
| Admin CMS             | Yes                 | Yes                 | Yes         |
| Theme customization   | Yes                 | Yes                 | Yes         |
| Product management    | Yes                 | Yes                 | Yes         |
| Category management   | Yes                 | Yes                 | Yes         |
| Brand management      | Yes                 | Yes                 | Yes         |
| Collection management | Yes                 | Yes                 | Yes         |
| Maintenance           | Active subscription | Active subscription | Lifetime    |
| New feature updates   | 2x                  | 4x                  | 4x          |

Use responsive table behavior on mobile.

Do not add unsupported features.

---

## 17. WhatsApp CTA Integration

All purchase-related CTA buttons must direct customers to the official 1sLabs WhatsApp number.

Inspect the existing project configuration and official 1sLabs contact information.

Do not hardcode an unverified phone number.

Prefer a centralized configuration value:

`NEXT_PUBLIC_WHATSAPP_NUMBER`

or the equivalent environment variable appropriate to the existing stack.

### General inquiry message

"Halo 1sLabs, saya tertarik dengan produk KOLEKT dan ingin mengetahui lebih lanjut mengenai website katalog produk."

### Monthly package message

"Halo 1sLabs, saya tertarik memesan KOLEKT Paket Bulanan Rp75.000/bulan. Mohon informasi mengenai proses pemesanan dan setup website."

### Annual package message

"Halo 1sLabs, saya tertarik memesan KOLEKT Paket Tahunan Rp750.000/tahun. Mohon informasi mengenai proses pemesanan dan setup website."

### Lifetime package message

"Halo 1sLabs, saya tertarik memesan KOLEKT Paket Lifetime Rp2.600.000. Mohon informasi mengenai proses pemesanan dan setup website."

Use properly encoded WhatsApp URLs.

Open WhatsApp in a new tab.

Do not create a payment gateway or checkout system in this phase.

The sales process should go through WhatsApp consultation with 1sLabs.

---

## 18. Frequently Asked Questions

Create an elegant FAQ section using an accordion.

Include the following questions and answers.

### Apa itu KOLEKT?

KOLEKT adalah platform website katalog produk yang dilengkapi dashboard admin CMS untuk mengelola produk, kategori, brand, konten, dan tampilan website secara mandiri.

### Apakah KOLEKT hanya untuk katalog jersey?

Tidak. KOLEKT dapat digunakan untuk berbagai jenis produk seperti fashion, parfum, elektronik, skincare, furniture, dan produk bisnis lainnya.

### Apakah website sudah siap digunakan?

Ya. Tim 1sLabs membantu proses setup awal hingga website siap digunakan sesuai konfigurasi yang disepakati.

### Apakah domain dan hosting sudah termasuk?

Ya, domain dan hosting sudah termasuk dalam paket. Ketentuan domain dan hosting mengikuti layanan yang disepakati bersama tim 1sLabs.

### Apakah saya bisa menambahkan produk sendiri?

Ya. Produk dapat ditambahkan, diedit, dan dikelola melalui dashboard admin tanpa perlu coding.

### Apakah jumlah produk dibatasi?

Tidak ada batas jumlah produk berdasarkan paket KOLEKT. Penggunaan penyimpanan dan sumber daya hosting tetap mengikuti ketentuan layanan.

### Apakah saya bisa mengubah desain website?

Ya. Admin dapat mengatur tema, warna, logo, banner, section, navigasi, dan pengaturan tampilan yang tersedia melalui CMS.

### Apakah saya harus bisa coding?

Tidak. KOLEKT dirancang agar pemilik bisnis dapat mengelola katalog melalui dashboard admin.

### Apakah website bisa diakses melalui HP?

Ya. Website dirancang responsif untuk desktop, tablet, dan smartphone.

### Apakah tersedia maintenance?

Ya. Seluruh paket sudah termasuk maintenance sesuai periode paket. Paket lifetime mendapatkan maintenance lifetime sesuai ketentuan layanan.

### Apa yang dimaksud dengan update fitur?

Update fitur adalah kesempatan untuk mengajukan penambahan fungsi baru di luar fitur standar yang sudah tersedia. Ruang lingkup pengembangan dikonsultasikan bersama tim 1sLabs.

### Apakah bisa mencoba demo terlebih dahulu?

Ya. Pengunjung dapat mencoba demo KOLEKT melalui halaman demo yang tersedia.

### Apakah bisa menggunakan domain bisnis sendiri?

Konsultasikan kebutuhan domain dengan tim 1sLabs sebelum pemesanan agar konfigurasi domain dapat disesuaikan.

### Bagaimana cara memesan KOLEKT?

Pilih paket yang diinginkan, kemudian hubungi tim 1sLabs melalui WhatsApp untuk melanjutkan proses pemesanan.

---

## 19. Final Call to Action

Create a strong but elegant closing section.

### Headline

**Siap memiliki katalog digital untuk bisnismu?**

### Description

"Mulai gunakan KOLEKT dan kelola katalog produkmu sendiri dengan website yang profesional, fleksibel, dan siap digunakan."

Primary CTA:

**Hubungi 1sLabs**

Secondary CTA:

**Coba Demo**

Additional text:

"Mulai dari Rp75.000/bulan."

Use a refined background that matches the 1sLabs visual identity.

Do not use excessive gradients or decorative elements.

---

## 20. Footer

Create a professional footer.

### Product information

KOLEKT

Universal Product Catalog CMS by 1sLabs.

### Product links

- Overview.
- Features.
- Pricing.
- Demo.
- FAQ.

### Company links

- 1sLabs Website.
- Contact 1sLabs.
- WhatsApp.

### Branding

Powered by 1sLabs.

Use the actual official 1sLabs website:

`https://1slabs.my.id`

Use verified contact information from the existing project or official company configuration.

Do not invent social media links.

---

## 21. Content Language

The entire marketing landing page must use natural Indonesian.

The target audience consists of business owners and non-technical customers.

Use clear, professional, approachable language.

Avoid:

- Excessive technical terminology.
- Overly formal language.
- Generic AI marketing copy.
- Unnecessary English sentences.
- Exaggerated claims.
- Fake urgency.
- Fake discounts.
- Fake testimonials.
- Fake customer numbers.

Explain technical features in terms of practical business benefits.

For example:

Bad:

"Empower your business with our revolutionary dynamic CMS ecosystem."

Good:

"Kelola produk, kategori, banner, dan tampilan website sendiri melalui dashboard admin."

Keep the writing natural and credible.

---

## 22. Dynamic Marketing Content

Where practical, make the marketing landing page content configurable.

Avoid hardcoding important business information throughout multiple components.

Centralize:

- Product name.
- Product tagline.
- Product description.
- Pricing packages.
- Package features.
- Maintenance terms.
- Feature update quotas.
- Demo URL.
- Demo credentials.
- WhatsApp number.
- CTA messages.
- FAQ content.
- Company information.

Use the existing CMS or configuration architecture where appropriate.

Do not create an unnecessarily complex second CMS if the existing admin can support these settings.

If a new configuration module is needed, keep it separate from the customer catalog settings.

Changing marketing content must not accidentally change the customer's public catalog content.

---

## 23. SEO Requirements

Optimize the KOLEKT marketing landing page for relevant search queries.

Suggested keywords:

- Website katalog produk.
- Jasa website katalog.
- Katalog produk online.
- Website katalog siap pakai.
- CMS katalog produk.
- Website katalog bisnis.
- Website katalog UMKM.
- Katalog digital.
- Website katalog dengan admin.
- Website katalog murah.

Suggested page title:

"KOLEKT — Website Katalog Produk Siap Pakai | 1sLabs"

Suggested meta description:

"KOLEKT by 1sLabs adalah website katalog produk siap pakai dengan admin CMS, domain, hosting, unlimited produk, dan maintenance. Mulai Rp75.000 per bulan."

Implement:

- SEO title.
- Meta description.
- Open Graph metadata.
- Social sharing image.
- Canonical URL.
- Semantic HTML.
- Proper heading hierarchy.
- Image alt text.
- Product structured data where appropriate.
- FAQ structured data only when valid and supported.

Do not create fake reviews or aggregate ratings.

---

## 24. Responsive Design

The landing page must work properly on:

- Desktop.
- Laptop.
- Tablet.
- Smartphone.

Pay special attention to:

- Navbar.
- Hero section.
- Product screenshots.
- Feature sections.
- Pricing cards.
- Comparison table.
- FAQ.
- WhatsApp CTA.
- Footer.

Avoid:

- Horizontal overflow.
- Tiny text.
- Cropped screenshots.
- Overlapping elements.
- Excessive mobile spacing.
- Oversized headings on mobile.

The mobile experience must feel as polished as the desktop version.

---

## 25. Performance

Optimize the landing page for fast loading.

Implement:

- Optimized image formats.
- Responsive images.
- Lazy loading for below-the-fold content.
- Proper image dimensions.
- Minimal JavaScript.
- Efficient component rendering.
- Optimized font loading.
- Smooth but lightweight transitions.
- Reduced motion support.

Avoid loading the entire admin dashboard application just to display marketing screenshots.

Use static screenshots where appropriate.

---

## 26. Implementation Requirements

Before implementation:

1. Inspect the existing KOLEKT repository.
2. Identify the framework and routing structure.
3. Inspect existing public pages.
4. Inspect existing admin features.
5. Identify reusable components.
6. Identify existing brand assets.
7. Verify the actual implemented features.
8. Identify the demo login route.
9. Identify the official 1sLabs contact configuration.
10. Review existing environment configuration.

Then implement the landing page using the existing stack.

Do not replace the existing framework.

Do not modify database credentials.

Do not expose environment secrets.

Do not remove existing functionality.

Do not insert fake production data.

Do not create placeholder buttons.

Every visible CTA must work.

---

## 27. Suggested Component Structure

Adapt this structure to the existing project architecture.

- KolektLandingPage
- MarketingNavbar
- HeroSection
- ProductPreview
- DemoAccessSection
- ProductIntroduction
- BenefitsSection
- FeatureOverview
- FeatureDetailSection
- AdminPreview
- SupportedIndustries
- HowItWorks
- PricingSection
- PricingCard
- PackageComparison
- FAQSection
- FinalCTA
- MarketingFooter
- WhatsAppButton

Use reusable components and centralized content configuration.

Do not over-engineer the implementation.

---

## 28. Final Acceptance Criteria

The implementation is complete only when:

- KOLEKT has a dedicated marketing landing page.
- The landing page follows 1sLabs branding.
- Inter is used as the primary font.
- The design is elegant, minimal, and professional.
- The product is clearly explained.
- All existing features are accurately presented.
- Feature descriptions are understandable to non-technical customers.
- Real product previews are available.
- Demo access works.
- Demo credentials can be copied.
- All three pricing packages are displayed correctly.
- Monthly package is Rp75.000.
- Annual package is Rp750.000.
- Lifetime package is Rp2.600.000.
- Monthly package includes 2x feature updates.
- Annual package includes 4x feature updates.
- Lifetime package includes 4x feature updates.
- Lifetime maintenance is clearly presented.
- Domain and hosting inclusions are clearly presented.
- Package comparison is available.
- All purchase CTAs open the official 1sLabs WhatsApp.
- WhatsApp messages include the selected package.
- FAQ works correctly.
- The page is responsive.
- Existing catalog pages remain functional.
- Existing admin pages remain functional.
- No production data is lost.
- No fake features are advertised.
- No placeholder links remain.
- SEO metadata is implemented.
- The website is ready for production deployment.

---

## 29. Final Instructions to the AI Agent

Build this landing page as a real commercial product website.

Do not treat it as a generic SaaS landing page template.

KOLEKT is a product owned by 1sLabs, and the landing page must communicate its actual value, capabilities, pricing, and service inclusions.

Prioritize clarity, credibility, product presentation, and conversion.

The customer should immediately understand:

1. What KOLEKT is.
2. Who it is for.
3. What features are included.
4. How the admin dashboard works.
5. What they receive after purchasing.
6. How much it costs.
7. How to try the demo.
8. How to order through 1sLabs.

Do not use fake social proof, fake testimonials, fabricated customer counts, or unsupported claims.

Do not advertise unfinished features.

Before finishing, provide:

- List of implemented pages.
- List of created and modified files.
- List of verified product features.
- Demo access URL.
- WhatsApp integration configuration.
- Pricing configuration location.
- SEO configuration.
- Testing results.
- Any remaining limitations.

The final result must feel like an established 1sLabs digital product, not an AI-generated landing page.
