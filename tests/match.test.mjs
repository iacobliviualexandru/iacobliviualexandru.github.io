import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, findTerms, scoreMatch, analyze } from '../js/match.js';

const vocab = { terms: [
  { id: 'kotlin', name: 'Kotlin', group: 'mobile', synonyms: ['kotlin'] },
  { id: 'java', name: 'Java', group: 'mobile', synonyms: ['java'] },
  { id: 'javascript', name: 'JavaScript', group: 'other', synonyms: ['javascript', 'js'] },
  { id: 'jetpack-compose', name: 'Jetpack Compose', group: 'mobile', synonyms: ['jetpack compose', 'compose'] },
  { id: 'flutter', name: 'Flutter', group: 'mobile', synonyms: ['flutter'] },
  { id: 'room', name: 'Room', group: 'architecture', synonyms: ['room database'] },
  { id: 'cpp', name: 'C++', group: 'other', synonyms: ['c++'] },
  { id: 'ci-cd', name: 'CI/CD', group: 'delivery', synonyms: ['ci/cd'] },
]};
const profile = { skills: [
  { id: 'kotlin', level: 'core', evidence: { en: 'Numin', ro: 'Numin RO' } },
  { id: 'jetpack-compose', level: 'used', evidence: { en: 'Android projects', ro: 'Proiecte Android' } },
  { id: 'cpp', level: 'used', evidence: { en: 'Drones', ro: 'Drone' } },
]};

test('normalize scoate diacriticele, punctuația și păstrează c++', () => {
  assert.equal(normalize('Kotlin, C++ & CI/CD — Ștefan!'), 'kotlin c++ ci cd stefan');
});

test('java nu se găsește în javascript', () => {
  assert.deepEqual(findTerms('JavaScript developer', vocab), ['javascript']);
});

test('sinonimele cu mai multe cuvinte și cu semne se găsesc', () => {
  assert.deepEqual(findTerms('Experience with C++ and CI/CD pipelines', vocab), ['cpp', 'ci-cd']);
});

test('cuvântul obișnuit room nu declanșează Room', () => {
  assert.deepEqual(findTerms('Plenty of room for growth', vocab), []);
});

test('scorul folosește greutățile nivelurilor', () => {
  const r = scoreMatch(['kotlin', 'jetpack-compose', 'flutter'], vocab, profile, 'en');
  assert.equal(r.score, 58); // (1 + 0.75 + 0) / 3 = 0.583
  assert.deepEqual(r.matched.map((m) => m.id), ['kotlin', 'jetpack-compose']);
  assert.deepEqual(r.missing, [{ id: 'flutter', name: 'Flutter' }]);
});

test('dovada vine în limba cerută', () => {
  const r = scoreMatch(['kotlin'], vocab, profile, 'ro');
  assert.equal(r.matched[0].evidence, 'Numin RO');
  assert.equal(r.matched[0].level, 'core');
});

test('fără termeni găsiți scorul e null', () => {
  const r = analyze('We value kindness and curiosity.', vocab, profile, 'en');
  assert.equal(r.score, null);
  assert.deepEqual(r.matched, []);
  assert.deepEqual(r.missing, []);
});
