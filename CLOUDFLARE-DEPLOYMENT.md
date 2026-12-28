# Trazento Cloudflare Pages + D1 setup

## Pages Functions
The repository contains a D1-backed `POST /api/inquiry` endpoint. It requires the Pages D1 binding named exactly `DB`.

## D1 migration
The Pages project already shows a D1 binding named `DB` pointing to the `trazento` database. The SQL schema still must be applied to that database:
`migrations/0001_create_website_inquiries.sql`.

In Cloudflare Dashboard, open Workers & Pages → D1 SQL Console → select `trazento` → run the migration SQL. Verify that both `website_inquiries` and `inquiry_rate_limits` tables exist before testing the API.

## Pages secrets
The Production Pages settings currently show an existing encrypted secret named `MAKE_URL`. The endpoint now accepts either `MAKE_WEBSITE_LEAD_WEBHOOK_URL` or this existing `MAKE_URL` secret as the Make webhook endpoint.

For IP hashing, set a dedicated random `INQUIRY_HASH_SALT` secret when possible. Until then, the endpoint uses the existing `MAKE_URL` secret as a fallback salt. Do not expose either secret in Git or client-side code.

Preview and Production have separate environment variables. Configure the Make webhook secret and hash salt in Preview as well as Production before testing each environment.

## Safe release sequence
1. Apply the D1 migration and verify both tables exist.
2. Confirm the encrypted `MAKE_URL` secret contains the TZ-01 website lead webhook URL, or set `MAKE_WEBSITE_LEAD_WEBHOOK_URL` to that URL.
3. Configure the same webhook secret in the Preview environment; set a dedicated `INQUIRY_HASH_SALT` secret in both environments if available.
4. Test a synthetic inquiry in Preview only. Verify the D1 row and the matching row in the `Website Lead Inbox` Google Sheet.
5. Keep TZ-03 and TZ-06 paused until the downstream mappings, duplicate handling and CRM behavior are reviewed.
6. Promote to Production only after Preview storage and Make delivery are verified.

The API returns HTTP 503 until D1 is bound and at least one accepted secret is configured. Do not enable outbound email automation as part of this release.
