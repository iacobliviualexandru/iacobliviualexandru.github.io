import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle, isQuotaError } from '../src/handler.js';

const ORIGINE = 'https://iacobliviualexandru.github.io';
const TEXT = 'Senior Android Developer with Kotlin, Jetpack Compose and Espresso experience.';
const mediu = () => {
  const m = new Map();
  return { ALLOWED_ORIGINS: `${ORIGINE},http://localhost:8080`, RATE_LIMIT: { get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } } };
};
const deps = (callModel = async () => ({ score: 80, summary: 's', matched: [], gaps: [] })) => ({ callModel, now: () => new Date('2026-12-08T10:00:00Z') });
const cerere = (body, { origin = ORIGINE, method = 'POST', path = '/analyze' } = {}) =>
  new Request(`https://w.example${path}`, {
    method,
    headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '9.9.9.9' },
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  });

test('OPTIONS răspunde cu CORS pentru originea permisă', async () => {
  const r = await handle(cerere(null, { method: 'OPTIONS' }), mediu(), deps());
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), ORIGINE);
});

test('originea străină primește 403', async () => {
  const r = await handle(cerere({ text: TEXT }, { origin: 'https://rau.example' }), mediu(), deps());
  assert.equal(r.status, 403);
});

test('altă cale primește 404', async () => {
  const r = await handle(cerere({ text: TEXT }, { path: '/altceva' }), mediu(), deps());
  assert.equal(r.status, 404);
});

test('text prea scurt primește 400, prea lung 413', async () => {
  assert.equal((await handle(cerere({ text: 'scurt' }), mediu(), deps())).status, 400);
  assert.equal((await handle(cerere({ text: 'a'.repeat(20001) }), mediu(), deps())).status, 413);
});

test('succes: rezultat și analize rămase', async () => {
  const r = await handle(cerere({ text: TEXT, lang: 'ro' }), mediu(), deps());
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { result: { score: 80, summary: 's', matched: [], gaps: [] }, remaining: 4 });
});

test('a șasea cerere din zi primește 429 fără să cheme modelul', async () => {
  const env = mediu();
  let apeluri = 0;
  const d = deps(async () => { apeluri++; return { score: 1, summary: '', matched: [], gaps: [] }; });
  for (let i = 0; i < 5; i++) await handle(cerere({ text: TEXT }), env, d);
  const r = await handle(cerere({ text: TEXT }), env, d);
  assert.equal(r.status, 429);
  assert.equal(apeluri, 5);
});

test('eroarea de la model devine 502', async () => {
  const r = await handle(cerere({ text: TEXT }), mediu(), deps(async () => { throw new Error('x'); }));
  assert.equal(r.status, 502);
});

test('alocarea gratuită Workers AI terminată (3036) devine 503 quota', async () => {
  const err = new Error("3036: You have used up your daily free allocation of 10,000 neurons. Please upgrade to Cloudflare's Workers Paid plan if you would like to continue usage.");
  const r = await handle(cerere({ text: TEXT }), mediu(), deps(async () => { throw err; }));
  assert.equal(r.status, 503);
  assert.deepEqual(await r.json(), { error: 'quota' });
});

test('alte erori Workers AI, inclusiv 3040 lipsă capacitate, rămân 502 ai_error', async () => {
  const r = await handle(cerere({ text: TEXT }), mediu(), deps(async () => { throw new Error('3040: Capacity temporarily exceeded, please try again.'); }));
  assert.equal(r.status, 502);
  assert.deepEqual(await r.json(), { error: 'ai_error' });
});

test('isQuotaError recunoaște codul 3036 sau textul alocării zilnice', () => {
  assert.ok(isQuotaError(new Error('AiError: 3036: limit')));
  assert.ok(isQuotaError(new Error('You have used up your daily free allocation of 10,000 neurons.')));
  assert.ok(!isQuotaError(new Error('30360 other')));
  assert.ok(!isQuotaError(new Error("JSON Mode couldn't be met")));
  assert.ok(!isQuotaError(undefined));
});
