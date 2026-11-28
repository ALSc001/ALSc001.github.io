function portfolioLanguage(requested, entry, defaultLanguage) {
  for (const language of [requested, entry]) {
    if (language === 'en' || language === 'zh') return language;
  }
  try {
    const saved = localStorage.getItem('als-design-language');
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {}
  return defaultLanguage;
}
