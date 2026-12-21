/**
 * Language lives in the URL: Azerbaijani at the root (/xidmetler), English and
 * Russian under a prefix (/en/xidmetler, /ru/xidmetler). Each language
 * therefore has its own indexable address, which is what lets Russian- and
 * English-language searches in Azerbaijan land on a page in that language.
 *
 * Shared by the app and by scripts/postbuild.mjs (Node type-stripping), so
 * keep this file to erasable TypeScript syntax.
 */

export type SiteLocale = 'az' | 'en' | 'ru'

export const SITE_LOCALES: readonly SiteLocale[] = ['az', 'en', 'ru']
export const DEFAULT_SITE_LOCALE: SiteLocale = 'az'

const PREFIX_RE = /^\/(en|ru)(?=\/|$)/

/** The locale named by a path prefix, or null for an unprefixed (Azerbaijani) path. */
export function localeFromPath(pathname: string): SiteLocale | null {
  const m = PREFIX_RE.exec(pathname)
  return m ? (m[1] as SiteLocale) : null
}

/** "/ru/xidmetler" → "/xidmetler"; "/ru" → "/". */
export function stripLocale(pathname: string): string {
  const locale = localeFromPath(pathname)
  if (!locale) return pathname
  return pathname.slice(locale.length + 1) || '/'
}

/** Router basename for a locale: "" for Azerbaijani, "/en" or "/ru" otherwise. */
export function localeBase(locale: SiteLocale): string {
  return locale === DEFAULT_SITE_LOCALE ? '' : `/${locale}`
}

/** Public path of a page in a locale: ("/xidmetler", "ru") → "/ru/xidmetler", ("/", "en") → "/en/". */
export function localizePath(path: string, locale: SiteLocale): string {
  const base = localeBase(locale)
  if (!base) return path
  return path === '/' ? `${base}/` : `${base}${path}`
}

export function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}
