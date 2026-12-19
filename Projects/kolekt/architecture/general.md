
# KOLEKT — Universal & Dynamic Catalog CMS Refactoring

## 1. Main Objective

The current KOLEKT implementation is still too focused on football jerseys, football clubs, and sports-related products.

This is NOT the intended direction of the platform.

KOLEKT is a universal digital product catalog CMS developed by 1sLabs. It must support any type of product, not just football jerseys.

Refactor the existing application into a fully dynamic, category-independent, and configurable catalog management system.

The entire platform must be general-purpose.

Examples of supported product categories:

- Football Jerseys
- Fashion
- Perfumes
- Skincare
- Shoes
- Electronics
- Smartphones
- Laptops
- Furniture
- Automotive Accessories
- Sports Equipment
- Food and Beverages
- Handmade Products
- Digital Products
- Other custom categories

These categories are only examples. Do not hardcode them into the application.

Administrators must be able to create, configure, manage, and display any product category through the admin dashboard.

**Football jerseys must become just one of many possible product categories, not the core architecture of KOLEKT.**

---

## 2. Mandatory Existing Project Audit

Before making changes, inspect the entire existing project.

Audit all:

- Admin dashboard pages.
- Public website pages.
- Database tables and relationships.
- Product management forms.
- Category management.
- Brand management.
- Club management.
- Homepage sections.
- Navigation menus.
- Website settings.
- Theme settings.
- Product detail pages.
- Product listing pages.
- Search and filtering.
- Product attributes.
- API endpoints.
- Database queries.
- Seeders.
- Validation schemas.
- Type definitions.
- Reusable components.

Identify every implementation that is unnecessarily coupled to football jerseys.

Look for hardcoded terminology, fields, routes, database relationships, components, and business logic such as:

- Jersey
- Football
- Club
- Football Club
- National Team
- Season
- Home Jersey
- Away Jersey
- Third Jersey
- Jersey Type
- Player Edition

These concepts must not be mandatory or globally required by the catalog system.

They may remain available as optional category-specific attributes.

Create a refactoring plan based on the actual existing implementation before modifying the code.

Do not assume the current database schema.

---

## 3. Universal Catalog Architecture

Refactor the catalog into a generic architecture.

The core entities should be:

- Products
- Categories
- Subcategories
- Brands
- Collections
- Product Attributes
- Attribute Groups
- Product Variants
- Product Images
- Media Library
- Banners
- Pages
- Sections
- Navigation
- Website Settings
- Theme Settings
- SEO Settings

Every entity must be dynamically managed through the admin dashboard.

Avoid creating separate core systems for each product type.

For example, do not create separate product management modules for:

- Jerseys
- Perfumes
- Shoes
- Electronics
- Fashion

Instead, use a single universal product management module that adapts to the selected category.

### Expected architecture

KOLEKT
├── Categories
│   ├── Football Jerseys
│   ├── Perfumes
│   ├── Fashion
│   └── Electronics
│
├── Brands
├── Collections
├── Products
├── Attribute Groups
├── Product Variants
└── Media Library

All of these entities must be configurable and dynamically retrieved from the database.

---

## 4. Dynamic Product Management

Refactor the existing product management module into a universal product management system.

Route:

`/admin/products`

The product form must contain general product information that applies to all product types.

### General product fields

- Product name.
- Slug.
- SKU (optional).
- Short description.
- Full description.
- Category.
- Subcategory.
- Brand.
- Collection.
- Main product image.
- Additional product images.
- Price (optional).
- Currency.
- Availability.
- Product condition.
- External purchase URL.
- Contact URL.
- Featured status.
- Publication status.
- SEO title.
- SEO description.
- Custom attributes.

Do not require football-specific fields.

For example, creating a perfume product must not require:

- Football club.
- Jersey season.
- Jersey type.
- Player edition.

The product form must dynamically adapt based on the selected category and its configured attribute groups.

---

## 5. Dynamic Attribute Management

This is one of the most important features of the universal catalog system.

Create a dynamic attribute management module.

Suggested route:

`/admin/attributes`

Administrators must be able to create, edit, organize, enable, disable, and delete custom product attributes without modifying source code.

### Supported attribute types

- Text.
- Number.
- Decimal.
- Dropdown.
- Multiple selection.
- Boolean.
- Color.
- Date.
- URL.
- Measurement with unit.

### Attribute configuration

Each attribute should support:

- Attribute name.
- Attribute key.
- Description.
- Data type.
- Available options.
- Default value.
- Required status.
- Filterable status.
- Searchable status.
- Visible on product detail.
- Visible on product card.
- Display order.
- Active status.

### Attribute groups

Allow administrators to group attributes into reusable templates.

Examples:

#### Football Jersey

- Club
- Season
- Jersey Type
- Size
- Color
- Material
- Edition

#### Perfume

- Fragrance Notes
- Volume
- Concentration
- Fragrance Family
- Longevity

#### Fashion

- Size
- Color
- Material
- Fit
- Gender

#### Electronics

- Processor
- RAM
- Storage
- Screen Size
- Battery Capacity

#### Shoes

- Size
- Color
- Material
- Sole Type

These are examples only.

Do not hardcode these attribute groups into the application.

Administrators must be able to create their own attribute groups and assign them to categories.

### Dynamic form behavior

When an administrator selects a category while creating a product, automatically display the relevant attributes configured for that category.

Example:

Selected category: Perfume

Display:

- Volume
- Fragrance Notes
- Concentration

Selected category: Football Jersey

Display:

- Club
- Season
- Jersey Type
- Size

Selected category: Electronics

Display:

- Processor
- RAM
- Storage

The system must generate these forms dynamically from database configuration.

Do not create separate hardcoded product forms for each category.

---

## 6. Dynamic Category Management

Route:

`/admin/categories`

Categories must become the main mechanism for organizing different product types.

Administrators must be able to:

- Create categories.
- Edit categories.
- Delete categories safely.
- Create subcategories.
- Reorder categories.
- Enable or disable categories.
- Upload category images.
- Configure category icons.
- Configure category descriptions.
- Assign attribute groups.
- Configure category-specific filters.
- Configure category-specific layouts.
- Configure SEO metadata.
- Configure homepage visibility.
- Configure featured status.

Support hierarchical categories.

Example:

Fashion
├── T-Shirts
├── Hoodies
├── Jackets
└── Jerseys

Beauty
├── Perfumes
├── Skincare
└── Cosmetics

Electronics
├── Smartphones
├── Laptops
└── Accessories

The hierarchy must be completely dynamic.

Do not hardcode any category names or category structures.

---

## 7. Universal Brand Management

Route:

`/admin/brands`

Brand management must be applicable to all product categories.

Examples:

- Nike
- Adidas
- Puma
- Apple
- Samsung
- Dior
- Chanel
- Zara
- Uniqlo
- Sony

Administrators must be able to manage:

- Brand name.
- Slug.
- Logo.
- Description.
- Cover image.
- Website URL.
- Display order.
- Active status.
- Featured status.
- Associated products.
- SEO metadata.

A brand may have products across multiple categories.

Do not restrict brands to football-related manufacturers.

---

## 8. Universal Collection Management

Replace the football-specific club management module with a general-purpose collection management module.

Route:

`/admin/collections`

Collections must be flexible groupings of products.

Examples:

- Manchester United
- Real Madrid
- Summer Collection
- Luxury Fragrances
- Gaming Series
- New Arrivals
- Best Sellers
- Limited Edition
- Premium Collection
- Holiday Collection

A collection can contain products from one or multiple categories and brands.

### Collection fields

- Collection name.
- Slug.
- Collection type.
- Logo or icon.
- Cover image.
- Description.
- Associated products.
- Display order.
- Featured status.
- Active status.
- SEO metadata.

### Collection display styles

Allow administrators to choose how collections appear on the public website:

- Logo grid.
- Image grid.
- Collection cards.
- Horizontal carousel.
- Simple list.

For example, football club collections may use logo grids, while perfume collections may use image cards.

### Migration requirement

Existing football clubs and national teams must be safely migrated into the generalized collection structure, or integrated through a compatible abstraction.

Preserve existing club data, product relationships, images, and public URLs wherever possible.

Do not delete existing data.

Do not force football-specific terminology into the general collection module.

---

## 9. Generalize the Admin Dashboard

The admin dashboard must no longer look like a football jersey management system.

Use universal catalog terminology.

### Expected sidebar structure

Dashboard

Catalog

- Products
- Categories
- Brands
- Collections
- Attributes
- Attribute Groups
- Product Variants

Content

- Pages
- Homepage Sections
- Banners
- Navigation
- Media Library

Appearance

- Theme Settings
- Website Identity
- Product Cards
- Layout Settings
- Footer

Settings

- General Settings
- Catalog Settings
- Contact Settings
- SEO Settings
- Feature Visibility

System

- Admin Accounts
- Activity Logs

Adjust the sidebar based on the existing project architecture.

Avoid unnecessary or duplicate modules.

### Dashboard statistics

Replace football-specific statistics with general catalog statistics.

Display:

- Total products.
- Published products.
- Draft products.
- Total categories.
- Total brands.
- Total collections.
- Total media assets.
- Active banners.
- Recently updated products.

Use real database data.

Do not display statistics such as:

- Total jerseys.
- Total football clubs.
- Total jersey seasons.

Unless these are explicitly configured as custom dashboard widgets.

---

## 10. Dynamic Public Website

The public website must also become completely category-independent.

Remove hardcoded football-specific terminology from reusable public components.

Examples:

Replace:

- Explore Football Clubs
- Featured Jerseys
- Jersey Collection
- Jersey Details
- Browse Clubs

With configurable labels such as:

- Explore Collections
- Featured Products
- Product Collection
- Product Details
- Browse Collections

However, do not automatically overwrite the currently approved public website content.

Preserve the existing public content as the initial CMS configuration.

The administrator must be able to rename all public-facing labels.

### Configurable public elements

- Navbar menu labels.
- Homepage section titles.
- Homepage section subtitles.
- Category section labels.
- Collection section labels.
- Brand section labels.
- Product section labels.
- Search placeholder.
- Product detail labels.
- Filter labels.
- Sorting labels.
- Empty state messages.
- Button labels.
- Breadcrumb labels.
- Footer content.
- Contact labels.
- Page titles.
- Page descriptions.

All relevant labels must be configurable from the admin dashboard.

---

## 11. Dynamic Homepage Section Builder

The homepage must not be designed around a specific product type.

Build a reusable section management system.

Route:

`/admin/homepage`

Administrators must be able to add, edit, duplicate, reorder, enable, and disable homepage sections.

### Supported section types

- Hero Banner.
- Promotional Banner.
- Featured Products.
- Latest Products.
- Product Grid.
- Category Grid.
- Brand Grid.
- Collection Grid.
- Image Gallery.
- Text Content.
- Image and Text.
- Call to Action.
- FAQ.
- Custom Links.

### Section configuration

Each section must support:

- Section name.
- Section title.
- Subtitle.
- Description.
- Section type.
- Content source.
- Background color.
- Layout style.
- Number of displayed items.
- Grid columns.
- Display order.
- CTA label.
- CTA URL.
- Visibility status.
- Desktop visibility.
- Mobile visibility.

### Dynamic content source

Administrators must be able to select what content a section displays.

For product sections, support:

- All products.
- Featured products.
- Latest products.
- Products from selected categories.
- Products from selected brands.
- Products from selected collections.
- Manually selected products.
- Random products.

For category sections:

- All categories.
- Featured categories.
- Manually selected categories.

For collection sections:

- All collections.
- Featured collections.
- Manually selected collections.
- Collections filtered by type.

Do not create football-specific homepage section components.

Use reusable section components with configurable content sources.

---

## 12. Dynamic Product Filtering

Product filters must be generated dynamically based on category configuration and available product attributes.

For example:

When browsing perfumes, filters may include:

- Brand.
- Price.
- Volume.
- Fragrance Family.
- Concentration.

When browsing electronics, filters may include:

- Brand.
- Price.
- RAM.
- Storage.
- Processor.

When browsing jerseys, filters may include:

- Collection.
- Season.
- Jersey Type.
- Size.
- Color.

The system must not display irrelevant filters.

Administrators must be able to configure:

- Enabled filters.
- Filter labels.
- Filter order.
- Filter types.
- Default sorting.
- Available sorting options.

Only display filters with relevant data.

---

## 13. Dynamic Product Detail Page

The product detail page must support any product type.

Use a generic product detail layout.

### General sections

- Product gallery.
- Product name.
- Brand.
- Category.
- Collection.
- Price.
- Availability.
- Description.
- Product specifications.
- Product variants.
- External purchase link.
- Contact button.
- Related products.
- Share button.
- Favorite button.

All sections must be conditionally rendered based on available data and admin configuration.

Do not display empty sections.

Do not display football-specific fields unless those attributes are assigned to the product.

### Dynamic specifications

Product specifications must be rendered from the product's dynamic attributes.

Example:

Product: Premium Perfume

Specifications:

- Volume: 100 ml
- Concentration: EDP
- Fragrance Family: Woody

Product: Football Jersey

Specifications:

- Season: 2025/2026
- Jersey Type: Home
- Size: XL

Product: Laptop

Specifications:

- Processor: Intel Core i7
- RAM: 16 GB
- Storage: 512 GB

All specifications must use the same reusable rendering component.

---

## 14. Product Variants

Support generic product variants.

Examples:

Fashion:

- Size
- Color

Perfume:

- Volume
- Fragrance

Electronics:

- Storage
- RAM
- Color

Shoes:

- Size
- Color

Administrators must be able to define variant options dynamically.

Each variant may have:

- Variant name.
- SKU.
- Price.
- Availability.
- Image.
- Attribute values.

Do not hardcode size and color as the only supported variants.

Keep product attributes and sellable variants conceptually separate.

---

## 15. Fully Configurable Website CMS

Every public-facing page must be configurable through the admin dashboard.

Administrators should be able to control:

- Website name.
- Website logo.
- Favicon.
- Website tagline.
- Website description.
- Color palette.
- Typography.
- Font family.
- Layout width.
- Border radius.
- Spacing.
- Product card design.
- Navigation menus.
- Footer.
- Banners.
- Homepage sections.
- Page sections.
- Product listing layout.
- Product detail layout.
- Category layout.
- Collection layout.
- Brand layout.
- Search functionality.
- Contact information.
- Social media.
- SEO metadata.
- Feature visibility.

Default font must remain Inter.

Default visual identity must preserve the current KOLEKT and 1sLabs design.

The admin dashboard should control the public website without requiring source code changes.

---

## 16. Feature Toggle System

Implement centralized feature management.

Route:

`/admin/settings/features`

Administrators must be able to enable or disable public features.

Examples:

- Product prices.
- Product availability.
- Product attributes.
- Product variants.
- Product favorites.
- Product sharing.
- Product search.
- Product filtering.
- Product sorting.
- Product comparisons.
- Related products.
- Brand directory.
- Category directory.
- Collection directory.
- Contact buttons.
- WhatsApp buttons.
- Hero banners.
- Promotional banners.
- Breadcrumbs.
- Social media.
- Footer.

Each toggle must actually affect the public website.

When a feature is disabled:

- Hide the corresponding UI.
- Remove unnecessary navigation links.
- Avoid empty containers.
- Avoid broken layouts.
- Handle direct route access appropriately.
- Preserve the underlying data.

Disabling a feature must not delete its existing data.

---

## 17. Dynamic Media Library

Create or improve the centralized media library.

Route:

`/admin/media`

Media assets must be reusable across:

- Products.
- Categories.
- Brands.
- Collections.
- Banners.
- Pages.
- Website identity.
- Homepage sections.

Support:

- Image uploads.
- Multiple image uploads.
- External image URLs.
- Image previews.
- Image search.
- Image selection.
- Image replacement.
- Image deletion.
- Image alt text.
- Source URL.
- Attribution.
- Usage permission status.
- Media usage tracking.

Do not tie the media library to football-related assets.

Preserve existing images and their relationships.

---

## 18. Database Refactoring

Inspect the existing database before making any schema changes.

The database must support a universal catalog architecture.

Suggested logical entities:

- products
- categories
- brands
- collections
- collection_products
- product_images
- product_attributes
- attribute_definitions
- attribute_groups
- attribute_group_items
- category_attribute_groups
- product_variants
- variant_options
- media_assets
- pages
- page_sections
- navigation_menus
- navigation_items
- banners
- website_settings
- theme_settings
- feature_settings

Adapt these entities to the existing schema.

Do not blindly create duplicate tables.

### Migration rules

- Preserve all existing products.
- Preserve existing categories.
- Preserve existing brands.
- Preserve football club data.
- Preserve existing images.
- Preserve product relationships.
- Preserve existing public URLs where possible.
- Use backward-compatible migrations.
- Provide migration rollback where practical.
- Do not reset the database.
- Do not truncate existing tables.
- Do not replace real data with dummy data.
- Do not modify environment credentials.

Football-specific fields should be migrated into dynamic attributes where appropriate.

For example:

`jersey_season` → Dynamic attribute: Season

`jersey_type` → Dynamic attribute: Jersey Type

`club_id` → Collection relationship

Only perform migrations after understanding existing relationships and dependencies.

---

## 19. Preserve Existing Public Website

The current public website is already visually approved.

Do not redesign it.

Preserve:

- Current visual appearance.
- Current layout.
- Current typography.
- Current colors.
- Current product images.
- Current product data.
- Current homepage sections.
- Current navigation.
- Current responsive behavior.
- Current user experience.

The existing jersey catalog should remain available as the initial catalog configuration.

However, it must now be powered by the generalized catalog architecture.

The goal is to change the underlying architecture and admin capabilities, not to remove the existing jersey catalog.

### Example expected behavior

Current configuration:

Website: KOLEKT
Category: Football Jerseys
Collection: Manchester United

The administrator can later add:

Category: Perfumes
Brand: Dior
Collection: Luxury Fragrances

Without changing any source code.

Both product types must work simultaneously within the same catalog.

---

## 20. Admin User Experience

The admin dashboard must remain elegant, minimalist, and consistent with the 1sLabs design system.

Use:

- Inter font.
- Clean typography.
- Neutral color palette.
- Subtle borders.
- Consistent spacing.
- Minimal shadows.
- Professional tables.
- Reusable forms.
- Clear navigation.
- Responsive layouts.

Avoid:

- Generic AI dashboard templates.
- Excessive gradients.
- Excessive cards.
- Decorative elements without purpose.
- Oversized headings.
- Unnecessary animations.
- Football-themed visual elements.

The admin interface should feel like a professional universal CMS.

### Product creation experience

Create a dynamic product form with the following flow:

1. Enter general product information.
2. Select category.
3. Select brand.
4. Select collection, if applicable.
5. Automatically load category attributes.
6. Configure product variants.
7. Upload or select product images.
8. Configure publication and SEO settings.
9. Save draft or publish.

The form must adapt automatically based on the selected category.

---

## 21. Default Configuration

The default configuration must preserve the current website.

Do not automatically create unnecessary categories, brands, or products.

Existing jersey data must remain available.

Administrators should be able to:

- Add new categories.
- Add new brands.
- Add new collections.
- Add new products.
- Create new attribute groups.
- Configure new product attributes.
- Add new homepage sections.
- Rename existing sections.
- Hide existing sections.
- Change the website theme.
- Configure navigation.
- Change public-facing labels.

All settings must persist in the database.

Changes must be reflected across the public website after publication.

---

## 22. Implementation Workflow

### Phase 1 — Audit

- Inspect all existing admin and public pages.
- Identify football-specific dependencies.
- Inspect database relationships.
- Identify hardcoded fields and terminology.
- Document required changes.

### Phase 2 — Database Refactoring

- Generalize product entities.
- Implement dynamic attributes.
- Implement attribute groups.
- Generalize collections.
- Preserve existing data.
- Create safe migrations.

### Phase 3 — Admin Refactoring

- Generalize dashboard.
- Generalize product management.
- Generalize category management.
- Generalize brand management.
- Replace club-specific management with collections.
- Implement dynamic attribute forms.
- Implement variant management.

### Phase 4 — Public Website Integration

- Generalize product cards.
- Generalize product details.
- Generalize category pages.
- Generalize collection pages.
- Generalize filters.
- Generalize homepage sections.
- Connect all labels to CMS settings.

### Phase 5 — CMS Configuration

- Dynamic navigation.
- Dynamic theme.
- Dynamic section management.
- Dynamic feature toggles.
- Dynamic page settings.
- Dynamic SEO settings.

### Phase 6 — Testing

Test the system using multiple different product types in an isolated test environment.

Example test categories:

- Football Jersey.
- Perfume.
- Electronics.
- Fashion.

Verify that each product type can be created using the same product management module.

Verify that category-specific attributes appear correctly.

Verify that public filters adapt correctly.

Verify that product details render correctly.

Verify that existing jersey products remain functional.

Do not insert test products into the production database.

---

## 23. Final Acceptance Criteria

The implementation is complete only when:

- KOLEKT is no longer architecturally dependent on football jerseys.
- Any product category can be created through admin.
- Any product can be created through the universal product form.
- Product attributes are dynamically configurable.
- Attribute groups can be created and assigned to categories.
- Collections are general-purpose.
- Brands are not restricted to specific industries.
- Product filters are dynamically generated.
- Product detail pages adapt to available attributes.
- Homepage sections are fully configurable.
- Public labels are manageable through admin.
- All public sections can be enabled or disabled.
- Existing jersey data is preserved.
- Existing public website design remains consistent.
- Database changes are safe.
- No existing product data is lost.
- No football-specific fields are globally required.
- No source code modification is needed to add a new product type.
- All visible admin controls are functional.
- No fake data or placeholder functionality is introduced.

---

## 24. Final Instructions to the AI Agent

KOLEKT is NOT a football jersey catalog application.

KOLEKT is a universal digital product catalog CMS.

Football jerseys are simply the initial dataset.

Treat every product category as an independent configuration of the same universal catalog engine.

Do not solve this by simply renaming "Jersey" to "Product" while keeping the underlying architecture football-specific.

Perform a real architectural refactor.

Do not create separate product management systems for different industries.

Do not hardcode product categories, attributes, brands, collections, or section names.

Use database-driven configuration wherever appropriate.

Maintain the existing design quality and 1sLabs identity.

Before finishing, provide:

1. Summary of architectural changes.
2. List of refactored admin pages.
3. List of refactored public pages.
4. Database migration details.
5. Dynamic attribute implementation.
6. Existing data preservation verification.
7. Testing results.
8. Remaining limitations, if any.

The final goal is a reusable, scalable, universal catalog CMS that can manage products from any industry without changing the source code.
