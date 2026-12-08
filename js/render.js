import { t } from './i18n.js';

const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => MAP[c]);

export function experienceHtml(profile, lang) {
  return profile.experience.map((e) => `
    <li class="pas">
      <p class="perioada">${esc(e.period[lang])}</p>
      <h3>${esc(e.role[lang])} <span class="firma">${esc(e.company)}</span></h3>
      <ul>${e.points[lang].map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </li>`).join('');
}

export function projectsHtml(profile, lang, dict) {
  return profile.projects.map((p) => `
    <article class="proiect">
      <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" width="1200" height="675">
      <div>
        <h3>${esc(p.name)}</h3>
        <p class="tip">${esc(p.kind[lang])}</p>
        <p>${esc(p.text[lang])}</p>
        <p class="tehnologii">${p.tech.map(esc).join(', ')}</p>
        ${p.link ? `<a href="${esc(p.link)}" rel="noopener">${esc(t(dict, lang, p.linkLabel || 'proj.link'))}</a>` : ''}
      </div>
    </article>`).join('');
}

export function skillsHtml(profile, vocabulary, lang, dict) {
  const byId = new Map(vocabulary.terms.map((v) => [v.id, v]));
  const groups = new Map();
  for (const s of profile.skills) {
    const term = byId.get(s.id);
    if (!groups.has(term.group)) groups.set(term.group, []);
    groups.get(term.group).push({ name: term.name, level: s.level });
  }
  return [...groups].map(([g, items]) => `
    <div class="grup">
      <h3>${esc(t(dict, lang, `group.${g}`))}</h3>
      <ul>${items.map((i) => `<li><span>${esc(i.name)}</span><span class="nivel nivel-${i.level}">${esc(t(dict, lang, `level.${i.level}`))}</span></li>`).join('')}</ul>
    </div>`).join('');
}

export function reportHtml(result, lang, dict) {
  if (result.score === null) return `<p class="mesaj">${esc(t(dict, lang, 'an.no_terms'))}</p>`;
  return `
    <p class="scor" data-scor="${result.score}"><span class="cifra">${result.score}%</span> ${esc(t(dict, lang, 'an.score_label'))}</p>
    <div class="liste">
      <div><h3>${esc(t(dict, lang, 'an.matched'))}</h3>
        <ul class="potrivit">${result.matched.map((m) => `<li><b>${esc(m.name)}</b> ${esc(m.evidence)}</li>`).join('')}</ul></div>
      ${result.missing.length ? `<div><h3>${esc(t(dict, lang, 'an.missing'))}</h3>
        <ul class="lipsa">${result.missing.map((m) => `<li><b>${esc(m.name)}</b></li>`).join('')}</ul></div>` : ''}
    </div>
    <p class="nota">${esc(t(dict, lang, 'an.note'))}</p>`;
}

export function aiReportHtml(ai, lang, dict) {
  const score = Math.min(100, Math.max(0, Math.round(Number(ai.score) || 0)));
  return `
    <p class="scor" data-scor="${score}"><span class="cifra">${score}%</span></p>
    <p>${esc(ai.summary)}</p>
    <div class="liste">
      <div><h3>${esc(t(dict, lang, 'ai.matched'))}</h3>
        <ul class="potrivit">${ai.matched.map((m) => `<li><b>${esc(m.requirement)}</b> ${esc(m.evidence)}</li>`).join('')}</ul></div>
      ${ai.gaps.length ? `<div><h3>${esc(t(dict, lang, 'ai.gaps'))}</h3>
        <ul class="lipsa">${ai.gaps.map((g) => `<li><b>${esc(g.requirement)}</b> ${esc(g.note)}</li>`).join('')}</ul></div>` : ''}
    </div>`;
}
