import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esc, experienceHtml, projectsHtml, skillsHtml, reportHtml, aiReportHtml } from '../js/render.js';

const dict = {
  en: { 'level.core': 'Main stack', 'level.used': 'Used in projects', 'level.basic': 'Working knowledge',
    'group.mobile': 'Mobile', 'proj.link': 'See it', 'an.score_label': 'match', 'an.matched': 'What I bring',
    'an.missing': 'Not in my experience', 'an.no_terms': 'No terms', 'an.note': 'Note', 'ai.matched': 'Met', 'ai.gaps': 'Gaps' },
};
const profile = {
  experience: [{ period: { en: '2017 – now' }, role: { en: 'Android <Dev>' }, company: 'TE', points: { en: ['Built apps'] } }],
  projects: [{ id: 'kia', name: 'Kia', image: 'img/kia.webp', kind: { en: 'Prod' }, text: { en: 'Cars' }, tech: ['Java'], link: 'https://x' }],
  skills: [{ id: 'kotlin', level: 'core', evidence: { en: 'Numin' } }],
};
const vocab = { terms: [{ id: 'kotlin', name: 'Kotlin', group: 'mobile', synonyms: ['kotlin'] }] };

test('esc neutralizează HTML', () => {
  assert.equal(esc('<b>"&\''), '&lt;b&gt;&quot;&amp;&#39;');
});

test('experiența e escapată și conține perioada', () => {
  const h = experienceHtml(profile, 'en');
  assert.match(h, /2017 – now/);
  assert.match(h, /Android &lt;Dev&gt;/);
});

test('proiectele au imagine cu alt și link', () => {
  const h = projectsHtml(profile, 'en', dict);
  assert.match(h, /src="img\/kia.webp"/);
  assert.match(h, /alt="Kia"/);
  assert.match(h, /href="https:\/\/x"/);
});

test('competențele sunt grupate și au nivelul', () => {
  const h = skillsHtml(profile, vocab, 'en', dict);
  assert.match(h, /Mobile/);
  assert.match(h, /Kotlin/);
  assert.match(h, /Main stack/);
});

test('raportul arată scorul, ce se potrivește și ce lipsește', () => {
  const h = reportHtml({ score: 82, matched: [{ id: 'kotlin', name: 'Kotlin', level: 'core', evidence: 'Numin' }], missing: [{ id: 'flutter', name: 'Flutter' }] }, 'en', dict);
  assert.match(h, /data-scor="82"/);
  assert.match(h, /Kotlin/);
  assert.match(h, /Flutter/);
});

test('raportul fără termeni arată mesajul', () => {
  assert.match(reportHtml({ score: null, matched: [], missing: [] }, 'en', dict), /No terms/);
});

test('raportul AI e escapat', () => {
  const h = aiReportHtml({ score: 70, summary: '<script>x</script>', matched: [{ requirement: 'Kotlin', evidence: 'Numin' }], gaps: [{ requirement: 'Flutter', note: 'none' }] }, 'en', dict);
  assert.ok(!h.includes('<script>'));
  assert.match(h, /Flutter/);
});

test('scorul AI e limitat la 100', () => {
  const h = aiReportHtml({ score: 150, summary: 's', matched: [], gaps: [] }, 'en', dict);
  assert.match(h, /data-scor="100"/);
  assert.match(h, />100%</);
});
