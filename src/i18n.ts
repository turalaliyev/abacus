import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import az from './locales/az.json'
import en from './locales/en.json'
import ru from './locales/ru.json'
import type { Locale } from './lib/i18nContent'
import { isAdminPath, localeFromPath, localizePath, stripLocale } from './lib/localePath'

const LOCALES = ['az', 'en', 'ru']

function isLocale(value: string | null): value is Locale {
  return !!value && LOCALES.includes(value)
}

/**
 * Language comes from the URL first (/en/…, /ru/…; no prefix = Azerbaijani),
 * then a legacy `?lang=` link, then the saved preference. When a visitor with
 * a saved EN/RU preference opens an Azerbaijani URL, the address is rewritten
 * to the matching /en or /ru page so the URL always names the language shown.
 */
const { pathname, search, hash } = window.location
const onAdmin = isAdminPath(pathname)
const fromPath = onAdmin ? null : localeFromPath(pathname)
const params = new URLSearchParams(search)
const fromQuery = params.get('lang')
const saved = localStorage.getItem('abacus-locale')
const initialLocale: Locale =
  fromPath ?? (isLocale(fromQuery) ? fromQuery : isLocale(saved) ? saved : 'az')

if (!onAdmin) {
  params.delete('lang')
  const query = params.toString()
  const target = localizePath(stripLocale(pathname), initialLocale)
  if (target !== pathname || fromQuery !== null) {
    window.history.replaceState(window.history.state, '', `${target}${query ? `?${query}` : ''}${hash}`)
  }
}

void i18n.use(initReactI18next).init({
  resources: {
    az: { translation: az },
    en: { translation: en },
    ru: { translation: ru },
  },
  lng: initialLocale,
  fallbackLng: 'az',
  interpolation: { escapeValue: false },
})

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('abacus-locale', lng)
  document.documentElement.lang = lng
  // Move to the same page under the new language's prefix. App re-keys its
  // router on the prefix, so the router picks up the new address.
  const { pathname, search, hash } = window.location
  if (isAdminPath(pathname) || !isLocale(lng)) return
  const target = localizePath(stripLocale(pathname), lng)
  if (target !== pathname) window.history.replaceState(null, '', `${target}${search}${hash}`)
})

document.documentElement.lang = i18n.language

export default i18n
