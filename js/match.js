export const LEVEL_WEIGHT = { core: 1, used: 0.75, basic: 0.4 };

export function normalize(text) {
  return String(text)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9+#]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function findTerms(text, vocabulary) {
  const t = ` ${normalize(text)} `;
  return vocabulary.terms
    .filter((term) => term.synonyms.some((s) => t.includes(` ${normalize(s)} `)))
    .map((term) => term.id);
}

export function scoreMatch(foundIds, vocabulary, profile, lang) {
  if (foundIds.length === 0) return { score: null, matched: [], missing: [] };
  const byId = new Map(vocabulary.terms.map((t) => [t.id, t]));
  const skills = new Map(profile.skills.map((s) => [s.id, s]));
  const matched = [];
  const missing = [];
  let total = 0;
  for (const id of foundIds) {
    const term = byId.get(id);
    const skill = skills.get(id);
    if (skill) {
      total += LEVEL_WEIGHT[skill.level];
      matched.push({ id, name: term.name, level: skill.level, evidence: skill.evidence[lang] });
    } else {
      missing.push({ id, name: term.name });
    }
  }
  return { score: Math.round((100 * total) / foundIds.length), matched, missing };
}

export function analyze(text, vocabulary, profile, lang) {
  return scoreMatch(findTerms(text, vocabulary), vocabulary, profile, lang);
}
