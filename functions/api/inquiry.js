const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

const text = (value, max = 3000) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validId = value => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

async function dispatchToMake(env, record) {
  const endpoint = env.MAKE_WEBSITE_LEAD_WEBHOOK_URL || env.MAKE_URL;
  if (!endpoint) return;
  const sheetBody = {
    values: [[
      record.id, record.receivedAt, record.intent, record.name, record.email,
      record.phone, record.company, record.service, record.message, record.pageUrl,
      record.utmSource, record.utmMedium, record.utmCampaign,
      record.consentEvidence, "Pending", "", ""
    ]]
  };
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: record.id, sheet_body: sheetBody }),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("Make webhook returned HTTP " + response.status);
    await env.DB.prepare(
      "UPDATE website_inquiries SET make_status = 'accepted', make_attempted_at = ?, make_error = NULL WHERE id = ?"
    ).bind(new Date().toISOString(), record.id).run();
  } catch (error) {
    await env.DB.prepare(
      "UPDATE website_inquiries SET make_status = 'pending', make_attempted_at = ?, make_error = ? WHERE id = ?"
    ).bind(new Date().toISOString(), String(error?.message || "Delivery failed").slice(0, 500), record.id).run();
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.DB || !(env.INQUIRY_HASH_SALT || env.MAKE_URL)) {
    return json({ error: "Inquiry storage is not configured." }, 503);
  }
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "Origin not allowed." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return json({ error: "Expected application/json." }, 415);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON." }, 400);
  }

  // Honeypot: silently accept bots without storing or forwarding anything.
  if (text(body.website, 200)) return json({ id: validId(body.id) ? body.id : crypto.randomUUID() });

  const name = text(body.name, 160);
  const email = text(body.email, 160).toLowerCase();
  const message = text(body.need, 3000);
  const intent = text(body.intent, 40) || "Inquiry";
  if (!name || !validEmail(email) || !message) {
    return json({ error: "Name, a valid email and a business requirement are required." }, 400);
  }
  if (!["Inquiry", "Quote", "Consultation", "Assessment"].includes(intent)) {
    return json({ error: "Unsupported request type." }, 400);
  }

  const now = new Date();
  const windowStart = Math.floor(now.getTime() / 3600000);
  const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await sha256((env.INQUIRY_HASH_SALT || env.MAKE_URL) + ":" + clientIp);
  await env.DB.prepare(
    "INSERT INTO inquiry_rate_limits (ip_hash, window_start, request_count) VALUES (?, ?, 1) " +
    "ON CONFLICT(ip_hash, window_start) DO UPDATE SET request_count = request_count + 1"
  ).bind(ipHash, windowStart).run();
  const limit = await env.DB.prepare(
    "SELECT request_count FROM inquiry_rate_limits WHERE ip_hash = ? AND window_start = ?"
  ).bind(ipHash, windowStart).first();
  if ((limit?.request_count || 0) > 5) return json({ error: "Too many requests. Try again later." }, 429);

  const id = validId(body.id) ? body.id : crypto.randomUUID();
  const receivedAt = now.toISOString();
  const record = {
    id, receivedAt, intent, name, email,
    phone: text(body.phone, 60),
    company: text(body.company, 160),
    service: text(body.service, 120),
    message,
    pageUrl: text(body.source, 500),
    utmSource: text(body.utm_source, 160),
    utmMedium: text(body.utm_medium, 160),
    utmCampaign: text(body.utm_campaign, 160),
    consentEvidence: body.marketing === true ? "Marketing consent: true" : "Not requested"
  };

  const insert = await env.DB.prepare(
    `INSERT INTO website_inquiries
      (id, received_at, intent, full_name, email, phone, company, service, message,
       page_url, utm_source, utm_medium, utm_campaign, consent_evidence, payload_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO NOTHING`
  ).bind(
    record.id, record.receivedAt, record.intent, record.name, record.email,
    record.phone, record.company, record.service, record.message, record.pageUrl,
    record.utmSource, record.utmMedium, record.utmCampaign, record.consentEvidence,
    JSON.stringify(record)
  ).run();

  if (insert.meta?.changes === 0) return json({ id, duplicate: true });
  if (env.MAKE_WEBSITE_LEAD_WEBHOOK_URL || env.MAKE_URL) {
    if (context.waitUntil) context.waitUntil(dispatchToMake(env, record));
    else await dispatchToMake(env, record);
  }
  return json({ id, stored: true, sync: (env.MAKE_WEBSITE_LEAD_WEBHOOK_URL || env.MAKE_URL) ? "queued" : "pending" }, 202);
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
}
