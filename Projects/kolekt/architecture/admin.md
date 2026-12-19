
# KOLEKT — Phase 2: Admin Dashboard & Fully Configurable Catalog CMS

## 1. Project Overview

The public-facing KOLEKT catalog website has already been implemented and is visually satisfactory.

Now, we want to develop a comprehensive **Admin Dashboard and Content Management System (CMS)** that gives administrators full control over the public website.

KOLEKT should evolve into a fully configurable digital catalog platform powered by 1sLabs.

Administrators must be able to manage website content, appearance, navigation, sections, products, categories, brands, football clubs, and other public-facing elements without modifying the source code.

The main principle is:

**Everything displayed on the public website should be manageable from the admin dashboard.**

However, the existing public website must remain visually identical by default.

Do not redesign the public website.

---

## 2. Mandatory Existing Project Audit

Before implementing anything, thoroughly inspect the entire existing project.

Do not immediately start building the admin dashboard.

First, identify and understand:

- All existing public routes.
- All public-facing pages.
- All layouts and reusable components.
- Homepage sections.
- Navbar structure.
- Footer structure.
- Product listing pages.
- Product detail pages.
- Category pages.
- Brand and club pages.
- Search functionality.
- Filters and sorting.
- Banner and hero sections.
- Contact and about pages.
- Existing database schema.
- Existing API endpoints.
- Existing environment configuration.
- Existing design system.
- Existing hardcoded content.
- Existing image assets.
- Existing SEO configuration.

Create a complete inventory of public-facing features and determine which settings should be configurable through the CMS.

Every existing public page must be covered.

Do not assume that the homepage is the only configurable page.

Before implementation, create a document:

`docs/public-cms-audit.md`

The document must contain:

- Existing public page.
- Existing route.
- Existing components.
- Existing hardcoded content.
- Required admin management module.
- Database requirements.
- Implementation status.

Use this document as the implementation checklist.

---

## 3. Admin Dashboard Design

Create a dedicated admin area:

`/admin`

The admin dashboard must follow the 1sLabs design philosophy.

### Design direction

- Simple.
- Minimalist.
- Elegant.
- Professional.
- Clean.
- Modern.
- Functional.
- Consistent.
- Premium but not over-designed.

Use **Inter** as the primary font.

### Visual system

- White and neutral backgrounds.
- Subtle gray borders.
- Dark typography.
- Restrained accent colors.
- Consistent spacing.
- Clean tables.
- Minimal shadows.
- Moderate border radius.
- Clear visual hierarchy.
- Consistent iconography.

Avoid:

- Generic AI-generated dashboard designs.
- Excessive gradients.
- Excessive glassmorphism.
- Unnecessary decorative cards.
- Oversized headings.
- Too many colors.
- Excessive animations.
- Meaningless statistics.
- Cluttered interfaces.

The admin dashboard should feel like a real professional CMS, not a generic dashboard template.

### Admin layout

Use a persistent sidebar on desktop.

The layout should include:

- KOLEKT logo.
- Sidebar navigation.
- Top navigation bar.
- Breadcrumbs.
- Page title.
- Contextual actions.
- Admin profile.
- View Website button.
- Responsive mobile sidebar.

Suggested sidebar structure:

Dashboard

Content Management

- Pages
- Homepage Sections
- Navigation
- Banners
- Media Library

Catalog Management

- Products
- Categories
- Brands
- Clubs & Collections
- Product Attributes

Website Management

- Theme & Appearance
- Website Identity
- Footer
- SEO Settings
- Contact & Social Media

System

- General Settings
- Admin Account
- Activity Logs

Adjust this structure based on the actual existing project. Avoid unnecessary duplicate modules.

---

## 4. Admin Dashboard Overview

Route: `/admin`

Create a useful overview of the website using real database information.

Display:

- Total products.
- Published products.
- Draft products.
- Total categories.
- Total brands.
- Total clubs or collections.
- Active banners.
- Recently updated products.
- Recent content changes.
- Website publishing status.

Include quick actions:

- Add Product.
- Add Category.
- Add Brand.
- Add Club.
- Manage Homepage.
- Manage Navigation.
- Edit Website Theme.
- View Public Website.

Do not use fake analytics or fabricated statistics.

Only display real data available in the database.

---

## 5. Website Identity Management

Route: `/admin/settings/identity`

Administrators must be able to manage the website identity.

Settings include:

- Website name.
- Website short name.
- Website description.
- Website tagline.
- Main logo.
- Dark logo.
- Light logo.
- Mobile logo.
- Favicon.
- Open Graph image.
- Copyright text.
- Powered by text.
- Powered by URL.

Default configuration:

- Website name: KOLEKT
- Powered by: 1sLabs
- Primary font: Inter

All public components must use the configured website identity.

Changing the website logo in admin should automatically update the public navbar and relevant components.

Do not require manual source code changes.

---

## 6. Theme & Appearance Management

Route: `/admin/appearance`

Build a comprehensive theme configuration module.

Administrators should be able to customize the public website appearance.

### Color settings

- Primary color.
- Secondary color.
- Accent color.
- Website background.
- Section background.
- Card background.
- Primary text color.
- Secondary text color.
- Border color.
- Navbar background.
- Footer background.
- Button background.
- Button text color.
- Link color.

### Typography settings

- Primary font family.
- Heading font family.
- Body font size.
- Heading size.
- Heading weight.
- Body font weight.
- Line height.

Default font must remain Inter.

### Layout settings

- Maximum content width.
- Section spacing.
- Card spacing.
- Card border radius.
- Button border radius.
- Image border radius.
- Navbar height.
- Product grid columns.
- Category grid columns.
- Club grid columns.

Support separate responsive configurations where appropriate.

### Theme presets

Provide a few carefully designed presets:

- KOLEKT Default.
- Minimal Light.
- Editorial.
- Dark.
- Neutral.

The default preset must exactly preserve the current public website appearance.

Do not apply a different preset automatically.

### Theme controls

- Live preview.
- Save draft.
- Publish theme.
- Reset to default.
- Restore previous configuration.

Use CSS variables or design tokens so theme changes can be applied consistently across all public pages.

Do not scatter hardcoded colors throughout components.

---

## 7. Homepage Section Management

Route: `/admin/homepage`

This is one of the most important CMS modules.

Administrators must have full control over the homepage sections.

Inspect the existing homepage and register every existing section in the CMS.

Potential sections include:

- Hero Banner.
- Featured Products.
- Categories.
- Brands.
- Football Clubs.
- National Teams.
- Popular Collections.
- Recently Added Products.
- Promotional Banner.
- Footer.

Use the actual existing sections as the default configuration.

### Section management features

Each section must support:

- Enable or disable.
- Rename section.
- Edit section title.
- Edit section subtitle.
- Edit description.
- Change section order.
- Configure background.
- Configure layout.
- Configure number of displayed items.
- Configure content source.
- Configure CTA label.
- Configure CTA destination.
- Show or hide CTA.
- Show or hide section heading.
- Configure desktop visibility.
- Configure mobile visibility.

### Section ordering

Implement drag-and-drop ordering.

Example:

1. Hero Banner
2. Featured Jerseys
3. Explore Clubs
4. Categories
5. Recently Added
6. Footer

Administrators must be able to reorder sections without editing code.

### Section visibility

If an administrator disables a section, it must completely disappear from the public website.

There must be:

- No empty container.
- No unnecessary spacing.
- No broken layout.
- No leftover section heading.
- No visible navigation link to disabled content when applicable.

### Add new section

Allow administrators to add supported reusable section types:

- Hero Banner.
- Image Banner.
- Featured Products.
- Product Grid.
- Category Grid.
- Brand Grid.
- Club Grid.
- Latest Products.
- Text Content.
- Image and Text.
- Promotional CTA.
- FAQ.
- Custom Link Section.

Use a controlled section builder rather than allowing arbitrary HTML or JavaScript execution.

---

## 8. Navigation & Navbar Management

Route: `/admin/navigation`

Administrators must be able to fully customize the public navbar.

### Navbar settings

- Show or hide logo.
- Show or hide website name.
- Change logo.
- Change navbar background.
- Sticky navbar toggle.
- Show or hide search.
- Change search placeholder.
- Show or hide favorites.
- Show or hide contact button.
- Show or hide mobile menu.
- Navbar alignment.

### Menu management

Administrators must be able to:

- Add menu items.
- Edit menu labels.
- Delete menu items.
- Enable or disable menu items.
- Reorder menu items.
- Create nested dropdown menus.
- Change menu destination.
- Select internal or external links.
- Configure opening in a new tab.
- Configure optional icons.

Supported menu destinations:

- Homepage.
- Product listing.
- Category listing.
- Category detail.
- Brand listing.
- Brand detail.
- Club listing.
- Club detail.
- Product detail.
- Custom page.
- External URL.

Example:

Current menu:

- Home
- Categories
- Clubs
- Contact

Administrator should be able to rename:

- Home → Beranda
- Categories → Kategori
- Clubs → Klub
- Contact → Hubungi Kami

Changes must automatically appear on the public website.

Do not hardcode menu labels in the frontend.

---

## 9. Product Management

Route: `/admin/products`

Build a complete product management module.

### Product list

Include:

- Product thumbnail.
- Product name.
- SKU, if available.
- Category.
- Brand.
- Club or collection.
- Season.
- Jersey type.
- Price.
- Publication status.
- Featured status.
- Last updated.
- Actions.

Features:

- Search.
- Filtering.
- Sorting.
- Pagination.
- Bulk selection.
- Bulk publish.
- Bulk unpublish.
- Bulk category assignment.
- Bulk deletion with confirmation.
- Export data to CSV or Excel.
- Import products through a validated CSV or Excel template.

### Product form

Administrators must be able to:

- Create products.
- Edit products.
- Duplicate products.
- Delete products.
- Publish products.
- Save as draft.
- Preview products.
- Archive products.

Product fields:

- Product name.
- Slug.
- Short description.
- Full description.
- Category.
- Brand.
- Club or collection.
- Product images.
- Featured image.
- Season.
- Jersey type.
- Color.
- Material.
- Size.
- Price.
- Currency.
- Availability.
- Authenticity status.
- Product condition.
- External purchase URL.
- WhatsApp contact.
- Custom attributes.
- Featured status.
- Publication status.
- SEO title.
- SEO description.

Only require fields that are genuinely necessary.

Do not force football-specific fields for non-jersey products.

### Product image management

Support:

- Upload multiple images.
- Add external image URLs.
- Select primary image.
- Reorder images.
- Remove images.
- Image preview.
- Image alt text.
- Source URL.
- Attribution.
- Usage permission status.

For Pinterest-sourced images, support manually supplied image URLs and source attribution.

Do not implement unauthorized scraping or bypass access restrictions.

### Product attributes

Support dynamic attributes.

Examples:

Jersey:

- Season.
- Jersey type.
- Club.
- Size.
- Color.

Perfume:

- Volume.
- Fragrance notes.
- Concentration.

Fashion:

- Material.
- Size.
- Fit.

The system must support different product types without requiring database restructuring.

---

## 10. Category Management

Route: `/admin/categories`

Administrators must be able to:

- Create categories.
- Edit categories.
- Delete categories.
- Enable or disable categories.
- Upload category images.
- Change category names.
- Change category slugs.
- Edit descriptions.
- Create subcategories.
- Reorder categories.
- Configure featured categories.
- Configure SEO metadata.

Example:

- Football Jersey
- National Team Jersey
- Retro Jersey
- Fashion
- Perfume
- Accessories

Categories must remain fully dynamic.

Deleting a category that contains products must trigger a warning and provide a safe reassignment option.

Disabling a category must follow a clearly defined visibility policy for its associated products.

---

## 11. Brand & Club Management

Routes:

`/admin/brands`

`/admin/clubs`

Administrators must be able to manage manufacturers, brands, clubs, and national teams.

### Brand fields

- Brand name.
- Slug.
- Logo.
- Description.
- Website URL.
- Cover image.
- Display order.
- Featured status.
- Active status.
- SEO metadata.

Examples:

- Adidas.
- Nike.
- Puma.
- New Balance.
- Umbro.

### Club fields

- Club name.
- Short name.
- Slug.
- Club logo.
- Country.
- Club description.
- Cover image.
- Club type.
- Display order.
- Featured status.
- Active status.
- SEO metadata.

Club types:

- Football Club.
- National Team.
- Other Collection.

### Club presentation

Administrators must be able to configure:

- Whether the club appears on the homepage.
- Whether the club appears in the club directory.
- Club display order.
- Club logo.
- Club name.
- Club cover.
- Club description.
- Featured jersey collection.

Example:

Manchester United

The public website should display the club logo above the club name.

When clicked, visitors should be directed to the Manchester United collection page.

All associated products must be dynamically retrieved from the database.

Do not hardcode club lists in frontend components.

---

## 12. Banner Management

Route: `/admin/banners`

Create a dedicated banner management module.

Administrators must be able to:

- Create banners.
- Edit banners.
- Delete banners.
- Enable or disable banners.
- Reorder banners.
- Upload desktop banner images.
- Upload mobile banner images.
- Configure banner title.
- Configure subtitle.
- Configure CTA text.
- Configure CTA URL.
- Show or hide text overlay.
- Configure text alignment.
- Configure overlay opacity.
- Configure banner height.
- Configure image positioning.
- Configure start and end dates.

Support banner scheduling.

If multiple banners are active, support a configurable carousel.

Settings:

- Autoplay.
- Transition duration.
- Navigation arrows.
- Pagination indicators.

If only one banner is active, do not display unnecessary carousel controls.

The default banner must match the existing public website.

---

## 13. Public Page Management

Route: `/admin/pages`

Create a page management module for all existing public pages.

Administrators should be able to manage:

- Homepage.
- Products page.
- Categories page.
- Brands page.
- Clubs page.
- About page.
- Contact page.
- Other existing public pages.

Each page should support:

- Page title.
- Navigation label.
- URL slug, where appropriate.
- Description.
- Page content.
- Cover image.
- SEO title.
- SEO description.
- Open Graph image.
- Active status.
- Publication status.
- Page-specific layout settings.
- Section visibility.
- Section ordering.

Support creating additional informational pages.

Examples:

- About Us.
- Contact.
- FAQ.
- Shipping Information.
- Terms and Conditions.
- Privacy Policy.
- How to Order.

Use a safe rich text editor.

Do not allow arbitrary executable JavaScript or unsafe HTML.

### Page-specific configuration

Administrators should be able to control which elements appear on each page.

For example, on the product detail page:

- Show or hide price.
- Show or hide product description.
- Show or hide specifications.
- Show or hide availability.
- Show or hide brand.
- Show or hide club.
- Show or hide related products.
- Show or hide share button.
- Show or hide favorite button.
- Show or hide external purchase button.
- Show or hide WhatsApp button.
- Show or hide breadcrumbs.

Apply the same principle to all existing public pages.

Do not limit configurable settings to the homepage.

---

## 14. Product Listing Configuration

Route: `/admin/settings/catalog`

Administrators must be able to configure the public catalog behavior.

Settings include:

- Default product sorting.
- Products per page.
- Pagination or load more.
- Product grid columns.
- Product image aspect ratio.
- Show or hide product price.
- Show or hide product brand.
- Show or hide product category.
- Show or hide club name.
- Show or hide product badges.
- Show or hide product availability.
- Show or hide favorite button.
- Enable or disable search.
- Enable or disable filters.
- Enable or disable sorting.
- Enable or disable breadcrumbs.

Filter configuration:

- Category.
- Brand.
- Club.
- Season.
- Jersey type.
- Price range.
- Availability.
- Custom attributes.

Administrators must be able to enable or disable individual filters.

Only display filters that have relevant data.

---

## 15. Product Card Configuration

Route: `/admin/appearance/product-cards`

Administrators should be able to customize product cards globally.

Settings:

- Card layout.
- Image aspect ratio.
- Image fit.
- Image background.
- Card background.
- Border visibility.
- Border radius.
- Hover effect.
- Product name visibility.
- Brand visibility.
- Category visibility.
- Club visibility.
- Season visibility.
- Price visibility.
- Badge visibility.
- Favorite button visibility.

Provide a live preview of the product card using real product data.

These settings should apply consistently across:

- Homepage.
- Product listing.
- Category detail.
- Brand detail.
- Club detail.
- Search results.
- Related products.

Allow page-specific overrides when necessary.

---

## 16. Footer Management

Route: `/admin/footer`

Administrators must be able to configure the entire footer.

Settings:

- Enable or disable footer.
- Footer logo.
- Footer description.
- Copyright text.
- Powered by text.
- Powered by URL.
- Background color.
- Text color.
- Footer columns.
- Footer menu items.
- Contact information.
- Social media links.

Supported social media:

- Instagram.
- TikTok.
- Facebook.
- WhatsApp.
- YouTube.
- LinkedIn.
- Pinterest.
- Other custom links.

Allow administrators to add, remove, reorder, and disable footer sections.

---

## 17. Contact & Social Media Settings

Route: `/admin/settings/contact`

Manage:

- Email address.
- WhatsApp number.
- WhatsApp default message.
- Instagram URL.
- TikTok URL.
- Facebook URL.
- Address.
- Business hours.
- Contact description.

Administrators should be able to enable or disable each contact method.

Do not display empty contact information on the public website.

WhatsApp buttons must use the configured number and message.

---

## 18. Media Library

Route: `/admin/media`

Create a centralized media library.

Administrators must be able to:

- Upload images.
- Upload multiple images.
- Search media.
- Filter media.
- Preview images.
- Rename media.
- Edit alt text.
- Copy image URL.
- Add external image URL.
- Select existing media.
- Delete unused media.
- View where an image is currently used.

Media should be reusable across products, banners, categories, clubs, brands, and pages.

Store metadata:

- File name.
- File type.
- File size.
- Image dimensions.
- Storage URL.
- Source URL.
- Source platform.
- Attribution.
- Permission status.
- Alt text.
- Created date.

Validate uploaded files and enforce appropriate size limits.

Do not delete media that is still being used without confirmation and a safe replacement process.

---

## 19. SEO Management

Route: `/admin/settings/seo`

Provide global and page-specific SEO settings.

Support:

- Default page title.
- Title template.
- Meta description.
- Open Graph title.
- Open Graph description.
- Open Graph image.
- Canonical URL.
- Robots configuration.
- Sitemap configuration.
- Product structured data where applicable.

Administrators should be able to preview search engine snippets.

Generate SEO metadata dynamically for products, categories, brands, clubs, and public pages.

Do not generate misleading structured data or fabricated product information.

---

## 20. Global Feature Management

Route: `/admin/settings/features`

Create a centralized feature toggle system.

Administrators should be able to enable or disable public features.

Examples:

- Product search.
- Product favorites.
- Product sharing.
- Product prices.
- Product availability.
- Product filters.
- Product sorting.
- Product specifications.
- Related products.
- Club directory.
- Brand directory.
- Category directory.
- Contact page.
- About page.
- WhatsApp button.
- Hero banner.
- Promotional banner.
- Breadcrumbs.
- Social media links.
- Footer.
- Featured products.
- Recently added products.

Feature toggles must actually control public website behavior.

When a feature is disabled:

- Hide its interface.
- Remove unnecessary navigation links.
- Prevent empty layouts.
- Handle direct access appropriately.
- Avoid broken routes.
- Avoid unnecessary database queries.

Define consistent behavior for disabled public pages, including appropriate redirects or not-found responses.

Do not merely create switches that have no functional effect.

---

## 21. CMS Configuration Architecture

Do not implement the CMS using scattered hardcoded settings.

Create a centralized and maintainable configuration system.

Suggested logical structure:

- Website settings.
- Theme settings.
- Navigation menus.
- Navigation items.
- Public pages.
- Page sections.
- Section configurations.
- Feature flags.
- Products.
- Product images.
- Product attributes.
- Categories.
- Brands.
- Clubs.
- Banners.
- Media assets.
- SEO settings.
- Admin users.
- Activity logs.
- Configuration revisions.

Inspect the existing database schema first.

Reuse existing tables and relationships wherever possible.

Do not create duplicate tables for data that already exists.

Use structured, validated configuration objects where appropriate.

All CMS settings must be persisted in the database.

Do not use browser local storage as the primary storage for website configuration.

Changes made in admin must be reflected on the public website across all devices.

---

## 22. Default Configuration & Backward Compatibility

This is a critical requirement.

The current public website is already approved.

Do not change its appearance or behavior unnecessarily.

Before moving hardcoded content into the CMS:

1. Inspect the existing implementation.
2. Record the current values.
3. Create default configuration.
4. Migrate existing content safely.
5. Connect the public components to the CMS.
6. Verify visual consistency.

The initial CMS configuration must reproduce the current public website.

Preserve:

- Current layout.
- Current colors.
- Current typography.
- Current spacing.
- Current navigation.
- Current section order.
- Current section titles.
- Current images.
- Current product data.
- Current routes.
- Current responsive behavior.

Do not replace real data with dummy data.

Do not reset the existing database.

Do not overwrite existing products.

Use safe, repeatable migrations and seeders.

Default configuration should only be inserted when the corresponding configuration does not already exist.

---

## 23. Draft, Preview & Publish Workflow

Administrators should be able to edit website settings without immediately affecting the live website.

Implement a CMS publishing workflow:

- Draft.
- Preview.
- Published.

Example workflow:

1. Admin changes the homepage title.
2. Admin changes the website theme.
3. Admin disables a section.
4. Admin previews the changes.
5. Admin publishes the changes.
6. Public website displays the updated configuration.

Provide:

- Save Draft.
- Preview Website.
- Publish Changes.
- Discard Changes.
- Restore Previous Version.

Preview should support:

- Desktop.
- Tablet.
- Mobile.

Draft changes must not be visible to public visitors.

Publishing should be atomic where possible to prevent partially updated configurations.

Maintain configuration revision history.

---

## 24. Admin Authentication & Authorization

Implement secure admin authentication.

Routes:

- `/admin/login`
- `/admin`
- `/admin/profile`
- `/admin/settings/security`

Requirements:

- Secure login.
- Logout.
- Password hashing.
- Session management.
- Protected admin routes.
- Server-side authorization.
- Login rate limiting.
- Secure password change.
- Session expiration.

Do not expose admin registration publicly.

Do not use hardcoded default passwords.

Provide a secure method for creating the first administrator account.

### Admin roles

Support role-based access control.

Suggested roles:

- Super Admin.
- Administrator.
- Content Editor.
- Catalog Manager.

Super Admin:

- Full access.

Administrator:

- Website and catalog management.

Content Editor:

- Pages, banners, navigation, and content.

Catalog Manager:

- Products, categories, brands, clubs, and media.

Permissions must be enforced on the backend, not only through hidden UI elements.

---

## 25. Activity Logs

Route: `/admin/activity`

Record important administrative actions:

- Login.
- Product creation.
- Product updates.
- Product deletion.
- Category changes.
- Theme changes.
- Navigation changes.
- Section visibility changes.
- Website publishing.
- Configuration restoration.
- Admin account changes.

Each log should include:

- Administrator.
- Action.
- Resource.
- Timestamp.
- Relevant change summary.

Do not log passwords, tokens, database credentials, or sensitive environment variables.

---

## 26. Database & Environment Configuration

Database credentials are already provided through environment variables.

Use the existing `.env` configuration.

Before implementation:

- Inspect the existing framework.
- Inspect database connection.
- Inspect existing schema.
- Inspect existing migrations.
- Inspect current API architecture.
- Reuse existing authentication infrastructure if available.

Important:

- Never expose database credentials to the frontend.
- Never hardcode secrets.
- Never commit `.env` files.
- Never overwrite existing environment variables.
- Use server-side database access.
- Validate all inputs.
- Use parameterized queries or the existing ORM.
- Implement proper authorization.
- Protect against common web application vulnerabilities.
- Validate file uploads.
- Prevent unsafe HTML injection.
- Use safe database migrations.
- Avoid destructive database operations.

If additional environment variables are required, document them in `.env.example` without including actual secrets.

---

## 27. Public Website Integration

The CMS must be fully connected to the existing public website.

The public website must dynamically retrieve published configuration.

Examples:

Admin changes website logo:
→ Public navbar logo changes.

Admin renames "Clubs" to "Football Clubs":
→ Public navigation label changes.

Admin disables Featured Products:
→ The entire section disappears.

Admin changes homepage section order:
→ Public homepage follows the new order.

Admin changes primary color:
→ All relevant public components use the new color.

Admin adds Manchester United:
→ Club appears in the club directory.

Admin adds a jersey:
→ Product appears in the appropriate collection after publication.

Admin disables product prices:
→ Prices disappear from all relevant public pages.

Admin updates footer:
→ Public footer reflects the changes.

Admin changes product card layout:
→ Product cards update consistently across the website.

Admin changes hero banner:
→ Homepage displays the new published banner.

All of these behaviors must work without source code modifications.

---

## 28. Performance Requirements

The CMS must not make the public website significantly slower.

Implement:

- Efficient database queries.
- Configuration caching.
- Cache invalidation after publishing.
- Image optimization.
- Lazy loading.
- Pagination.
- Indexed database relationships.
- Server-side rendering where appropriate.
- Minimal frontend bundle size.

Avoid fetching the same global settings separately for every component.

Load shared website configuration through a centralized provider or server-side service.

Avoid N+1 queries.

---

## 29. Implementation Workflow

### Phase 1 — Audit

- Inspect the entire repository.
- Audit all public pages.
- Audit all hardcoded content.
- Audit database structure.
- Create the CMS audit document.
- Identify all configurable settings.

### Phase 2 — CMS Foundation

- Create safe database migrations.
- Implement admin authentication.
- Implement authorization.
- Implement centralized settings.
- Implement default configuration.
- Implement configuration revisions.

### Phase 3 — Admin Design System

- Build admin layout.
- Build sidebar.
- Build topbar.
- Build reusable tables.
- Build forms.
- Build dialogs.
- Build notifications.
- Build media selectors.
- Build responsive layouts.

### Phase 4 — Catalog Management

- Products.
- Categories.
- Brands.
- Clubs.
- Product attributes.
- Product images.
- Media library.

### Phase 5 — Website Management

- Website identity.
- Theme settings.
- Homepage sections.
- Navigation.
- Banners.
- Public pages.
- Footer.
- Contact settings.
- SEO.
- Feature toggles.

### Phase 6 — Public Integration

Connect every existing public page to the CMS.

Remove unnecessary hardcoded content.

Preserve the current public website appearance.

### Phase 7 — Publishing Workflow

- Draft configuration.
- Preview.
- Publish.
- Revision history.
- Restore.
- Cache invalidation.

### Phase 8 — Testing

Test all admin modules and public pages.

Verify:

- Create, edit, delete, and publish operations.
- Theme configuration.
- Navigation changes.
- Section visibility.
- Section ordering.
- Product management.
- Image management.
- Responsive layouts.
- Database persistence.
- Authentication.
- Authorization.
- Draft isolation.
- Preview functionality.
- Publishing functionality.
- Disabled feature behavior.
- Existing public website compatibility.

---

## 30. Final Acceptance Criteria

The implementation is complete only when:

- Every existing public page has been audited.
- Every existing public-facing content section is manageable.
- Website identity can be changed from admin.
- Website theme can be changed from admin.
- Navbar menus can be renamed and reordered.
- Homepage sections can be renamed, reordered, enabled, and disabled.
- Administrators can create and manage products.
- Administrators can manage categories, brands, and clubs.
- Administrators can manage banners and images.
- Administrators can manage public pages.
- Administrators can configure product cards.
- Administrators can manage footer content.
- Administrators can manage SEO settings.
- Individual public features can be enabled or disabled.
- Changes persist in the database.
- Draft changes remain private until published.
- The public website reflects published changes.
- The existing public website remains visually identical under the default configuration.
- No existing product data is lost.
- No broken routes or broken layouts are introduced.
- Admin pages are protected.
- All visible buttons and controls work.
- No fake data or placeholder functionality remains.

---

## 31. Final Instructions to the AI Agent

Do not treat this task as simply creating an admin dashboard UI.

Build a fully functional CMS integrated with the existing public website and database.

Do not create settings that are disconnected from the public website.

Do not create buttons that do nothing.

Do not create placeholder management modules.

Do not redesign the approved public website.

Do not introduce unnecessary complexity.

Do not replace the existing technology stack without a valid reason.

Follow the existing project architecture.

Prioritize maintainability, consistency, performance, and ease of administration.

The final result should allow the administrator to manage the entire public catalog experience without modifying source code.

Before finishing, provide:

1. List of implemented admin pages.
2. List of all public pages integrated with the CMS.
3. Database migrations and schema changes.
4. List of configurable settings.
5. Testing results.
6. Remaining limitations, if any.
7. Instructions for creating the first administrator.
8. Instructions for running the application.

Update `docs/public-cms-audit.md` with the final implementation status.

Do not claim that a feature is completed unless it has been implemented and tested.
