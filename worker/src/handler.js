import { checkAndCount } from './ratelimit.js';

const MIN_TEXT = 40;
const MAX_TEXT = 20000;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

// Workers AI error 3036 (HTTP 429): "You have used up your daily free allocation of 10,000 neurons."
// https://developers.cloudflare.com/workers-ai/platform/errors/
export function isQuotaError(err) {
  const msg = String(err?.message ?? err ?? '');
  return /(^|\D)3036(\D|$)/.test(msg) || /daily free allocation/i.test(msg);
}

const json = (status, body, origin) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });

export async function handle(request, env, deps) {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
  if (!allowed.includes(origin)) return new Response('Forbidden', { status: 403 });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });

  const url = new URL(request.url);
  if (request.method !== 'POST' || url.pathname !== '/analyze') return json(404, { error: 'not_found' }, origin);

  let body;
  try { body = await request.json(); } catch { return json(400, { error: 'bad_request' }, origin); }
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  const lang = body?.lang === 'ro' ? 'ro' : 'en';
  if (text.length < MIN_TEXT) return json(400, { error: 'bad_request' }, origin);
  if (text.length > MAX_TEXT) return json(413, { error: 'too_long' }, origin);

  const ip = request.headers.get('CF-Connecting-IP') ?? 'necunoscut';
  const day = deps.now().toISOString().slice(0, 10);
  const quota = await checkAndCount(env.RATE_LIMIT, ip, day);
  if (!quota.allowed) return json(429, { error: 'limit', remaining: 0 }, origin);

  try {
    const result = await deps.callModel({ text, lang });
    return json(200, { result, remaining: quota.remaining }, origin);
  } catch (err) {
    if (isQuotaError(err)) {
      console.error('Workers AI: alocarea gratuita zilnica s-a terminat');
      return json(503, { error: 'quota' }, origin);
    }
    console.error('analiza AI a esuat', err);
    return json(502, { error: 'ai_error' }, origin);
  }
}
