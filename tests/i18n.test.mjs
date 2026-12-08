import { test } from 'node:test';
import assert from 'node:assert/strict';
import { t, pickLang, applyTranslations } from '../js/i18n.js';

const dict = { en: { a: 'Hello', n: '{n} left' }, ro: { a: 'Salut', n: 'Mai ai {n}' } };

test('t alege limba, apoi engleza, apoi cheia', () => {
  assert.equal(t(dict, 'ro', 'a'), 'Salut');
  assert.equal(t({ en: { b: 'B' }, ro: {} }, 'ro', 'b'), 'B');
  assert.equal(t(dict, 'ro', 'lipsa'), 'lipsa');
});

test('t înlocuiește {n}', () => {
  assert.equal(t(dict, 'ro', 'n', { n: 3 }), 'Mai ai 3');
});

test('pickLang pornește în engleză și respectă alegerea salvată', () => {
  assert.equal(pickLang(null), 'en');
  assert.equal(pickLang('ro'), 'ro');
  assert.equal(pickLang('fr'), 'en');
});

test('applyTranslations scrie textele și placeholder-ele', () => {
  const text = { dataset: { i18n: 'a' }, textContent: '' };
  const camp = { dataset: { i18nPlaceholder: 'a' }, placeholder: '' };
  const root = {
    documentElement: { lang: 'en' },
    querySelectorAll: (sel) => (sel === '[data-i18n]' ? [text] : [camp]),
  };
  applyTranslations(root, dict, 'ro');
  assert.equal(text.textContent, 'Salut');
  assert.equal(camp.placeholder, 'Salut');
  assert.equal(root.documentElement.lang, 'ro');
});
