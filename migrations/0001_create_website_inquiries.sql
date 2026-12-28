-- Trazento website inquiry intake (Cloudflare D1)
CREATE TABLE IF NOT EXISTS website_inquiries (
  id TEXT PRIMARY KEY,
  received_at TEXT NOT NULL,
  intent TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  service TEXT,
  message TEXT NOT NULL,
  page_url TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  consent_evidence TEXT NOT NULL DEFAULT 'Not requested',
  payload_json TEXT NOT NULL,
  make_status TEXT NOT NULL DEFAULT 'pending',
  make_attempted_at TEXT,
  make_error TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_website_inquiries_make_status
  ON website_inquiries(make_status, received_at);
CREATE INDEX IF NOT EXISTS idx_website_inquiries_email
  ON website_inquiries(email, received_at);
CREATE TABLE IF NOT EXISTS inquiry_rate_limits (
  ip_hash TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_hash, window_start)
);
CREATE INDEX IF NOT EXISTS idx_inquiry_rate_limits_window
  ON inquiry_rate_limits(window_start);
