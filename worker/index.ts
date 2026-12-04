// joshuasol.com edge Worker.
// - www.joshuasol.com redirects to the apex.
// - POST /api/contact emails the enquiry to CONTACT_TO (a verified Email Routing address, set as a secret).
// - studio.joshuasol.com serves the pages built under /studio/ at its own root
//   (studio.joshuasol.com/tender -> dist/studio/tender.html); joshuasol.com/studio/* redirects there.
// - Everything else is served from the static Astro build in dist/.

type WorkerEnv = Env & { CONTACT_TO?: string };

const APEX = 'joshuasol.com';
const STUDIO = `studio.${APEX}`;
// Files the studio pages load from the site root rather than from /studio/.
const SHARED = /^\/(_astro\/|favicon\.svg$)/;
const FROM = { email: 'site@joshuasol.com', name: 'joshuasol.com' };
const MAX_BODY = 16_000; // bytes
const LIMITS = { name: 100, email: 200, message: 5000 } as const;
const ALLOWED_ORIGINS = new Set([
  `https://${APEX}`,
  `https://www.${APEX}`,
  'http://localhost:4321',
  'http://localhost:8787',
  'http://127.0.0.1:8787',
]);

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

// Header-bound values must never carry line breaks.
const oneLine = (s: string) => s.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ').trim();
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

type Enquiry = { name: string; email: string; message: string };

function parseEnquiry(input: unknown): { ok: true; value: Enquiry } | { ok: false; field: string } {
  if (!input || typeof input !== 'object') return { ok: false, field: 'form' };
  const o = input as Record<string, unknown>;
  const name = typeof o.name === 'string' ? oneLine(o.name) : '';
  const email = typeof o.email === 'string' ? oneLine(o.email) : '';
  const message = typeof o.message === 'string' ? o.message.trim() : '';
  if (!name || name.length > LIMITS.name) return { ok: false, field: 'name' };
  if (!EMAIL_RE.test(email) || email.length > LIMITS.email) return { ok: false, field: 'email' };
  if (message.length < 10 || message.length > LIMITS.message) return { ok: false, field: 'message' };
  return { ok: true, value: { name, email, message } };
}

async function handleContact(request: Request, env: WorkerEnv, url: URL): Promise<Response> {
  if (request.method !== 'POST') return json(405, { ok: false, error: 'method' });

  // Only accept posts from this site's own pages (same origin, or a known local dev origin).
  const origin = request.headers.get('origin');
  if (!origin || (origin !== url.origin && !ALLOWED_ORIGINS.has(origin))) {
    console.warn('contact: rejected origin', origin, url.origin);
    return json(403, { ok: false, error: 'origin' });
  }

  if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
    return json(415, { ok: false, error: 'type' });
  }

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const { success } = await env.CONTACT_LIMIT.limit({ key: ip });
  if (!success) return json(429, { ok: false, error: 'rate' });

  // Reject oversized bodies before reading them. Browser fetch with a string body always sends Content-Length.
  const len = Number(request.headers.get('content-length'));
  if (!Number.isFinite(len) || len <= 0 || len > MAX_BODY) return json(413, { ok: false, error: 'size' });

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return json(400, { ok: false, error: 'body' });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: 'json' });
  }

  // Honeypot: real visitors never see or fill this field. Pretend success so bots move on.
  if (body && typeof body === 'object' && typeof (body as Record<string, unknown>).hp_extra_note === 'string' && (body as Record<string, string>).hp_extra_note !== '') {
    return json(200, { ok: true });
  }

  const parsed = parseEnquiry(body);
  if (!parsed.ok) return json(422, { ok: false, error: 'invalid', field: parsed.field });

  if (!env.CONTACT_TO) {
    console.error('contact: CONTACT_TO secret is not set');
    return json(503, { ok: false, error: 'unavailable' });
  }

  const { name, email, message } = parsed.value;
  try {
    await env.EMAIL.send({
      to: env.CONTACT_TO,
      from: FROM,
      replyTo: { email, name },
      subject: `New enquiry from ${name}`,
      text: `${message}\n\n--\nFrom: ${name} <${email}>\nSent from the contact form on ${APEX}.`,
    });
  } catch (err) {
    const code = (err as { code?: string }).code ?? 'unknown';
    console.error('contact: send failed', code);
    return json(502, { ok: false, error: 'send' });
  }
  return json(200, { ok: true });
}

// studio.localhost is the local stand-in for the studio host (browsers resolve *.localhost to this machine).
const isStudioHost = (host: string) => host === STUDIO || host === 'studio.localhost';

async function serveStudio(request: Request, env: WorkerEnv, url: URL): Promise<Response> {
  const path = url.pathname;
  if (SHARED.test(path)) return env.ASSETS.fetch(request);
  // Keep one address per page: /studio/tender on this host is the same page as /tender.
  if (path === '/studio' || path.startsWith('/studio/')) {
    const to = new URL(url);
    to.pathname = path.slice('/studio'.length) || '/';
    return Response.redirect(to.toString(), 301);
  }
  const inner = new URL(url);
  inner.pathname = path === '/' ? '/studio' : `/studio${path}`;
  const res = await env.ASSETS.fetch(new Request(inner, request));
  // Asset redirects (e.g. a trailing slash) point at /studio/...; map them back to this host's paths.
  const loc = res.headers.get('location');
  if (res.status >= 300 && res.status < 400 && loc) {
    const target = new URL(loc, inner);
    if (target.pathname === '/studio' || target.pathname.startsWith('/studio/')) {
      target.pathname = target.pathname.slice('/studio'.length) || '/';
      target.host = url.host;
      target.protocol = url.protocol;
      const headers = new Headers(res.headers);
      headers.set('location', target.toString());
      return new Response(res.body, { status: res.status, headers });
    }
  }
  return res;
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === `www.${APEX}`) {
      url.hostname = APEX;
      return Response.redirect(url.toString(), 301);
    }
    if (isStudioHost(url.hostname)) return serveStudio(request, env, url);
    if (url.hostname === APEX && (url.pathname === '/studio' || url.pathname.startsWith('/studio/'))) {
      const to = new URL(url);
      to.hostname = STUDIO;
      to.pathname = url.pathname.slice('/studio'.length) || '/';
      return Response.redirect(to.toString(), 301);
    }
    if (url.pathname === '/api/contact') return handleContact(request, env, url);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<WorkerEnv>;
