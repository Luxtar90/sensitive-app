import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from '@/i18n/en';
import es from '@/i18n/es';

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: {
    es: { translation: es },
    en: { translation: en },
  },
  lng: 'es',
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
});

export default i18n;
