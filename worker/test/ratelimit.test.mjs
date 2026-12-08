import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAndCount, DAILY_LIMIT } from '../src/ratelimit.js';

const kvFals = () => {
  const m = new Map();
  return { get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, m };
};

test('permite 5 cereri pe zi, apoi refuză', async () => {
  const kv = kvFals();
  for (let i = 0; i < DAILY_LIMIT; i++) {
    const r = await checkAndCount(kv, '1.2.3.4', '2026-12-08');
    assert.deepEqual(r, { allowed: true, remaining: DAILY_LIMIT - i - 1 });
  }
  assert.deepEqual(await checkAndCount(kv, '1.2.3.4', '2026-12-08'), { allowed: false, remaining: 0 });
});

test('alt IP și altă zi au numărătoare separată', async () => {
  const kv = kvFals();
  for (let i = 0; i < DAILY_LIMIT; i++) await checkAndCount(kv, '1.1.1.1', '2026-12-08');
  assert.equal((await checkAndCount(kv, '2.2.2.2', '2026-12-08')).allowed, true);
  assert.equal((await checkAndCount(kv, '1.1.1.1', '2026-12-09')).allowed, true);
});
