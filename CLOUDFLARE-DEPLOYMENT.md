# Trazento Cloudflare Pages + D1 setup

## Pages Functions
The repository now contains a D1-backed `POST /api/inquiry` endpoint. It requires a D1 binding named `DB` and optionally forwards accepted inquiries to the existing Make website-lead webhook.

## D1 migration
Create a D1 database in Cloudflare, apply `migrations/0001_create_website_inquiries.sql` to the remote database, and bind it to the Pages project using the exact binding name `DB`.

## Secrets
Set these as Cloudflare Pages environment variables for Preview and Production:
- `MAKE_WEBSITE_LEAD_WEBHOOK_URL`: the Make webhook URL for `TZ-01 | Website Lead Capture`.
- `INQUIRY_HASH_SALT`: a random secret used to hash client IPs for rate limiting.

Never commit either value to Git.

## Safe release sequence
1. Create/bind D1 and apply the migration.
2. Set the two variables as secrets.
3. Deploy a Preview build.
4. Submit one synthetic inquiry and verify the D1 row and `Website Lead Inbox` row.
5. Confirm Make scenarios `TZ-01`, `TZ-03` and `TZ-06` are correctly configured before enabling production processing.
6. Promote to Production only after the preview checks pass.

`/api/inquiry` returns HTTP 503 until D1 is bound. Use synthetic test data first.
