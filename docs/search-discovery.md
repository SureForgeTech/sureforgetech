# Search discovery and structured product information

This document records the search-discovery policies, structured-data conventions, and monthly review cadence for `https://sureforgetech.com/`.

## Crawler policy and `llms.txt`

- **`public/robots.txt`** is repository-controlled. It permits standard search engines (`Googlebot`, `Bingbot`, `Applebot`) and user-requested AI fetchers (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, `Claude-User`), disallows named AI training crawlers (`GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`, `meta-externalagent`, `Bytespider`, `Applebot-Extended`, `Amazonbot`, `Diffbot`, `cohere-ai`, `MistralAI-Training`, `anthropic-ai`, `Claude-Web`, `omgili`), and declares `Sitemap: https://sureforgetech.com/sitemap-index.xml`.
- **`public/llms.txt`** provides a concise, factual Markdown summary of SureForgeTech, the product portfolio, guides, distinct URL conventions, availability, and public source links.
- **`scripts/pages-headers.mjs`** sets `Content-Type: text/plain; charset=utf-8` on `/robots.txt`, `/llms.txt`, and `/.well-known/security.txt` while keeping the strict HTML CSP, HSTS (`max-age=31536000`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy` intact.

## URL boundaries and structured data

- **Distinct URLs by audience:** Product overview pages live under `/products/<slug>/` (scope, platform, availability, buyer FAQs). Technical guides and documentation live under `/docs/` (including `/docs/guides/governed-ai/`, `/docs/guides/evidence-automation/`, and `/docs/guides/product-comparison/`).
- **Shared JSON-LD graph (`src/layouts/SiteLayout.astro`):** Every corporate page reuses the canonical `Organization` (`#organization`) and `WebSite` (`#website`) nodes, emits OpenGraph and Twitter sharing tags, and appends `BreadcrumbList` (`#breadcrumb`) and `FAQPage` (`#faq`) nodes directly from the visible breadcrumbs and FAQ entries rendered on the page.
- **Product pages (`src/pages/products/[slug].astro`):** Reuse the `SoftwareApplication` (`#software`) node linked to `#organization`, `#website`, `#webpage`, and `#breadcrumb`, paired with visible buyer FAQs and matching `FAQPage` structured data.

## Verification checks

### Local build verification

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm run check:discovery
```

`scripts/check-discovery.mjs` verifies every built HTML page's canonical URL, sharing metadata, JSON-LD syntax and required node types, `robots.txt` rules, `llms.txt` URLs, `sitemap-index.xml` / `sitemap-0.xml`, and generated `_headers` / `_worker.js` security policies.

### Live response header & HTTPS check (after deployment)

```sh
for path in / /robots.txt /llms.txt /.well-known/security.txt /sitemap-index.xml /products/policyforge/ /docs/guides/product-comparison/; do
  echo "=== $path ==="
  curl -sSI "https://sureforgetech.com$path" | grep -iE '^(HTTP/|content-type:|strict-transport-security:|content-security-policy:|x-frame-options:|x-content-type-options:|referrer-policy:|location:)'
done
```

Confirm:
- Every URL responds with `HTTP/2 200` over HTTPS (and `http://sureforgetech.com/` redirects to HTTPS).
- `/robots.txt`, `/llms.txt`, and `/.well-known/security.txt` return `text/plain; charset=utf-8`.
- HTML responses return the enforced `Content-Security-Policy` with a fresh nonce and all baseline security headers.

## Lightweight monthly search and AI-referral review

Run a 15-minute review once per month (first week of the month):

1. **Search Console / Bing Webmaster check:** Review indexed URLs vs. `https://sureforgetech.com/sitemap-index.xml`, check for crawl errors, redirect loops, or canonical mismatches between `/products/...` and `/docs/...`.
2. **AI-referral and top-landing check:** Review top landing pages and referrers (including search engines and AI-assisted answer referrers such as `chatgpt.com`, `claude.ai`, `perplexity.ai`) in Cloudflare Analytics or web analytics; note which product pages and guides are visited.
3. **Accuracy & freshness check:** Verify that product availability statuses, open-source install commands, and source links match across `src/data/products.js`, `src/data/portfolio.js`, `src/pages/open-source/index.astro`, `src/content/docs/docs/guides/product-comparison.mdx`, and `public/llms.txt`.
4. **Policy & header check:** Run the live `curl -sSI` check above to confirm Cloudflare managed rules or Pages changes have not overwritten `/robots.txt`, `/llms.txt`, or security headers.
5. **Track follow-ups:** If anything drifted, open a bounded issue in `SureForgeTech/sureforgetech`.
