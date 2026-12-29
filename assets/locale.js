'use strict';
const siteLanguage = (() => {
  const key = 'leyougame.language';

  function match(tag) {
    if (!tag) return;
    const [language, second, third] = tag.toLowerCase().replace(/_/g, '-').split('-');
    if (language === 'zh') {
      if (second === 'hant') return 'zh-Hant';
      if (second === 'hans') return 'zh-Hans';
      const region = second?.length === 4 ? third : second;
      return ['tw', 'hk', 'mo'].includes(region) ? 'zh-Hant' : 'zh-Hans';
    }
    if (language === 'pt') return 'pt-BR';
    if (['en', 'ja', 'ko', 'es'].includes(language)) return language;
  }

  function saved() {
    try { return match(localStorage.getItem(key)); }
    catch { return undefined; }
  }

  function save(language) {
    try {
      if (language) localStorage.setItem(key, language);
      else localStorage.removeItem(key);
    } catch { /* Explicit language links also work when storage is disabled. */ }
  }

  // Following a shared link should not overwrite the visitor's preference.
  function resolve(fragment) {
    const requested = match(fragment) || match(new URLSearchParams(location.search).get('lang'));
    const selected = requested || saved();
    const preferred = [...(navigator.languages || []), navigator.language].map(match).find(Boolean);
    return {locale: selected || preferred || 'en', requested, automatic: !selected};
  }
  return {resolve, save};
})();
