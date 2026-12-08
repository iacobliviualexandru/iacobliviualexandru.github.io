import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const json = async (f) => JSON.parse(await readFile(f, 'utf8'));
const profil = await json('data/profil.json');
const vocab = await json('data/vocabular.json');
const texte = await json('data/texte.json');
const ids = new Set(vocab.terms.map((t) => t.id));

test('fiecare competență din profil există în vocabular', () => {
  for (const s of profil.skills) assert.ok(ids.has(s.id), `lipsește ${s.id}`);
});

test('nivelurile sunt valide', () => {
  for (const s of profil.skills) assert.ok(['core', 'used', 'basic'].includes(s.level), s.id);
});

test('nivelurile stabilite cu Liviu', () => {
  const nivel = Object.fromEntries(profil.skills.map((s) => [s.id, s.level]));
  assert.equal(nivel['jetpack-compose'], 'used');
  assert.equal(nivel.swift, 'basic');
  assert.equal(nivel.ios, 'basic');
  assert.equal(nivel.junit, 'core');
  assert.equal(nivel.espresso, 'core');
});

test('id-urile din vocabular sunt unice', () => {
  assert.equal(ids.size, vocab.terms.length);
});

test('texte.json are aceleași chei în EN și RO', () => {
  assert.deepEqual(Object.keys(texte.ro).sort(), Object.keys(texte.en).sort());
});

test('câmpurile bilingve din profil au EN și RO', () => {
  const verifica = (o, unde) => { assert.ok(o.en && o.ro, `${unde} fără en/ro`); };
  verifica(profil.title, 'title');
  verifica(profil.summary, 'summary');
  profil.experience.forEach((e, i) => { verifica(e.period, `exp ${i}`); verifica(e.role, `exp ${i}`); verifica(e.points, `exp ${i}`); });
  profil.projects.forEach((p) => { verifica(p.kind, p.id); verifica(p.text, p.id); });
  profil.skills.forEach((s) => verifica(s.evidence, s.id));
});

test('niciun număr de telefon în date', async () => {
  for (const f of ['data/profil.json', 'data/texte.json', 'data/vocabular.json']) {
    const t = await readFile(f, 'utf8');
    assert.ok(!/\+?\d[\d .-]{7,}\d/.test(t), `${f} conține un șir care arată ca un telefon`);
  }
});
