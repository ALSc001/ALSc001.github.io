function portfolioLanguage(requested, entry, useBrowser) {
  for (const language of [requested, entry]) {
    if (language === 'en' || language === 'zh') return language;
  }
  try {
    const saved = localStorage.getItem('als-design-language');
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {}
  if (!useBrowser) return 'zh';
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of preferences) {
    const language = tag?.toLowerCase().split('-')[0];
    if (language === 'en' || language === 'zh') return language;
  }
  return 'en';
}
