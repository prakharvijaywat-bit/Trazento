# Trazento LLP — Source recovery and audit report
Date: 28 December 2026

## Recovery
- Archive received and extracted successfully.
- 65 files recovered: 53 HTML files plus 12 supporting assets/scripts.
- No files were published or deployed by this audit.

## Contact number
- Confirmed primary number: +91 72239 04892.
- All 54 source occurrences inspected use the confirmed number; no occurrence of the previously reported alternate number was found.
- No phone-number edits were necessary.

## Findings requiring attention
1. The source archive contains 53 HTML pages and shared JavaScript/CSS assets. The public URLs use extensionless routing (for example `/contact` mapping to `contact.html`); a simple filesystem link checker therefore flags many valid routes. These must be tested against Cloudflare routing before changing links.
2. `contact.html` and `quote.html` submit to `/api/inquiry`. The archive does not include a corresponding Pages Functions source directory. The endpoint's actual deployment and Make/D1 delivery cannot be validated from this archive alone.
3. `analytics-v3.js` contains a GA4 measurement ID and consent-gated event tracking. The existence of tracking code does not prove current GA4 receipt or lead attribution.
4. `app-v3.js` contains demo/sample workflow content (including illustrative names and sample record values). Keep it clearly labelled as an example; do not present it as a real client case study.
5. `case-studies.html` and testimonial content require permission/authenticity review before treating named people or outcomes as verified endorsements.
6. `robots.txt` references `https://www.trazento.net/sitemap.xml`; the recovered sitemap lists extensionless canonical URLs. Confirm all listed URLs resolve and return canonical pages on production.
7. The archive contains no `_headers`, `_redirects`, `wrangler.toml`, `functions/` or package/build manifest. The current deployment appears to be a static asset deployment from the recovered file set; do not assume the API is included.
8. Several local links are extensionless routes. They are not automatically broken just because the matching physical file has a `.html` suffix. Preserve the URL scheme unless production route tests prove otherwise.

## Integration work added to the restoration branch
- Added `functions/api/inquiry.js` for `POST /api/inquiry`. It validates the request, enforces a per-IP hourly rate limit using a salted hash, writes the inquiry to D1, and dispatches the 17-column row payload to the existing Make website-lead webhook when configured.
- Added `migrations/0001_create_website_inquiries.sql` for the inquiry table, delivery state, and rate-limit table.
- Added `CLOUDFLARE-DEPLOYMENT.md` with the required D1 binding and secret setup plus a safe Preview-first test sequence.
- Cloudflare Pages automatically built and deployed the PR Preview successfully (Cloudflare deployment bot confirmed success and supplied a branch preview URL). The D1 database, Pages `DB` binding and environment secrets are still not provisioned. The Preview URL could not be fetched through the available page-inspection channel, so runtime form/API verification remains outstanding.

## Verification limits
- This is a source-level audit of the recovered archive, not a live authenticated audit of Search Console, GA4, Bing Webmaster, Cloudflare D1, Make or backup systems.
- GitHub restoration branch and pull request have been created and updated. Production `main` has not been changed.
- No DNS changes, D1 provisioning, production deployment, Search Console submissions, production test inquiries, or Google Business Profile actions were performed. A Cloudflare Pages PR Preview was auto-deployed successfully.

## Recommended next checks
1. Provision a Cloudflare D1 database, apply the migration, and bind it to Pages as `DB`; set `INQUIRY_HASH_SALT` and `MAKE_WEBSITE_LEAD_WEBHOOK_URL` as Cloudflare secrets.
2. Deploy a Cloudflare Pages Preview and test `/api/inquiry` with synthetic data; verify the D1 row and Make webhook delivery.
3. Confirm the Make webhook scenario is enabled and downstream lead-processing scenarios are configured before enabling production intake.
4. Test extensionless routes and representative forms in Preview; validate sitemap URLs, canonicals, structured data, accessibility and responsive behavior.
5. Obtain permission for any future client testimonial before publishing named quotes or company affiliations.
