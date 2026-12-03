# INDR EV Deployment Notes

This is a fully static frontend application for INDR EV.

## Deployment Options

Since this project contains only static assets (HTML, CSS, JS, images, etc.), it can be deployed on any static hosting provider.

### GitHub Pages (Recommended)
Push to `main` to publish through `.github/workflows/pages.yml`. The repository's
Pages source is GitHub Actions. No build step is required.

Live site: https://just-poet.github.io/indr-ev-final/

## Editing And Preview

Page content lives in the templates in `index.html`; hash routing and calculators
live in `app.js`. The active responsive stylesheet is `site.css`. The original
`styles.css` is retained as a reference and is no longer loaded.

The Partners page is available at `#partners`. Update its navigation link,
template and the homepage logo strip together when adding partners.

The Credits & Privacy page is available at `#legal` from the footer. Font and
icon files are self-hosted with their original licences in `assets/vendor/`.
See `THIRD_PARTY_NOTICES.md` for credits and `RIGHTS_REVIEW.md` for the rights
inventory, owner permission confirmation and unresolved review items. These
records are not a legal clearance or a guarantee against claims.

Run `node scripts/check-asset-licences.cjs` to check local resource references
and bundled notices after editing the site.

Run `node scripts/preview.cjs` to preview at http://localhost:4173.

## December 2026 Catalogue Update

Franchise list prices: 44 kW AC dual gun Rs. 5 lakh; 120 kW DC dual gun Rs. 30
lakh; 180 kW DC dual gun Rs. 40 lakh. Applicable GST is additional. Prices for
22 kW AC single gun and 60 kW DC dual gun are on request. The owner corrected the
catalogue's printed Rs. 35 lakh 180 kW price to Rs. 40 lakh.

Active station names, addresses and four Google Maps URLs follow the owner-supplied
catalogue. The Valdore Estate by Bright Ferns Global Google Maps URL was supplied
separately by the owner. These are external links, not embedded Google map assets.

Both host and franchise calculators use the selected list price, an illustrative
Rs. 10/kWh net margin and 30 days/month. Default energy figures are editable
examples, not forecasts: 70 kWh for 44 kW, 420 kWh for 120 kW, and 490 kWh for
180 kW, matching the catalogue's base energy scenarios. The 180 kW example uses
the owner's Rs. 40 lakh price and therefore shows 28 months simple payback. The
displayed simple payback excludes GST, additional site/civil and power-connection
costs, revenue sharing, financing and income tax, as described beside the calculator.
Run `node scripts/test-franchise-calculator.cjs` to check the pricing calculations.

## Delhi Map Background

The background is a self-hosted vector map generated from OpenStreetMap data.
Cars follow four connected, closed loops on the actual road geometry. Rendering
and animation share the same SVG coordinates so resizing cannot move cars off
their roads. Animation pauses when the tab is hidden or reduced motion is set.

The background needs no API key, paid map plan, external map library or runtime
map service. Its static files have no service-imposed expiry. The usual website
hosting and browser support requirements still apply.

To regenerate and validate every animation segment, run:

```sh
node scripts/build-delhi-map.cjs
node scripts/test-delhi-map.cjs
```

`assets/map/delhi-source.json` contains the small ODbL source extract. To refresh
it, download the NewDelhi `.osm.pbf` from BBBike, install Python's `osmium`
package, run `python scripts/extract-delhi-map.py path/to/NewDelhi.osm.pbf`, then
run the Node build command above. Only the generated SVG is loaded by visitors.
See `assets/map/LICENSE.md` for source attribution and licensing.

## Partner Brand Sources

The partner list was supplied by INDR EV. Descriptions summarise the brands'
public information without implying charger availability at every outlet.

- IndianOil: https://iocl.com/ and https://iocl.com/corporate-logo
- IndianOil logo: https://commons.wikimedia.org/wiki/File:Indian_Oil_Logo.svg
- SUB91: https://sub91.in/
- Barista: https://www.barista.co.in/
- The Chocolate Room: https://www.thechocolateroomindia.com/
- Evara Spa & Resort, Ramnagar: https://evararesort.com/

Logos are stored in `assets/partners/` and retain their original brand colours.
The IndianOil logo is sourced from Wikimedia Commons; the other logos come from
the brands' own websites. All brand names and logos belong to their respective
owners.
The owner confirmed permission for all images and partner logos on 20 October
2026. Keep the underlying written permission records; a public download URL is
not treated as a licence or as evidence of that permission.

### Vercel / Netlify
1. Log in to Vercel or Netlify.
2. Select "Add New Project" and import your GitHub repository.
3. Keep default settings (no build command is required).
4. Deploy the project. Wait for it to build and check the live URL.

## Architecture Guidelines
- **Fully Static**: The website doesn’t rely on any backend components. All content is managed directly within the frontend.
- **No Environment Variables**: No secrets, auth tokens, or session variables are required.
- **Contact Forms**: As the website has no backend, the submission of forms directly interfaces via standard mailto links or external third party tools instead of an internal backend API.
