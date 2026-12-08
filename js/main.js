import { analyze } from './match.js';
import { extractText } from './extract.js';
import { t, pickLang, applyTranslations } from './i18n.js';
import { experienceHtml, projectsHtml, skillsHtml, reportHtml, aiReportHtml } from './render.js';
import { requestAiAnalysis } from './ai.js';
import { emailAddress } from './email.js';

const $ = (id) => document.getElementById(id);
const [profile, vocabulary, dict] = await Promise.all(
  ['data/profil.json', 'data/vocabular.json', 'data/texte.json'].map((f) => fetch(f).then((r) => r.json())),
);
const endpoint = document.querySelector('meta[name="ai-endpoint"]').content;
let lang = pickLang(localStorage.getItem('limba'));
let ultimulText = '';
let ultimulRezultat = null;
let ultimulAi = null;

function renderAll() {
  applyTranslations(document, dict, lang);
  document.querySelector('.rol').textContent = profile.title[lang];
  $('lista-experienta').innerHTML = experienceHtml(profile, lang);
  $('lista-proiecte').innerHTML = projectsHtml(profile, lang, dict);
  $('lista-competente').innerHTML = skillsHtml(profile, vocabulary, lang, dict);
  $('educatie').textContent = profile.education[lang];
  if (ultimulText) {
    ultimulRezultat = analyze(ultimulText, vocabulary, profile, lang);
    $('raport').innerHTML = reportHtml(ultimulRezultat, lang, dict);
  }
  if (ultimulAi) $('raport-ai').innerHTML = aiReportHtml(ultimulAi, lang, dict);
}

function animaScor(container) {
  const el = container.querySelector('.scor');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tinta = Number(el.dataset.scor);
  const cifra = el.querySelector('.cifra');
  const start = performance.now();
  const pas = (acum) => {
    const p = Math.min(1, (acum - start) / 900);
    cifra.textContent = `${Math.round(tinta * (1 - (1 - p) ** 3))}%`;
    if (p < 1) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}

async function citesteAnuntul() {
  const fisier = $('fisier').files[0];
  if (fisier) return extractText(fisier);
  return $('text-anunt').value.trim();
}

$('form-analiza').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('eroare-analiza').textContent = '';
  let text;
  try {
    text = await citesteAnuntul();
  } catch (err) {
    $('eroare-analiza').textContent = t(dict, lang, err.message === 'unsupported' ? 'an.unsupported' : 'an.read_error');
    return;
  }
  if (!text) {
    $('eroare-analiza').textContent = t(dict, lang, 'an.empty_error');
    return;
  }
  ultimulText = text;
  ultimulAi = null;
  $('raport-ai').innerHTML = '';
  $('ai-stare').textContent = '';
  ultimulRezultat = analyze(text, vocabulary, profile, lang);
  $('raport').innerHTML = reportHtml(ultimulRezultat, lang, dict);
  animaScor($('raport'));
  $('zona-ai').hidden = false;
});

$('btn-ai').addEventListener('click', async () => {
  if (!ultimulText) return;
  $('btn-ai').disabled = true;
  $('ai-stare').textContent = t(dict, lang, 'ai.loading');
  const r = await requestAiAnalysis({ text: ultimulText, lang, endpoint });
  $('btn-ai').disabled = false;
  if (!r.ok) {
    $('ai-stare').textContent = t(dict, lang, `ai.${r.reason}`);
    return;
  }
  ultimulAi = r.result;
  $('ai-stare').textContent = t(dict, lang, 'ai.remaining', { n: r.remaining });
  $('raport-ai').innerHTML = aiReportHtml(r.result, lang, dict);
  animaScor($('raport-ai'));
});

$('lang').addEventListener('click', () => {
  lang = lang === 'en' ? 'ro' : 'en';
  localStorage.setItem('limba', lang);
  renderAll();
});

$('btn-email').addEventListener('click', () => {
  const adresa = emailAddress();
  const a = $('email');
  a.href = `mailto:${adresa}`;
  a.textContent = adresa;
  a.hidden = false;
  $('btn-email').hidden = true;
});

renderAll();
