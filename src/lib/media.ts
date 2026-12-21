import type { MediaMap } from '../types/database'

export function getMediaUrl(media: MediaMap | undefined, key: string): string {
  return media?.[key]?.url ?? ''
}

const AZ_MONTHS = [
  'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
  'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr',
]

/**
 * "21 dekabr 2026" / "21 December 2026" / "21 декабря 2026 г.". Azerbaijani
 * month names are spelled out by hand: several browsers (Chrome included)
 * have no az-AZ month data and print "2026 M12 21" instead.
 */
export function formatBlogDate(iso: string, locale: string = 'az'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  if (locale.startsWith('az')) {
    return `${date.getDate()} ${AZ_MONTHS[date.getMonth()]} ${date.getFullYear()}`
  }
  return new Intl.DateTimeFormat(locale.startsWith('ru') ? 'ru-RU' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}
