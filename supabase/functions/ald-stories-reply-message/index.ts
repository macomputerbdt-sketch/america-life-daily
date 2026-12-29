// America Life Daily — Stories — Reply to a Contact message (9.91.58, Tanvir: same as newspaper, 100/day).
//
// Admin > Messages > "Send reply from site email": sends ONE reply via
// Resend (free 100/day shared with news email) from
// stories@americalifedaily.online to the sender's Gmail (Stories Supabase only, data separate).
//
// Safety rules baked in:
//  * Admin/owner password verified server-side on every call
//    (ald_stories_check_admin inside the RPCs). Named review-only admins cannot
//    read messages or reply.
//  * The recipient is NEVER taken from the browser. The browser sends
//    only {password, message_id, subject, message}; the sender Gmail is
//    read from stories_contact_messages via ald_stories_contact_message, so
//    this function cannot be used as a spam relay to arbitrary addresses.
//  * It is deliberately a SEPARATE function from ald-send-gmail: until
//    this one is deployed, calls 404 and nothing is sent (the Admin UI
//    then tells the owner to use the "Reply in Gmail" button instead).
//    Never add a reply mode to ald-send-gmail without the same guard —
//    an old deployed copy would treat unknown modes as a news send.
//  * Daily guard: refuses when ald_stories_email_status sent_today >= 100,
//    and logs the reply via ald_stories_mark_emailed so the free
//    limit stays honest. Reply text is stored privately on the message
//    row (ald_stories_contact_mark_replied) and status becomes 'replied'.
//  * No unsubscribe header: this is a one-to-one reply the sender asked
//    for by messaging us, not a newsletter. Footer says so.
//
// Deploy: Supabase Dashboard > Edge Functions > Create function
// "ald-stories-reply-message" in the STORIES project fvwruafwbvocowxyyjqw, paste this file, Verify JWT OFF (admin password check is the gate).
// Secret to set in STORIES project: RESEND_API_KEY (same Resend account; free 100/day shared with newspaper). Optional ALD_STORIES_EMAIL_FROM.
// SUPABASE_URL / SUPABASE_ANON_KEY are provided by Supabase itself.
// Prerequisite SQL: stories-reply-setup.sql + stories-check-admin-reply-fix.sql
// in Stories Supabase (reply RPCs use ald_stories_check_admin_raw: the
// login IP guard in ald_stories_check_admin must not block the Edge
// Function server IP; login guard itself stays untouched).

const SITE = "https://americalifedaily.online";
const CORS = {
  "Access-Control-Allow-Origin": SITE,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

async function rpc(name: string, args: Record<string, unknown>) {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !key) throw new Error("server not configured");
  const res = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  const text = await res.text();
  let data: unknown = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* keep null */ }
  if (!res.ok) {
    const msg = (data as { message?: string } | null)?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

function buildReply(subject: string, message: string, senderName: string, from: string, to: string) {
  const paras = message.split(/\n{2,}/).map((p) =>
    `<p style="margin:0 0 16px;font-size:16px;line-height:1.7;color:#24304a">${esc(p).replace(/\n/g, "<br>")}</p>`
  ).join("");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(subject)}</title>
<style>@media only screen and (max-width:620px){.ald-wrap{padding:14px 6px!important}.ald-head{padding:24px 18px 20px!important}.ald-body{padding:24px 20px 4px!important}.ald-title{font-size:21px!important}.ald-brand{font-size:23px!important}}</style></head>
<body style="margin:0;padding:0;background:#e9eef7;font-family:Arial,Helvetica,sans-serif;color:#14213d">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(subject)} — America Life Daily</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="ald-wrap" style="background:#e9eef7;padding:28px 12px">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 8px 30px rgba(20,33,61,.14)">
<tr><td class="ald-head" style="background:#003d99;background:linear-gradient(135deg,#003d99 0%,#0066ff 55%,#e8112d 130%);padding:30px 28px 26px;text-align:center">
<table role="presentation" cellpadding="0" cellspacing="4" align="center" style="margin:0 auto 14px"><tr>
<td style="background:#0066ff;color:#ffffff;font-size:26px;font-weight:800;width:46px;height:46px;text-align:center;border-radius:9px;line-height:46px">A</td>
<td style="background:#e8112d;color:#ffffff;font-size:26px;font-weight:800;width:46px;height:46px;text-align:center;border-radius:9px;line-height:46px">L</td>
<td style="background:#0066ff;color:#ffffff;font-size:26px;font-weight:800;width:46px;height:46px;text-align:center;border-radius:9px;line-height:46px">D</td>
</tr></table>
<div class="ald-brand" style="color:#ffffff;font-size:27px;font-weight:800;letter-spacing:.3px;line-height:1.2">America Life Daily</div>
<div style="color:#dbe7ff;font-size:14px;margin-top:7px">🌍 Stories & History</div>
</td></tr>
<tr><td style="height:5px;background:#e8112d;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td class="ald-body" style="padding:30px 30px 8px">
<p style="margin:0 0 6px;font-size:14px;color:#5b6472">Hello ${esc(senderName)}, thank you for your message to America Life Daily — Stories.</p>
<h1 class="ald-title" style="margin:0 0 18px;font-size:24px;line-height:1.35;color:#14213d">${esc(subject)}</h1>
${paras}
<p style="margin:0 0 20px;font-size:14px;line-height:1.7;color:#5b6472">You can reply to this email, or send a new message anytime through our <a href="${SITE}/stories/contact.html" style="color:#0066ff">Contact page</a>.</p>
</td></tr>
<tr><td style="background:#f4f6fb;border-top:1px solid #e2e8f2;padding:20px 28px 24px;text-align:center">
<div style="font-size:13px;font-weight:700;color:#14213d;margin-bottom:8px">America Life Daily</div>
<p style="margin:0;font-size:12px;line-height:1.7;color:#5b6472">
You are receiving this reply because you sent a message through the America Life Daily Stories Contact page.<br>
<a href="${SITE}/" style="color:#0066ff;text-decoration:none;font-weight:700">Website</a> ·
<a href="${SITE}/stories/privacy.html" style="color:#0066ff;text-decoration:none">Privacy Policy</a>
</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
  const text = `America Life Daily\nStories & History\n\nHello ${senderName}, thank you for your message to America Life Daily — Stories.\n\n${subject}\n\n${message}\n\nYou can reply to this email, or send a new message anytime: ${SITE}/stories/contact.html\n\nYou are receiving this reply because you sent a message through the America Life Daily Stories Contact page.\nPrivacy Policy: ${SITE}/stories/privacy.html`;
  return { from, to: [to], subject, html, text };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  let body: { password?: string; admin_name?: string; admin_password?: string; p_password?: string; message_id?: string; id?: string; subject?: string; reply_subject?: string; message?: string; reply_message?: string; reply_text?: string; body?: string; text?: string };
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }

  const password = String(body.password || body.admin_password || body.p_password || "");
  const messageId = String(body.message_id || body.id || "");
  const subject = String(body.subject || body.reply_subject || "").replace(/[\r\n]+/g, " ").trim().slice(0, 200);
  const message = String(body.message || body.reply_message || body.reply_text || body.body || body.text || "").trim().slice(0, 5000);
  if (!password) return json({ error: "Please log in again, then try replying." }, 401);
  if (!/^[0-9a-f-]{36}$/i.test(messageId)) {
    return json({ error: "Message not found — nothing was sent." }, 400);
  }
  if (!subject || !message) {
    return json({ error: "Please write a reply subject and message first — nothing was sent." }, 400);
  }

  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) {
    return json({
      error: "Email sending setup is not finished yet (Resend key missing) — nothing was sent. Use Reply in Gmail instead.",
      setup_pending: true,
    }, 503);
  }
  const from = Deno.env.get("ALD_STORIES_EMAIL_FROM") ||
    "America Life Daily Stories <stories@americalifedaily.online>";

  try {
    // Verifies admin/owner password; recipient comes from the stored row.
    const row = await rpc("ald_stories_contact_message", {
      p_password: password, p_id: messageId,
    }) as { sender_name?: string; sender_email?: string };
    const to = String(row?.sender_email || "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) {
      return json({ error: "Sender Gmail is missing — nothing was sent." }, 400);
    }

    // Shared free-plan guard (100/day with news email).
    try {
      const status = await rpc("ald_stories_email_status", { p_password: password }) as {
        sent_today?: number;
      };
      if ((status.sent_today || 0) >= 100) {
        return json({
          error: "Today's free email limit (100) is already used. Reply in Gmail, or send again tomorrow — nothing was sent now.",
          sent: 0,
        });
      }
    } catch { /* status RPC missing must not block a one-to-one reply */ }

    const email = buildReply(subject, message, String(row?.sender_name || "Reader"), from, to);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(email),
    });
    const resText = await res.text();
    if (!res.ok) {
      let detail = "";
      try { detail = (JSON.parse(resText) as { message?: string }).message || ""; } catch { /* ignore */ }
      console.error("Resend reply error", res.status, detail);
      return json({
        error: "The email service refused the reply — nothing was sent. Use Reply in Gmail instead." +
          (detail ? ` (${detail})` : ""),
      }, 502);
    }

    // Store reply + mark replied; count it in the shared daily log.
    // A logging failure must not undo a reply that already went out.
    try {
      await rpc("ald_stories_contact_mark_replied", {
        p_password: password, p_id: messageId,
        p_reply_subject: subject, p_reply_message: message,
      });
    } catch (e) { console.error("mark_replied failed", String(e)); }
    try {
      await rpc("ald_stories_mark_emailed", {
        p_password: password, p_email: to,
      });
    } catch (e) { console.error("mark_emailed failed", String(e)); }

    return json({ ok: true, sent: 1, message: "✓ Reply sent to the sender's Gmail." });
  } catch (e) {
    const msg = String((e as Error)?.message || e);
    if (/wrong password|owner only/i.test(msg)) {
      return json({ error: "Wrong admin password — nothing was sent. Log in again and retry." }, 401);
    }
    if (/message not found/i.test(msg)) {
      return json({ error: "Message not found — nothing was sent." }, 404);
    }
    if (/could not find|does not exist|404|schema cache/i.test(msg)) {
      return json({
        error: "Contact message backend is not activated yet (SQL setup pending) — nothing was sent. Use Reply in Gmail instead.",
        setup_pending: true,
      }, 503);
    }
    console.error("ald-stories-reply-message failed", msg);
    return json({ error: "Could not send the reply right now — nothing was sent. Use Reply in Gmail instead." }, 500);
  }
});
