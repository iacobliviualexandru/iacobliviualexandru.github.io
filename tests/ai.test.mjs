import { test } from 'node:test';
import assert from 'node:assert/strict';
import { requestAiAnalysis } from '../js/ai.js';

const raspuns = (status, body) => async () => new Response(JSON.stringify(body), { status });

test('fără endpoint analiza nu e disponibilă', async () => {
  assert.deepEqual(await requestAiAnalysis({ text: 'x', lang: 'en', endpoint: '' }), { ok: false, reason: 'unavailable' });
});

test('200 întoarce rezultatul și analizele rămase', async () => {
  const r = await requestAiAnalysis({ text: 'x', lang: 'en', endpoint: 'https://w/analyze', fetchFn: raspuns(200, { result: { score: 70 }, remaining: 4 }) });
  assert.deepEqual(r, { ok: true, result: { score: 70 }, remaining: 4 });
});

test('429 înseamnă limita atinsă', async () => {
  const r = await requestAiAnalysis({ text: 'x', lang: 'en', endpoint: 'https://w/analyze', fetchFn: raspuns(429, { error: 'limit', remaining: 0 }) });
  assert.deepEqual(r, { ok: false, reason: 'limit' });
});

test('413 înseamnă text prea lung', async () => {
  const r = await requestAiAnalysis({ text: 'x', lang: 'en', endpoint: 'https://w/analyze', fetchFn: raspuns(413, { error: 'too_long' }) });
  assert.deepEqual(r, { ok: false, reason: 'too_long' });
});

test('eroare de rețea devine error', async () => {
  const r = await requestAiAnalysis({ text: 'x', lang: 'en', endpoint: 'https://w/analyze', fetchFn: async () => { throw new Error('net'); } });
  assert.deepEqual(r, { ok: false, reason: 'error' });
});

test('400 înseamnă text prea scurt', async () => {
  const r = await requestAiAnalysis({ text: 'x', lang: 'en', endpoint: 'https://w/analyze', fetchFn: raspuns(400, { error: 'too_short' }) });
  assert.deepEqual(r, { ok: false, reason: 'too_short' });
});

test('503 quota înseamnă că s-a terminat alocarea AI gratuită pe azi', async () => {
  const r = await requestAiAnalysis({ text: 'x', lang: 'en', endpoint: 'https://w/analyze', fetchFn: raspuns(503, { error: 'quota' }) });
  assert.deepEqual(r, { ok: false, reason: 'quota' });
});
