/**
 * Contact form worker for soyrigby.com
 *
 * - Serves the static site via the `assets` binding (default behavior).
 * - Handles POST /api/contact:
 *     1. Reads the form fields (nombre, email, telefono, comentarios).
 *     2. Validates the Cloudflare Turnstile token (human certification).
 *     3. Sends an email via Resend, or returns a JSON error.
 *
 * Secrets required (set with `wrangler secret put <NAME>`):
 *   - TURNSTILE_SECRET_KEY  Turnstile secret key (server-side)
 *   - RESEND_API_KEY        Resend API key
 *
 * Vars (in wrangler.jsonc, not secret):
 *   - CONTACT_TO            destination inbox for submissions
 *   - CONTACT_FROM          verified Resend sender (e.g. "Rigby <web@soyrigby.com>")
 */

const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const RESEND_API_URL = "https://api.resend.com/emails";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function verifyTurnstile(token, secret, ip) {
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);

  const res = await fetch(TURNSTILE_VERIFY_URL, { method: "POST", body });
  const data = await res.json();
  return data.success === true;
}

async function sendEmail(env, { nombre, email, telefono, comentarios }) {
  const html = `
    <h2>Nuevo mensaje desde soyrigby.com</h2>
    <p><strong>Nombre:</strong> ${escapeHtml(nombre)}</p>
    <p><strong>E-mail:</strong> ${escapeHtml(email)}</p>
    <p><strong>Teléfono:</strong> ${escapeHtml(telefono || "—")}</p>
    <p><strong>Comentarios:</strong></p>
    <p>${escapeHtml(comentarios).replace(/\n/g, "<br>")}</p>
  `;

  const res = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: env.CONTACT_TO,
      reply_to: email,
      subject: `Contacto web — ${nombre}`,
      html,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Resend error ${res.status}: ${detail}`);
  }
}

async function handleContact(request, env) {
  let fields;
  const contentType = request.headers.get("content-type") || "";
  try {
    if (contentType.includes("application/json")) {
      fields = await request.json();
    } else {
      const form = await request.formData();
      fields = Object.fromEntries(form.entries());
    }
  } catch {
    return json({ error: "Solicitud inválida." }, 400);
  }

  const nombre = (fields.nombre || "").trim();
  const email = (fields.email || "").trim();
  const telefono = (fields.telefono || "").trim();
  const comentarios = (fields.comentarios || "").trim();
  const token = fields["cf-turnstile-response"];

  // Validate required fields.
  if (!nombre || !email || !comentarios) {
    return json(
      { error: "Por favor completa nombre, e-mail y comentarios." },
      400
    );
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return json({ error: "El e-mail no es válido." }, 400);
  }

  // Validate the human certification.
  if (!token) {
    return json({ error: "Verifica que no eres un robot." }, 400);
  }
  const ip = request.headers.get("CF-Connecting-IP");
  const human = await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, ip);
  if (!human) {
    return json({ error: "La verificación anti-robot falló. Intenta de nuevo." }, 403);
  }

  // Send the email.
  try {
    await sendEmail(env, { nombre, email, telefono, comentarios });
  } catch (err) {
    console.error(err);
    return json({ error: "No se pudo enviar el mensaje. Intenta más tarde." }, 502);
  }

  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact") {
      if (request.method === "OPTIONS") {
        return new Response(null, { headers: CORS_HEADERS });
      }
      if (request.method !== "POST") {
        return json({ error: "Método no permitido." }, 405);
      }
      return handleContact(request, env);
    }

    // Anything else: serve a static asset.
    return env.ASSETS.fetch(request);
  },
};
