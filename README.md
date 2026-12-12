## Version 1.1 release

- Replaced the standalone square “M” marks in the navigation headers, leadership visual, product-catalogue header and footers with the complete supplied Mass Corporation logo image.
- Updated the browser favicon using the complete logo artwork; no part of the logo was cropped.
- Preserved the homepage opening animation and the separate SVG emblem in the homepage business-model panel unchanged.
- Kept release numbering out of the public-facing website.

## Version 1.0 release

- Removed the opening-screen phrase “Institutional Supply Precision”; retained “Mass Corporation” and “Quality You Can Trust”.
- Renamed the principal partner to **JT Drugs & Nutraceuticals** throughout the public website and project documentation.
- Rebuilt the leadership visual as a clean, text-free corporate silhouette with a discreet Mass “M” emblem; moved the **26+ years** experience statistic into a separate highlighted card.
- Removed ASTAVIT and CARTIFLEX MAX from the active product catalogue.
- Added dynamic dosage-form filters (Tablets, Capsules, Syrups, Drops and any additional forms discovered from product data), with counts and combined filtering alongside search/category filters.
- Validated the active product records, local artwork, catalogue filters, product detail dialogs, navigation, opening animation and responsive layouts.
- Kept release numbering out of the public-facing website.

# Mass Corporation Website — Version 1.1

A responsive corporate website for **Mass Corporation**, a pharmaceutical dealership and distribution business in Bangladesh.

The public-facing website presents Mass Corporation as a **pharmaceutical dealership and distributor**. It does not describe the company as a nutraceutical manufacturer or importer. Nutraceuticals are a category represented in the current product catalogue, not the identity or full scope of the company.

## Project structure

| File / folder | Purpose |
|---|---|
| `index.html` | Company overview, original opening animation, operating model, strategic partners, E-Trade licence, Founder & Director profile and contact details. |
| `products.html` | General product portfolio, search, data-driven filters and accessible product-detail dialog. |
| `products.json` | Editable product catalogue, including composition, packaging facts, source notes and image galleries. The site accepts any number of records. |
| `catalog.js` | Loads product data, generates cards, generates category and dosage-form filters, opens deep-linked product details, and controls image galleries. |
| `portfolio.js` | Builds the homepage product-category cards from categories present in `products.json`. |
| `styles.css` | Shared visual system, responsive catalogue cards and product-detail dialog. |
| `site.js` | Navigation behaviour, current year and homepage opening animation. |
| `assets/products/` | Locally bundled product packshots, packaging images and ingredient panels supplied by Mass Corporation. |
| `assets/leadership/` | Illustrative formal-suit silhouette used in the Founder & Director profile. |
| `assets/mass-corporation-logo.webp` | Complete square Mass Corporation logo supplied by the company; used in navigation, leadership, product-catalogue header and footer. |
| `assets/favicon.png`, `assets/favicon.ico` | Full-image browser favicon renditions generated from the same supplied square logo, without cropping. |
| `LICENSE` | Project licence. |

## Company information shown on the website

- **Company:** Mass Corporation
- **Business:** Pharmaceutical dealership and distribution
- **Licence:** E-Trade Licensed
- **Founder & Director:** Ashraful Haque Mithu
- **Experience:** 26+ years in the pharmaceutical field
- **Qualifications:** B.Sc. (Honours) in Physics, M.Sc. in Physics, MBA (Marketing)
- **Phone:** +88 01916884990
- **Email:** mass.corp25@outlook.com; masscp.23@gmail.com
- **Office:** 85/1 Purana Paltan, Dhaka 1000, Bangladesh
- **Opening-screen slogan:** Quality You Can Trust

The internal release number is used for project maintenance only. It is not displayed on the public-facing website.

## Product catalogue

The product page remains a general **Our Products** page for Mass Corporation's dealership and distribution portfolio. Product category and dosage form are separate data fields. Product cards and detail profiles are generated from `products.json`; there is no fixed product-count assumption. Category filters appear automatically when the catalogue spans more than one category. A separate dosage-form filter is generated from the actual forms in the data (for example Tablets, Capsules, Syrups and Drops), and can be combined with category filtering and search.

Selecting a product card opens its detailed profile. The product detail dialog includes:

1. Product name, category and dosage form.
2. A gallery of available packshots, packaging images and composition panels.
3. Product facts such as pack presentation and flavour, where the supplied materials state them.
4. A composition table with ingredient names and strengths as transcribed from the source material.
5. Product-specific notes when source pages conflict or a specification is not confirmed.
6. A link to the corresponding partner product listing where a verified public URL is available.

### Current product entries

| Product | Form | Detail status |
|---|---|---|
| BIOTIC Z | Dry Syrup | Pack and composition panels supplied; one ingredient quantity differs between source panels and is flagged. |
| CALCITRATE | Tablet | Composition and 2 × 15 presentation transcribed from supplied material. |
| NEUROFORT | Tablet | Composition and 2 × 15 presentation transcribed from supplied packaging artwork; partner-page mismatch is flagged. |
| SUPER D3 | Dry Syrup | Vitamin D3 strength, pack presentation and flavour transcribed from supplied material. |
| WONDERGOLD | Tablet | Full ingredient table and 2 × 15 presentation transcribed from supplied material. |

### Product image assets

The supplied Wonderment archive contained product artwork for five products. Those images are copied into the project and served locally:

- `assets/products/biotic-z/`
- `assets/products/calcitrate/`
- `assets/products/neurofort/`
- `assets/products/super-d3/`
- `assets/products/wondergold/`

The supplied promotional brochure spreads contain therapeutic/health claims, indications and administration directions. Those promotional panels are not displayed in the public gallery. Neutral product/packaging images and the factual ingredient/pack information have been used instead. The brochure details are transcribed only where they identify ingredients, strengths or pack facts.

### Source discrepancies and verification notes

- **BIOTIC Z:** one ingredient-summary panel prints *Lactobacillus acidophilus 417 mg*, while the detailed brochure lists *Lactobacillus acidophilus 2.5 billion CFU*. The product profile includes the detailed strain table and clearly flags the discrepancy for confirmation.
- **NEUROFORT:** the current Wonderment webpage repeats BIOTIC Z's zinc/prebiotic/probiotic oral-solution wording under a tablet title. The profile therefore uses the NEUROFORT ingredient panel in the supplied product artwork and flags the partner-page mismatch.

### Adding or updating products

Add a new object to `products.json` with a unique `id`, `name`, `displayName`, `category`, `categorySlug`, `form` and `formSlug`. Add `sourceUrl` only when a verified public partner product page exists; `partnerName` can be shown without an external link. Optional fields include:

- `intro` and `summary`
- `compositionTitle` and `composition` (an array of `{ "name": "Ingredient", "amount": "Quantity" }`)
- `facts` (an array of `{ "label": "Pack information", "value": "..." }`)
- `dataNotes` (an array of `{ "type": "info|warning", "title": "...", "text": "..." }`)
- `gallery` (an array of `{ "src": "...", "alt": "...", "caption": "..." }`)
- `presentations` for one brand with multiple dosage forms, each with its own ingredient list and pack facts
- `detailSections` for storage or other factual product notes
- `partnerName` and `dataSource`

The homepage category cards and product cards are generated from the JSON data. Category and dosage-form filters appear automatically when multiple options are present. Dosage forms are generated from product data, and adding a new presentation or form does not require editing the page structure or JavaScript. Keep image files under `assets/products/<product-id>/` and use relative paths so the site works when hosted from GitHub Pages.


## JT Drugs & Nutraceuticals product range

The active catalogue includes the retained Wonderment portfolio alongside seven JT Drugs & Nutraceuticals product lines:

| Product | Form / presentation | Pack information |
|---|---|---|
| K-Dbon | Tablet | 3 × 10 tablets |
| Baby Growth | Pediatric drops and syrup | Drops: 60 mL, strawberry flavour; syrup: 100 mL |
| NV-Protex | Capsule | 3 × 10 capsules |
| Ostevia-Pro | Film-coated tablet | 3 × 10 tablets |
| FemoQ-Pro | Capsule | 3 × 10 capsules |
| D-Growth | Syrup | 100 mL, measuring cup shown on carton |
| CHOLI-200K | Soft gelatin capsule | 8 capsules |

The Bengali `products-details.txt` supplied by Mass Corporation was translated into English for the JT Drugs & Nutraceuticals product records. Product composition and pack data were checked against the supplied JT Drugs & Nutraceuticals carton photographs wherever a clear label was visible. For example, the K-Dbon carton provides exact strengths not stated in its Bengali narrative.

Baby Growth is represented as one product line with two presentation-specific composition groups: Pediatric Drops and Syrup. The supplied photograph shows the drops carton; no separate syrup carton photograph was supplied. The syrup pack size (100 mL) comes from the supplied text. Ingredient groups with no stated strengths are marked as such rather than assigned invented amounts.

JT Drugs & Nutraceuticals products are attributed to JT Drugs & Nutraceuticals within their product details. They do not have external product-page links because no verified public JT Drugs & Nutraceuticals product URL was supplied. The existing Wonderment source links remain unchanged.

### Public-information review

The supplied Bengali/English product notes include indications, disease-specific claims, efficacy statements and age-based dosage instructions. The public catalogue does not publish those claims or dose schedules as website promotion. It includes composition, dosage form, pack details, and selected storage and safety information, with a reminder to verify these against current approved product labels and inserts. Obtain a regulatory review before making additional therapeutic claims or usage directions publicly available.

## Strategic partners

The homepage identifies **Wonderment** and **JT Drugs & Nutraceuticals** as Mass Corporation's two principal strategic partners, alongside a wider partner network. Wonderment's logo and official website link are included. JT Drugs & Nutraceuticals remains a text wordmark because an authoritative public logo/website was not verified.

## Run locally

The product page loads `products.json`, so run the project through a local web server instead of opening HTML files directly with a `file://` URL.

With Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

## Version 0.11 historical update notes

- Added seven JT Drugs & Nutraceuticals product lines with English product details and locally bundled carton images.
- Added per-presentation ingredient tables for Baby Growth Pediatric Drops and Syrup.
- Extended the catalogue to display partner names without requiring external product URLs.
- Added composition, pack details, storage and source-provided safety notes where supported by the supplied text and packaging.
- See “JT Drugs & Nutraceuticals product range” above for the source and publication notes.

## Version 0.10 historical update notes

- Restored the previous product-card-to-details interaction as a keyboard-accessible product-detail dialog.
- Added shareable product-detail hashes (`products.html#product=<id>`), Escape-to-close behaviour, focus return and a click-to-change image gallery.
- Rebuilt product profiles around factual composition, pack presentation and flavour details transcribed from the Mass Corporation-supplied product archive and PDF.
- Added locally bundled WebP product images for BIOTIC Z, CALCITRATE, NEUROFORT, SUPER D3 and WONDERGOLD.
- Retained ASTAVIT's partner image because no ASTAVIT image was supplied; kept CARTIFLEX MAX artwork neutral because no verified image was supplied.
- Added full ingredient tables for CALCITRATE, NEUROFORT, SUPER D3 and WONDERGOLD, and the probiotic-strain table for BIOTIC Z.
- Recorded the BIOTIC Z 417 mg / CFU discrepancy and the CARTIFLEX MAX / NEUROFORT partner-page description mismatch rather than guessing.
- Removed the fixed “7 products currently listed”, static dosage-form summary and “Partner product references” hero metadata row; the catalogue also avoids a visible fixed product-count banner or dosage-form chip row.
- Preserved a general Products portfolio for the dealership business; Nutraceuticals remains a product category rather than a corporate identity.
- Kept the internal release number off public-facing pages.

## Before publishing

1. Confirm that each product remains part of Mass Corporation's current dealership portfolio.
2. Ask Wonderment to confirm the BIOTIC Z Lactobacillus acidophilus amount and the published NEUROFORT description mismatch.
3. Obtain the current approved product labels and inserts, then reconcile the transcribed strengths and pack details.
4. Confirm Mass Corporation's permission to reproduce the product imagery and specifications.
5. Have all public product information reviewed for applicable Bangladesh regulatory and DGDA requirements before launch. The public catalogue intentionally omits treatment claims, indications and administration directions pending appropriate review.
6. Test the website on a real phone and desktop browser before publishing.

## Deployment

This is a static website and can be hosted on GitHub Pages or any standard static hosting service. Keep all project files in the same root directory so the catalogue can load its JSON data and local image assets.
