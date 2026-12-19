
# Project: KOLEKT — Modern Digital Product Catalog

## 1. Project Overview

Build a modern, elegant, and responsive digital product catalog platform called **KOLEKT**, powered by 1sLabs.

KOLEKT is a flexible product showcase platform designed for displaying different types of products, including:

- Fashion and apparel
- Jerseys and sportswear
- Perfumes and fragrances
- Accessories
- Electronics
- Furniture
- Lifestyle products
- Other physical products

The platform should work as a universal digital catalog, not as a conventional marketplace.

The primary purpose is to help visitors discover, explore, and learn about products through a clean and visually appealing browsing experience.

**Brand identity:**

- Product name: KOLEKT
- Tagline: A better way to showcase your products.
- Developer: 1sLabs
- Suggested domain: kolekt.1slabs.my.id

## 2. Design Direction

Use the attached hand-drawn wireframe as the primary layout reference.

The final implementation should preserve the simplicity and layout structure of the reference while improving its visual quality and usability.

### Visual identity

Follow the 1sLabs design philosophy:

- Simple
- Minimalist
- Elegant
- Modern
- Clean
- Professional
- Consistent spacing
- Strong visual hierarchy

### Typography

Use **Inter** as the primary font throughout the entire application.

Typography should feel modern, readable, and consistent.

Use appropriate font weights:

- Regular for descriptions.
- Medium for navigation and secondary labels.
- Semibold for product titles.
- Bold only for important headings.

### Color palette

Use a neutral and sophisticated color system.

Suggested colors:

- Primary background: #FFFFFF
- Secondary background: #F8F8F8
- Primary text: #171717
- Secondary text: #737373
- Border: #EAEAEA
- Accent: Use a subtle color that complements the 1sLabs identity.

Avoid excessive gradients, colorful backgrounds, unnecessary shadows, and decorative elements.

### UI principles

- Generous whitespace.
- Consistent container widths.
- Subtle borders.
- Rounded corners, but not excessively rounded.
- Clean product imagery.
- Consistent image aspect ratios.
- Smooth and subtle hover transitions.
- Minimal animations.
- Clear navigation.
- Mobile-first responsive implementation.

Do not make the interface look like an AI-generated template, generic SaaS dashboard, or crowded marketplace.

Prioritize intentional design decisions and visual consistency.

## 3. Main Website Structure

### A. Homepage

The homepage should follow the structure of the provided wireframe.

**1. Navigation Bar**

Create a clean navigation bar containing:

- KOLEKT logo.
- Categories.
- Collections.
- Stores / Brands.
- About.
- Search input.

Navigation should be horizontally aligned on desktop.

On mobile, use a compact responsive navigation with an accessible menu.

Keep the navbar lightweight and elegant.

**2. Hero Banner**

Create a large hero section immediately below the navbar.

Requirements:

- Large banner image.
- Optional promotional headline.
- Short supporting description.
- Optional CTA button.
- Support different banner content without changing the layout.

The banner should have a clean editorial appearance.

Do not make it unnecessarily tall or visually overwhelming.

**3. Featured Products**

Display selected or featured products in a horizontal product grid.

Each product card should contain:

- Product image.
- Product name.
- Price, if available.
- Optional brand name.
- Optional product badge.

Make product cards visually consistent.

Add a simple section heading and an optional View All link.

**4. Categories**

Display available product categories using a clean visual grid.

Each category should have:

- Category image or thumbnail.
- Category name.
- Optional product count.

Examples:

- Apparel
- Sportswear
- Fragrance
- Accessories
- Lifestyle

Categories should be dynamically retrieved from the database.

**5. Brands / Stores**

Display available brands or stores in a separate section.

Use a minimal grid or horizontal layout.

Each brand may contain:

- Brand logo.
- Brand name.
- Short description.

Clicking a brand should navigate to its dedicated page.

**6. Footer**

Create a clean footer containing:

- KOLEKT branding.
- Short platform description.
- Navigation links.
- Categories.
- Contact information.
- Social media links.
- Copyright information.
- "Powered by 1sLabs" attribution.

Keep the footer simple and consistent with the overall design.

---

## 4. Additional User-Facing Pages

Build the following pages as part of the complete application.

### A. All Products

Route: `/products`

Features:

- Display all published products.
- Responsive product grid.
- Search products.
- Filter by category.
- Filter by brand.
- Filter by price range when price data exists.
- Sort by newest.
- Sort by price ascending.
- Sort by price descending.
- Pagination or load more.

Keep filtering intuitive and avoid cluttering the interface.

### B. Category Listing

Route: `/categories`

Display all available categories.

Each category should have a thumbnail, name, and optional product count.

### C. Category Detail

Route: `/category/[slug]`

Display products belonging to the selected category.

Include:

- Category title.
- Category description.
- Product count.
- Product grid.
- Filtering and sorting.

### D. Brands Listing

Route: `/brands`

Display all available brands.

Use a clean and minimal brand directory.

### E. Brand Detail

Route: `/brand/[slug]`

Display:

- Brand logo.
- Brand name.
- Brand description.
- Brand cover image, if available.
- Products belonging to the brand.

### F. Product Detail

Route: `/product/[slug]`

This is one of the most important pages.

Create an elegant product detail experience.

Layout:

- Product image gallery on the left.
- Product information on the right.
- Product name.
- Brand.
- Category.
- Price, if available.
- Product description.
- Product specifications or attributes.
- Available variants, if applicable.
- Stock information, if available.
- Contact or purchase button.

Support different product attributes dynamically.

For example:

A jersey may have:

- Size
- Color
- Material
- Player edition

A perfume may have:

- Volume
- Fragrance notes
- Concentration
- Fragrance type

Do not hardcode product-specific attributes into the UI.

Render available attributes dynamically based on database content.

Include:

- Related products.
- Share product functionality.
- Add to favorites functionality.

The primary CTA should redirect visitors to the seller's configured external link or WhatsApp contact.

If neither is available, do not display a broken CTA.

### G. Search Results

Route: `/search?q=keyword`

Provide:

- Search query.
- Matching products.
- Matching categories or brands where relevant.
- Empty search state.
- Suggestions when no results are found.

Search should be easy to access from the navigation bar.

### H. About

Route: `/about`

Create a simple informational page describing the catalog platform or store.

### I. Contact

Route: `/contact`

Display available contact information and relevant contact links.

Include WhatsApp and social media links when configured.

### J. 404 Page

Create a custom, minimal, and consistent 404 page.

Provide a clear way to return to the homepage.

---

## 5. Core Functional Requirements

All visible interactive elements must work.

Implement:

1. Dynamic product listing.
2. Dynamic category listing.
3. Dynamic brand listing.
4. Product detail navigation.
5. Search functionality.
6. Category filtering.
7. Brand filtering.
8. Price filtering when supported.
9. Product sorting.
10. Product image gallery.
11. Wishlist / favorites.
12. Product sharing.
13. External product links.
14. WhatsApp contact integration.
15. Responsive navigation.

Use URL-based search and filtering parameters where appropriate so visitors can share filtered catalog links.

Wishlist can use browser local storage. Do not introduce unnecessary authentication requirements.

Implement proper loading, empty, error, and unavailable-image states.

---

## 6. Database and Backend Integration

Database credentials and configuration will be provided through the existing environment variables in `.env`.

IMPORTANT:

- Inspect the existing project structure before implementation.
- Inspect the existing `.env` configuration.
- Understand the current database connection.
- Inspect existing database tables, relationships, and available columns.
- Reuse the existing database and schema wherever possible.
- Do not create an entirely new database unnecessarily.
- Do not overwrite existing environment variables.
- Never expose secrets or credentials in frontend code.
- Never hardcode database credentials.
- Use secure server-side database access.
- Follow the existing framework and project architecture.

If the existing schema does not support a required feature, propose the smallest necessary schema adjustment before implementing it.

Do not insert fake or dummy production data.

If the database is empty, implement proper empty states instead of displaying fabricated products.

All product, category, brand, and banner content should be retrieved dynamically.

---

## 7. Technical Implementation

First, inspect the existing repository and identify:

- Framework.
- Programming language.
- Package manager.
- Existing routing structure.
- Database technology.
- Existing dependencies.
- Current UI components.
- Existing authentication or authorization setup, if any.

Continue using the existing technology stack.

Do not migrate frameworks or replace the database without a strong technical reason.

Use reusable components and maintain a clean project structure.

Recommended component organization:

- Navbar
- MobileNavigation
- HeroBanner
- ProductCard
- ProductGrid
- CategoryCard
- BrandCard
- ProductGallery
- ProductFilters
- SearchBar
- Pagination
- Footer
- EmptyState
- LoadingState

Keep business logic separate from presentation components.

Use appropriate image optimization and lazy loading.

Implement proper SEO metadata for:

- Homepage.
- Product pages.
- Category pages.
- Brand pages.

Each product should have its own meaningful title, description, and shareable URL.

---

## 8. Responsive Design

The entire application must work properly on:

- Desktop.
- Laptop.
- Tablet.
- Mobile devices.

Desktop:

- Spacious product grid.
- Horizontal navigation.
- Balanced content width.

Tablet:

- Adaptive product grid.
- Proper spacing and navigation.

Mobile:

- Compact navigation.
- Two-column product grid where appropriate.
- Optimized product detail layout.
- Touch-friendly interactions.
- No horizontal overflow.

Do not simply shrink the desktop layout.

Design the mobile experience intentionally.

---

## 9. Scope Restrictions

IMPORTANT: This project focuses exclusively on the public-facing user experience.

Do NOT build:

- Admin dashboard.
- Admin authentication.
- Product management dashboard.
- CRUD management interfaces.
- Inventory management.
- Order management.
- Payment gateway.
- Checkout system.
- Shopping cart.
- Seller dashboard.

We will handle the administrative side separately in another development phase.

Do not spend time implementing admin-related features.

---

## 10. Development Workflow

Follow this workflow:

**Phase 1 — Project Inspection**

- Inspect the repository.
- Understand the current architecture.
- Inspect the environment configuration.
- Inspect the database schema.
- Identify reusable existing components.

**Phase 2 — Design and Architecture**

- Establish the design system.
- Define the routing structure.
- Define reusable components.
- Plan database queries and relationships.

**Phase 3 — Homepage**

- Implement navbar.
- Implement hero banner.
- Implement featured products.
- Implement categories.
- Implement brands.
- Implement footer.

**Phase 4 — Additional Pages**

- Products listing.
- Category pages.
- Brand pages.
- Product detail.
- Search results.
- About.
- Contact.
- 

**Phase 5 — Functionality**

- Implement filtering.
- Implement sorting.
- Implement search.
- Implement wishlist.
- Implement product sharing.
- Implement external contact links.

**Phase 6 — Quality Assurance**

- Test every route.
- Test database integration.
- Test mobile responsiveness.
- Test loading and empty states.
- Check console errors.
- Check broken links and images.
- Verify that no admin interfaces have been introduced.

## 11. Final Expectations

The final result should feel like a professionally designed digital product catalog, not a generic template.

Design quality is a priority.

Keep the interface elegant, lightweight, and functional.

Use Inter consistently.

Follow the provided wireframe as the structural foundation, while improving the visual experience.

Most importantly:

- Build a complete working application, not just a static mockup.
- Use real database integration.
- Avoid fabricated content.
- Avoid unnecessary complexity.
- Avoid over-designed UI.
- Keep the code maintainable.
- Ensure all user-facing pages are functional.

Before finishing, provide a concise summary of implemented pages, features, database integration, and any remaining requirements.


# 12. Initial Product Focus — Football Jersey Catalog

For the initial release, KOLEKT should focus on a **Football Jersey Catalog**.

Although the platform architecture must remain flexible for other product categories in the future, the first implementation should be optimized for football jerseys.

The catalog should showcase jerseys from international football clubs and national teams.

The experience should feel like browsing a premium football fashion collection.

## A. Initial Catalog Structure

Organize the catalog using this hierarchy:

Category → Club → Jersey Collection → Product Detail

Example:

Category:

- Football Jerseys

Clubs:

- Manchester United
- Real Madrid
- FC Barcelona
- Liverpool
- Arsenal
- Chelsea
- Manchester City
- Juventus
- Bayern Munich
- Paris Saint-Germain
- Inter Milan
- AC Milan
- Borussia Dortmund
- Tottenham Hotspur
- Other football clubs.

Also support national teams:

- Argentina
- Brazil
- France
- Germany
- Portugal
- England
- Netherlands
- Japan
- Indonesia
- Other national teams.

Club and national team data must be dynamic, not hardcoded into individual page components.

## B. Club Collection Section

Create a dedicated homepage section called:

"Explore Your Favorite Clubs"

Display clubs in a clean visual grid.

Each club item must contain:

- Club logo or crest.
- Club name.
- Optional short description.
- Optional number of available jerseys.

The logo must be displayed above the club name.

Use consistent image dimensions and object-fit: contain to prevent logo distortion.

Example layout:

[Club Logo] [Club Logo] [Club Logo] [Club Logo]
[Man United] [Real Madrid] [Barcelona] [Liverpool]

Interaction:

When a visitor clicks a club:

- Navigate to `/clubs/[slug]`.
- Display the selected club's information.
- Display all jersey products associated with that club.
- Provide filtering by season, jersey type, and other available attributes.

Do not redirect visitors to external websites when clicking a club.

## C. Club Detail Page

Route: `/clubs/[slug]`

Example:
`/clubs/manchester-united`

The page should contain:

1. Club logo and name.
2. Short club description.
3. Optional cover image.
4. Available jersey collections.
5. Jersey product grid.
6. Season filter.
7. Jersey type filter.
8. Sorting options.

Example jersey types:

- Home Jersey
- Away Jersey
- Third Jersey
- Goalkeeper Jersey
- Training Kit
- Special Edition
- Retro Jersey
- Limited Edition

Example seasons:

- 2025/2026
- 2024/2025
- 2023/2024
- 2022/2023
- Retro / Classic

Only display seasons and jersey types that actually exist in the database.

## D. Jersey Product Detail

Every jersey should have its own product detail page.

Example:

`/product/manchester-united-home-jersey-2025-2026`

Product information should support:

- Jersey name.
- Club.
- Season.
- Jersey type.
- Brand/manufacturer, such as Adidas, Nike, or Puma.
- Main image.
- Additional gallery images.
- Description.
- Color.
- Available sizes, if known.
- Material, if known.
- Price, if available.
- Product condition, if relevant.
- External product or seller link.

Do not invent product prices, authenticity status, official status, or specifications.

Clearly distinguish official merchandise, licensed products, replicas, and unverified products whenever that information is available.

## E. Image Sourcing — Pinterest and Other Sources

Image quality is a major priority for this catalog.

Product images should look like real football jersey product photography, not generic illustrations.

Pinterest can be used as a visual discovery and reference source.

Example Pinterest search URLs:

Manchester United:
https://id.pinterest.com/search/pins/?q=jersey%20mu

Real Madrid:
https://id.pinterest.com/search/pins/?q=real%20madrid%20jersey

Barcelona:
https://id.pinterest.com/search/pins/?q=barcelona%20jersey

Liverpool:
https://id.pinterest.com/search/pins/?q=liverpool%20jersey

Arsenal:
https://id.pinterest.com/search/pins/?q=arsenal%20jersey

### Image URL Handling

Some Pinterest image URLs follow this pattern:

`https://i.pinimg.com/1200x/...jpg`

An image URL can be stored as a product image URL when its use is authorized.

Each image record should support:

- Image URL.
- Original source page URL.
- Source platform.
- Image attribution or creator, when available.
- Usage permission status.
- Primary image indicator.

IMPORTANT IMAGE RULES:

1. Do not implement unauthorized automated Pinterest scraping.
2. Do not bypass Pinterest authentication, anti-bot protection, or access restrictions.
3. Do not automatically crawl Pinterest search result pages to collect image URLs.
4. Pinterest API integration is allowed only when approved access and applicable permissions are available.
5. Allow manually supplied Pinterest image URLs when their use is authorized.
6. Do not assume that a publicly accessible image URL grants permission to reuse the image.
7. Prefer official product imagery, licensed image providers, or images with explicit reuse permission.
8. Keep the original source URL and attribution information.
9. Validate image URLs before saving them.
10. Handle broken or unavailable images with a clean fallback image.

If a Pinterest image cannot legally or technically be used, do not force its usage.

Provide a way for the catalog data to reference a permitted alternative image.

### Image Quality Requirements

Prioritize:

- Front-facing jersey photography.
- Clear product details.
- High-resolution images.
- Consistent aspect ratios.
- Clean backgrounds.
- Minimal watermarks.
- No heavily cropped images.
- No unrelated club or season images.

Use a consistent product image ratio of approximately 3:4.

For club logos, use square containers and contain fitting.

## F. Initial Club and Jersey Dataset

Prepare the initial catalog structure for the following clubs:

1. Manchester United
2. Real Madrid
3. FC Barcelona
4. Liverpool
5. Arsenal
6. Chelsea
7. Manchester City
8. Juventus
9. Bayern Munich
10. Paris Saint-Germain
11. Inter Milan
12. AC Milan
13. Borussia Dortmund
14. Tottenham Hotspur

Include additional clubs and national teams through the same data structure.

Prepare a seed script for the initial club records.

Do not fabricate jersey product records or pretend that products are available when they are not.

Only seed verified product information and properly sourced imagery.

If product information is not available, show the club collection with an appropriate empty state.

## G. Database Structure

Keep the schema flexible.

Suggested entities:

**Clubs**

- id
- name
- slug
- logo_url
- description
- cover_image_url
- country
- created_at
- updated_at

**Jerseys**

- id
- club_id
- name
- slug
- season
- jersey_type
- manufacturer
- description
- price
- currency
- condition
- authenticity_status
- external_url
- published
- created_at
- updated_at

**Jersey Images**

- id
- jersey_id
- image_url
- source_url
- source_platform
- attribution
- permission_status
- is_primary
- sort_order

**Jersey Attributes**

- id
- jersey_id
- attribute_name
- attribute_value

Adapt these entities to the existing database schema instead of blindly creating duplicate tables.

All records must have proper relationships and indexes.

## H. Homepage Layout Adjustments

For the initial jersey-focused homepage, use this section order:

1. Navigation.
2. Hero banner.
3. Featured Jerseys.
4. Explore Football Clubs.
5. Popular Collections.
6. Recently Added Jerseys.
7. National Teams.
8. Footer.

The hero banner should use an editorial football fashion direction.

Suggested headline:

"Your Club. Your Colors."

Supporting description:

"Explore football jerseys from iconic clubs and national teams, all in one collection."

CTA:
"Explore Jerseys"

Keep the design minimal and premium.

Avoid excessive football-themed decorations, neon colors, stadium backgrounds, or unnecessary animations.

The interface should still follow the KOLEKT and 1sLabs design identity.

## I. Future Scalability

Although the first release focuses on football jerseys, do not tightly couple the application to football-specific fields.

The overall product catalog should eventually support:

- Fashion.
- Perfume.
- Accessories.
- Electronics.
- Lifestyle products.
- Other merchandise.

Keep generic product, category, brand, image, and attribute structures reusable.

Football clubs should be represented as a specialized collection or brand entity without breaking the universal catalog architecture.

## J. Final Acceptance Criteria

The initial release is considered complete when:

- Homepage displays football jersey collections.
- Club logos appear above club names.
- Clicking a club opens its collection page.
- Each club can display multiple jersey products.
- Jersey details are accessible.
- Images are sourced and stored with proper metadata.
- Search and filtering work.
- Broken images have fallbacks.
- Database content is dynamically rendered.
- Mobile and desktop layouts work properly.
- No unauthorized Pinterest scraper is implemented.
- No admin dashboard is created.

Keep the experience polished, fast, minimal, and visually consistent.
