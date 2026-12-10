const languageKey = 'meoowstone-language';
const translations = [...document.querySelectorAll('[data-en], [data-en-label], [data-en-alt]')].map((element) => ({
  element,
  text: element.dataset.en === undefined ? null : element.textContent,
  label: element.getAttribute('aria-label'),
  alt: element.getAttribute('alt'),
}));
const buttons = document.querySelectorAll('[data-language]');

function setLanguage(language) {
  const english = language === 'en';
  document.documentElement.lang = english ? 'en' : 'ko';

  for (const { element, text, label, alt } of translations) {
    if (text !== null) element.textContent = english ? element.dataset.en : text;
    if (label !== null) element.setAttribute('aria-label', english ? element.dataset.enLabel : label);
    if (alt !== null) element.setAttribute('alt', english ? element.dataset.enAlt : alt);
  }

  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
}

try {
  setLanguage(localStorage.getItem(languageKey) === 'en' ? 'en' : 'ko');
} catch {
  setLanguage('ko');
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    const language = button.dataset.language;
    setLanguage(language);
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // The current page still works when browser storage is unavailable.
    }
  });
}
