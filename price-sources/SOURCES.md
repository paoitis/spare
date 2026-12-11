# Where Spare's suggested prices come from (researched Dec 10-11, 2026)

Spare only uses documented, permitted sources. A suggested price is always shown as an estimate with its source, store and date, and is only used when the user taps it.

## Used
- **Your own lists**: the last price you typed or read from a tag for the same barcode, same store/chain first, then any store. Stays on the device.
- **Open Prices** (`https://prices.openfoodfacts.org/api/v1/prices`), a crowdsourced shelf-price database run by Open Food Facts.
  - Docs: https://openfoodfacts.github.io/open-prices/guides/API/ and https://prices.openfoodfacts.org/api/docs ; about page: https://prices.openfoodfacts.org/about
  - License: ODbL for prices (credit Open Prices, share-alike for derived databases); proof images CC BY-SA 4.0. Spare shows individual prices with attribution and a link to the price record and does not redistribute a database.
  - Reading prices needs no account or key. CORS is open (answers `Access-Control-Allow-Origin` with the caller's origin, including `capacitor://localhost`). No numeric rate limit is published; Spare makes at most two requests per scanned item and caches answers on the device for about a day.
  - Query used: `product_code=<barcode>&currency=CAD&order_by=-date&size=50`, plus `location__osm_name__like=<chain>` only when the first page has no row for the chain the user typed. No coordinates are ever sent; the app compares the saved photo location with the `osm_lat/osm_lon` in the answer locally.
  - Coverage is thin: about 720 Canadian-dollar prices in total (Dec 2026), mostly Metro Vancouver, Ottawa and Montreal.
  - Contributing prices needs a logged-in Open Food Facts account and a proof photo, so Spare does not submit anything.

## Not used (and why)
- **Walmart Canada**: no public price API. The Marketplace API only serves approved sellers for their own items; the Affiliate API is documented for Walmart.com. Walmart Canada's terms of use are reported to prohibit robots and scrapers (search summary of https://www.walmart.ca/en/help/article/terms-of-use/e4f09ed615244a33b8493381499a07e1; the page itself showed a bot check when fetched, so the wording was not read directly), and the site blocks automated requests. https://walmart.io/apidocs/affiliates/introduction
- **Loblaw / PC Express / Real Canadian Superstore / No Frills**: no public API or feed. The `api.pcexpress.ca` endpoints used by their own sites and app are private and undocumented; third-party sellers of scraped data (Scavio, Apify actors, etc.) are not used.
- **Flipp**: FlyerKit is partner-only (access token from a Flipp account manager, no self-service signup). https://api.flipp.com/flyerkit/v3.0/documentation
- **Save-On-Foods, Sobeys/Safeway, Costco**: no public API; only third-party scrapers/aggregators exist.
- Any scraping of store websites, private mobile-app endpoints, or reselling of scraped data: not used (terms of use, they break without notice, and browsers block them with CORS).
