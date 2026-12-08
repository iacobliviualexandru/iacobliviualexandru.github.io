import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';

const LIMITE = {
  'hero.webp': 400_000, 'birou.webp': 300_000, 'kia.webp': 250_000, 'drone.webp': 250_000,
  'lasertag.webp': 250_000, 'numin.webp': 250_000, 'echipa.webp': 250_000,
  'analiza.webp': 250_000, 'ascension.webp': 250_000, 'og.jpg': 250_000,
};

for (const [nume, max] of Object.entries(LIMITE)) {
  test(`${nume} există și are sub ${max / 1000} KB`, async () => {
    const s = await stat(`img/${nume}`);
    assert.ok(s.size > 0);
    assert.ok(s.size <= max, `${nume} are ${s.size} octeți`);
  });
}
