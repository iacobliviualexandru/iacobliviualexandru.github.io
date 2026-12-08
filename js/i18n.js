export function t(dict, lang, key, vars = {}) {
  const text = dict[lang]?.[key] ?? dict.en?.[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export function pickLang(saved) {
  return saved === 'ro' ? 'ro' : 'en';
}

export function applyTranslations(root, dict, lang) {
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(dict, lang, el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-placeholder]')) el.placeholder = t(dict, lang, el.dataset.i18nPlaceholder);
  if (root.documentElement) root.documentElement.lang = lang;
}
